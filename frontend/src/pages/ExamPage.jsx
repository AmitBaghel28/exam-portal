import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Timer from '../components/Timer';
import toast from 'react-hot-toast';
import {
  AlertTriangle, ChevronLeft, ChevronRight,
  Send, BookOpen, CheckCircle, Circle
} from 'lucide-react';

export default function ExamPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam]         = useState(null);
  const [loading, setLoading]   = useState(true);
  const [answers, setAnswers]   = useState({});
  const [current, setCurrent]   = useState(0);
  const [warnings, setWarnings] = useState(0);
  const [locked, setLocked]     = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [started, setStarted]   = useState(false);
  const [startTime, setStartTime] = useState(null);
  const warningRef = useRef(0);
  const MAX_WARNINGS = 3;

  // Load exam
  useEffect(() => {
    const fetchExam = async () => {
      try {
        const { data } = await API.get(`/exams/${id}`);
        setExam(data);
      } catch {
        toast.error('Failed to load exam');
        navigate('/student/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchExam();
  }, [id]);

  // Submit exam function
  const submitExam = useCallback(async (auto = false) => {
    if (submitting) return;
    try {
      setSubmitting(true);
      const timeTaken = startTime
        ? Math.floor((Date.now() - startTime) / 1000) : 0;

      const formattedAnswers = exam.questions.map(q => ({
        questionId: q._id,
        questionType: q.type,
        selectedOption: q.type === 'mcq'
          ? (answers[q._id] !== undefined ? answers[q._id] : null)
          : null,
        descriptiveAnswer: q.type === 'descriptive'
          ? (answers[q._id] || '') : '',
      }));

      const { data } = await API.post('/responses/submit', {
        examId: id,
        answers: formattedAnswers,
        timeTaken,
        warningCount: warningRef.current,
      });

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      toast.success(auto ? 'Exam auto-submitted!' : 'Exam submitted! 🎉');
      navigate(`/result/${data._id}`);
    } catch (err) {
      const msg = err.response?.data?.message || '';
      if (msg.includes('already submitted')) {
        toast.error('Already submitted!');
        navigate('/student/dashboard');
      } else {
        toast.error('Submission failed. Try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }, [exam, answers, id, navigate, startTime, submitting]);

  // Proctoring — tab switch & visibility
  useEffect(() => {
    if (!started || locked) return;

    const handleVisibility = () => {
      if (document.hidden) {
        warningRef.current += 1;
        setWarnings(warningRef.current);
        if (warningRef.current >= MAX_WARNINGS) {
          setLocked(true);
          toast.error('Exam locked due to violations!');
          submitExam(true);
        } else {
          toast.error(
            `⚠️ Warning ${warningRef.current}/${MAX_WARNINGS}: Don't switch tabs!`
          );
        }
      }
    };

    const handleFullscreen = () => {
      if (!document.fullscreenElement && started) {
        warningRef.current += 1;
        setWarnings(warningRef.current);
        if (warningRef.current >= MAX_WARNINGS) {
          setLocked(true);
          submitExam(true);
        } else {
          toast.error(
            `⚠️ Warning ${warningRef.current}/${MAX_WARNINGS}: Stay in fullscreen!`
          );
        }
      }
    };

    const handleKeyDown = (e) => {
      // Disable copy/paste/cut
      if ((e.ctrlKey || e.metaKey) &&
          ['c','v','x','a','p'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        toast.error('Copy/Paste disabled during exam!');
      }
    };

    const handleContextMenu = (e) => e.preventDefault();

    document.addEventListener('visibilitychange', handleVisibility);
    document.addEventListener('fullscreenchange', handleFullscreen);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      document.removeEventListener('fullscreenchange', handleFullscreen);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [started, locked, submitExam]);

  const startExam = async () => {
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // Fullscreen not supported — continue anyway
    }
    setStarted(true);
    setStartTime(Date.now());
  };

  const handleAnswer = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmitClick = () => {
    const unanswered = exam.questions.filter(
      q => answers[q._id] === undefined || answers[q._id] === ''
    ).length;

    if (unanswered > 0) {
      const ok = window.confirm(
        `You have ${unanswered} unanswered question(s). Submit anyway?`
      );
      if (!ok) return;
    } else {
      const ok = window.confirm('Submit exam? You cannot change answers after this.');
      if (!ok) return;
    }
    submitExam(false);
  };

  // Loading screen
  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-slate-700 border-t-blue-500
                     rounded-full animate-spin"/>
    </div>
  );

  // Locked screen
  if (locked) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div className="text-center max-w-md animate-fade-in">
        <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center
                       justify-center mx-auto mb-6">
          <AlertTriangle size={40} className="text-red-400"/>
        </div>
        <h1 className="text-3xl font-bold text-white mb-3">Exam Locked</h1>
        <p className="text-slate-400 mb-6">
          Your exam has been locked due to repeated policy violations.
          Your answers have been auto-submitted.
        </p>
        <button onClick={() => navigate('/student/dashboard')}
          className="btn-primary">
          Back to Dashboard
        </button>
      </div>
    </div>
  );

  // Pre-start screen
  if (!started) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div className="max-w-lg w-full animate-slide-up">
        <div className="card text-center">
          {/* Icon */}
          <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center
                         justify-center mx-auto mb-6">
            <BookOpen size={32} className="text-blue-400"/>
          </div>

          <h1 className="text-2xl font-bold text-white mb-2">{exam.title}</h1>
          {exam.description && (
            <p className="text-slate-400 mb-6">{exam.description}</p>
          )}

          {/* Exam Info */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { label: 'Duration',   value: `${exam.duration} min` },
              { label: 'Questions',  value: exam.questions?.length },
              { label: 'Total Marks',value: exam.totalMarks },
            ].map(({ label, value }) => (
              <div key={label}
                className="bg-slate-900/50 rounded-xl p-3 border border-slate-700/50">
                <p className="text-xl font-bold text-blue-400">{value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* Rules */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl
                         p-4 mb-6 text-left">
            <p className="text-amber-400 font-semibold text-sm mb-3 flex
                         items-center gap-2">
              <AlertTriangle size={16}/> Exam Rules
            </p>
            <ul className="space-y-1.5 text-sm text-slate-300">
              {[
                'Exam opens in fullscreen mode',
                'Do NOT switch tabs or minimize window',
                'Copy/Paste is disabled',
                `3 warnings = auto-submit`,
                'Timer starts when you click Start',
              ].map((rule, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold shrink-0">
                    {i+1}.
                  </span>
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          <button onClick={startExam}
            className="btn-primary w-full py-3 text-lg">
            🚀 Start Exam
          </button>
        </div>
      </div>
    </div>
  );

  // Active exam
  const q = exam.questions[current];
  const answered = Object.keys(answers).length;
  const progress = (answered / exam.questions.length) * 100;

  return (
    <div className="min-h-screen bg-slate-950 select-none">

      {/* Top Bar */}
      <div className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md
                     border-b border-slate-700/50 px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-bold text-white truncate text-sm sm:text-base">
              {exam.title}
            </h1>
            <p className="text-xs text-slate-400">
              {answered}/{exam.questions.length} answered
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Warnings */}
            {warnings > 0 && (
              <div className="flex items-center gap-1.5 bg-red-500/20 border
                             border-red-500/30 px-3 py-1.5 rounded-lg">
                <AlertTriangle size={14} className="text-red-400"/>
                <span className="text-red-400 text-xs font-bold">
                  {warnings}/{MAX_WARNINGS}
                </span>
              </div>
            )}
            {/* Timer */}
            <Timer duration={exam.duration} onTimeUp={() => submitExam(true)}/>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="max-w-5xl mx-auto mt-2">
          <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}/>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid lg:grid-cols-4 gap-6">

          {/* Question Panel */}
          <div className="lg:col-span-3">
            <div className="card">
              {/* Question Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 bg-blue-600 rounded-xl flex items-center
                                  justify-center text-white font-bold text-sm">
                    {current + 1}
                  </span>
                  <span className="text-slate-400 text-sm">
                    of {exam.questions.length}
                  </span>
                </div>
                <span className={`text-xs px-3 py-1.5 rounded-full font-semibold
                                 ${q.type === 'mcq'
                                   ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                   : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'}`}>
                  {q.type === 'mcq' ? 'Multiple Choice' : 'Descriptive'}
                  · {q.marks} mark{q.marks > 1 ? 's' : ''}
                </span>
              </div>

              {/* Question Text */}
              <p className="text-white text-lg font-medium leading-relaxed mb-6">
                {q.questionText}
              </p>

              {/* MCQ Options */}
              {q.type === 'mcq' && (
                <div className="space-y-3">
                  {q.options.map((opt, oi) => (
                    <button key={oi} type="button"
                      onClick={() => handleAnswer(q._id, oi)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl
                                 border text-left transition-all duration-200
                                 ${answers[q._id] === oi
                                   ? 'bg-blue-600/20 border-blue-500 text-white'
                                   : 'bg-slate-900/50 border-slate-700 text-slate-300'
                                   + ' hover:border-slate-500 hover:bg-slate-800/50'}`}>
                      <span className={`w-8 h-8 rounded-lg flex items-center
                                       justify-center text-sm font-bold shrink-0
                                       ${answers[q._id] === oi
                                         ? 'bg-blue-500 text-white'
                                         : 'bg-slate-700 text-slate-400'}`}>
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span className="text-sm sm:text-base">{opt}</span>
                      {answers[q._id] === oi && (
                        <CheckCircle size={18} className="text-blue-400 ml-auto
                                                         shrink-0"/>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {/* Descriptive */}
              {q.type === 'descriptive' && (
                <div>
                  <textarea
                    value={answers[q._id] || ''}
                    onChange={e => handleAnswer(q._id, e.target.value)}
                    className="input-field resize-none h-40 text-sm"
                    placeholder="Type your answer here..."
                  />
                  <p className="text-xs text-slate-500 mt-2 text-right">
                    {(answers[q._id] || '').split(' ').filter(Boolean).length} words
                  </p>
                </div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-6
                             border-t border-slate-700/50">
                <button
                  onClick={() => setCurrent(c => Math.max(0, c - 1))}
                  disabled={current === 0}
                  className="flex items-center gap-2 btn-secondary py-2.5
                             disabled:opacity-30">
                  <ChevronLeft size={18}/> Previous
                </button>

                {current === exam.questions.length - 1 ? (
                  <button onClick={handleSubmitClick} disabled={submitting}
                    className="flex items-center gap-2 bg-emerald-600
                               hover:bg-emerald-500 text-white font-semibold
                               py-2.5 px-6 rounded-lg transition-all
                               disabled:opacity-50">
                    <Send size={16}/>
                    {submitting ? 'Submitting...' : 'Submit Exam'}
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrent(c =>
                      Math.min(exam.questions.length - 1, c + 1))}
                    className="flex items-center gap-2 btn-primary py-2.5">
                    Next <ChevronRight size={18}/>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Question Navigator */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <p className="text-sm font-semibold text-slate-300 mb-4">
                Question Navigator
              </p>
              <div className="grid grid-cols-5 lg:grid-cols-4 gap-2 mb-4">
                {exam.questions.map((_, i) => (
                  <button key={i} onClick={() => setCurrent(i)}
                    className={`h-9 w-full rounded-lg text-sm font-bold
                               transition-all border
                               ${i === current
                                 ? 'bg-blue-600 border-blue-500 text-white'
                                 : answers[exam.questions[i]._id] !== undefined
                                 ? 'bg-emerald-500/20 border-emerald-500/40 '
                                 + 'text-emerald-400'
                                 : 'bg-slate-700/50 border-slate-600 text-slate-400'
                                 + ' hover:border-slate-500'}`}>
                    {i + 1}
                  </button>
                ))}
              </div>

              {/* Legend */}
              <div className="space-y-2 text-xs">
                {[
                  { color:'bg-blue-600', label:'Current' },
                  { color:'bg-emerald-500/20 border border-emerald-500/40',
                    label:'Answered' },
                  { color:'bg-slate-700/50 border border-slate-600',
                    label:'Not Answered' },
                ].map(({ color, label }) => (
                  <div key={label} className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded ${color}`}/>
                    <span className="text-slate-400">{label}</span>
                  </div>
                ))}
              </div>

              {/* Submit Button */}
              <button onClick={handleSubmitClick} disabled={submitting}
                className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500
                           text-white font-semibold py-2.5 rounded-lg
                           transition-all text-sm disabled:opacity-50
                           flex items-center justify-center gap-2">
                <Send size={15}/>
                {submitting ? 'Submitting...' : 'Submit Exam'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}