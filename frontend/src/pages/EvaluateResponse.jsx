import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import {
  ArrowLeft, CheckCircle, XCircle, User,
  BookOpen, Clock, Award, Save, MessageSquare
} from 'lucide-react';

export default function EvaluateResponse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [response, setResponse] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [scores, setScores]     = useState({});
  const [remarks, setRemarks]   = useState({});

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await API.get(`/responses/${id}`);
        setResponse(data);
        // Init scores for descriptive
        const initScores  = {};
        const initRemarks = {};
        data.answers.forEach(a => {
          if (a.questionType === 'descriptive') {
            initScores[a._id]  = a.marksAwarded || 0;
            initRemarks[a._id] = a.adminRemarks || '';
          }
        });
        setScores(initScores);
        setRemarks(initRemarks);
      } catch {
        toast.error('Failed to load response');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const getQuestion = (questionId) => {
    return response?.examId?.questions?.find(
      q => q._id === questionId?.toString()
    );
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const descriptiveScores = Object.entries(scores).map(
        ([answerId, marksAwarded]) => ({
          answerId,
          marksAwarded: Number(marksAwarded),
          adminRemarks: remarks[answerId] || '',
        })
      );
      await API.put(`/responses/${id}/evaluate`, { descriptiveScores });
      toast.success('Evaluation saved! ✅');
      navigate('/admin/responses');
    } catch {
      toast.error('Failed to save evaluation');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <>
      <Navbar/>
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-700 border-t-blue-500 
                       rounded-full animate-spin"/>
      </div>
    </>
  );

  if (!response) return (
    <>
      <Navbar/>
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <p className="text-slate-400">Response not found</p>
      </div>
    </>
  );

  const descriptiveAnswers = response.answers.filter(
    a => a.questionType === 'descriptive'
  );
  const hasDescriptive = descriptiveAnswers.length > 0;

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar/>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate('/admin/responses')}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 
                       text-slate-400 transition-all">
            <ArrowLeft size={20}/>
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white">
              Evaluate Response
            </h1>
            <p className="text-slate-400 mt-1">
              Review and grade student answers
            </p>
          </div>
        </div>

        {/* Student Info */}
        <div className="card mb-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: User,     label: 'Student',
                value: response.studentId?.name },
              { icon: BookOpen, label: 'Exam',
                value: response.examId?.title },
              { icon: Clock,    label: 'Submitted',
                value: new Date(response.submittedAt)
                         .toLocaleDateString('en-IN') },
              { icon: Award,    label: 'MCQ Score',
                value: `${response.mcqScore} marks` },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-700/50 rounded-xl flex 
                               items-center justify-center shrink-0">
                  <Icon size={16} className="text-blue-400"/>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">
                    {label}
                  </p>
                  <p className="text-white font-semibold text-sm">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* MCQ Answers */}
        <div className="mb-6">
          <h2 className="text-lg font-bold text-white mb-4">
            MCQ Answers
            <span className="text-sm font-normal text-slate-400 ml-2">
              (auto-graded)
            </span>
          </h2>
          <div className="space-y-3">
            {response.answers
              .filter(a => a.questionType === 'mcq')
              .map((ans, i) => {
                const q = getQuestion(ans.questionId);
                return (
                  <div key={ans._id}
                    className={`card border-l-4 
                               ${ans.isCorrect
                                 ? 'border-l-emerald-500'
                                 : 'border-l-red-500'}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-slate-300 font-medium mb-2">
                          Q{i+1}. {q?.questionText || 'Question'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {q?.options?.map((opt, oi) => (
                            <span key={oi}
                              className={`px-3 py-1.5 rounded-lg text-sm border
                                         ${oi === q.correctAnswer
                                           ? 'bg-emerald-500/20 border-emerald-500/50 '
                                           + 'text-emerald-300'
                                           : oi === ans.selectedOption && !ans.isCorrect
                                           ? 'bg-red-500/20 border-red-500/50 text-red-300'
                                           : 'bg-slate-700/50 border-slate-600 '
                                           + 'text-slate-400'}`}>
                              {String.fromCharCode(65+oi)}. {opt}
                              {oi === q.correctAnswer && ' ✓'}
                              {oi === ans.selectedOption && oi !== q.correctAnswer
                                && ' ✗'}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        {ans.isCorrect
                          ? <CheckCircle size={24} className="text-emerald-400"/>
                          : <XCircle size={24} className="text-red-400"/>}
                        <p className={`text-sm font-bold mt-1
                          ${ans.isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                          {ans.marksAwarded}/{q?.marks || 1}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Descriptive Answers */}
        {hasDescriptive && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-white mb-4">
              Descriptive Answers
              <span className="text-sm font-normal text-amber-400 ml-2">
                ⚠ Needs manual grading
              </span>
            </h2>
            <div className="space-y-4">
              {descriptiveAnswers.map((ans, i) => {
                const q = getQuestion(ans.questionId);
                const maxMarks = q?.marks || 1;
                return (
                  <div key={ans._id} className="card border border-amber-500/20">
                    <p className="text-slate-300 font-medium mb-3">
                      Q. {q?.questionText || 'Question'}
                    </p>

                    {/* Reference Answer */}
                    {q?.referenceAnswer && (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 
                                     rounded-lg p-3 mb-3">
                        <p className="text-xs text-emerald-400 font-semibold 
                                     uppercase tracking-wide mb-1">
                          Reference Answer
                        </p>
                        <p className="text-slate-300 text-sm">
                          {q.referenceAnswer}
                        </p>
                      </div>
                    )}

                    {/* Student Answer */}
                    <div className="bg-slate-900/50 border border-slate-700/50 
                                   rounded-lg p-3 mb-4">
                      <p className="text-xs text-blue-400 font-semibold 
                                   uppercase tracking-wide mb-1">
                        Student's Answer
                      </p>
                      <p className="text-slate-200 text-sm">
                        {ans.descriptiveAnswer ||
                          <span className="text-slate-500 italic">
                            No answer provided
                          </span>}
                      </p>
                    </div>

                    {/* Grading */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label">
                          Marks Awarded (max: {maxMarks})
                        </label>
                        <input type="number"
                          value={scores[ans._id] || 0}
                          min="0" max={maxMarks}
                          onChange={e => setScores({
                            ...scores,
                            [ans._id]: Math.min(maxMarks,
                                         Math.max(0, e.target.value))
                          })}
                          className="input-field"/>
                      </div>
                      <div>
                        <label className="label flex items-center gap-1.5">
                          <MessageSquare size={13}/> Remarks (optional)
                        </label>
                        <input type="text"
                          value={remarks[ans._id] || ''}
                          onChange={e => setRemarks({
                            ...remarks, [ans._id]: e.target.value
                          })}
                          className="input-field"
                          placeholder="Add feedback..."/>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="card flex items-center justify-between">
          <div>
            <p className="text-white font-semibold">
              Total Score Preview
            </p>
            <p className="text-slate-400 text-sm">
              MCQ: {response.mcqScore} +
              Descriptive: {Object.values(scores)
                .reduce((s,v) => s + Number(v||0), 0)} =
              <span className="text-blue-400 font-bold ml-1">
                {response.mcqScore +
                  Object.values(scores)
                    .reduce((s,v) => s + Number(v||0), 0)}
                /{response.totalMarks}
              </span>
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/admin/responses')}
              className="btn-secondary">
              Cancel
            </button>
            {hasDescriptive && (
              <button onClick={handleSave} disabled={saving}
                className="btn-primary flex items-center gap-2">
                <Save size={16}/>
                {saving ? 'Saving...' : 'Save Evaluation'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}