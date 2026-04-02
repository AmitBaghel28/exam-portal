import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import {
  Trophy, XCircle, CheckCircle, Clock,
  BookOpen, TrendingUp, ArrowLeft,
  AlertCircle, Award, BarChart2
} from 'lucide-react';

export default function ResultPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user }  = useAuth();
  const [response, setResponse] = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await API.get(`/responses/${id}`);
        setResponse(data);
      } catch {
        navigate('/student/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) return (
    <>
      <Navbar/>
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-700 border-t-blue-500
                       rounded-full animate-spin"/>
      </div>
    </>
  );

  if (!response) return null;

  const percent = response.totalMarks > 0
    ? Math.round((response.totalScore / response.totalMarks) * 100) : 0;

  const getGrade = (p) => {
    if (p >= 90) return { grade:'A+', color:'text-emerald-400', bg:'bg-emerald-500/20' };
    if (p >= 80) return { grade:'A',  color:'text-emerald-400', bg:'bg-emerald-500/20' };
    if (p >= 70) return { grade:'B+', color:'text-blue-400',    bg:'bg-blue-500/20' };
    if (p >= 60) return { grade:'B',  color:'text-blue-400',    bg:'bg-blue-500/20' };
    if (p >= 50) return { grade:'C',  color:'text-amber-400',   bg:'bg-amber-500/20' };
    return { grade:'F', color:'text-red-400', bg:'bg-red-500/20' };
  };

  const { grade, color, bg } = getGrade(percent);
  const mcqAnswers  = response.answers?.filter(a => a.questionType === 'mcq') || [];
  const descAnswers = response.answers?.filter(
    a => a.questionType === 'descriptive') || [];
  const correctCount = mcqAnswers.filter(a => a.isCorrect).length;
  const timeMins = response.timeTaken
    ? Math.floor(response.timeTaken / 60) : 0;
  const timeSecs = response.timeTaken
    ? response.timeTaken % 60 : 0;

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar/>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

        {/* Back Button */}
        <button
          onClick={() => navigate(
            user?.role === 'admin'
              ? '/admin/responses' : '/student/dashboard'
          )}
          className="flex items-center gap-2 text-slate-400 hover:text-white
                     transition-colors mb-6">
          <ArrowLeft size={18}/> Back to Dashboard
        </button>

        {/* Result Hero Card */}
        <div className={`relative overflow-hidden rounded-2xl p-8 mb-6 text-center
                        ${response.isPassed
                          ? 'bg-gradient-to-br from-emerald-900/50 to-slate-900'
                          : 'bg-gradient-to-br from-red-900/30 to-slate-900'}
                        border ${response.isPassed
                          ? 'border-emerald-500/30' : 'border-red-500/30'}`}>

          {/* BG decoration */}
          <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl
                          ${response.isPassed
                            ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}/>

          <div className="relative z-10">
            {/* Pass/Fail Icon */}
            <div className={`w-20 h-20 rounded-full flex items-center justify-center
                            mx-auto mb-4
                            ${response.isPassed
                              ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
              {response.isPassed
                ? <Trophy size={40} className="text-emerald-400"/>
                : <XCircle size={40} className="text-red-400"/>}
            </div>

            <h1 className="text-4xl font-black text-white mb-2">
              {response.isPassed ? '🎉 Congratulations!' : 'Better Luck Next Time'}
            </h1>
            <p className={`text-lg font-semibold mb-6
                          ${response.isPassed
                            ? 'text-emerald-400' : 'text-red-400'}`}>
              {response.isPassed ? 'You Passed!' : 'You did not pass this time'}
            </p>

            {/* Score Display */}
            <div className="flex items-center justify-center gap-8">
              <div>
                <p className="text-6xl font-black text-white">
                  {response.totalScore}
                </p>
                <p className="text-slate-400 text-sm">
                  out of {response.totalMarks}
                </p>
              </div>
              <div className="w-px h-16 bg-slate-600"/>
              <div>
                <p className={`text-5xl font-black ${color}`}>{percent}%</p>
                <p className="text-slate-400 text-sm">Percentage</p>
              </div>
              <div className="w-px h-16 bg-slate-600"/>
              <div className={`w-16 h-16 ${bg} rounded-2xl flex items-center
                             justify-center`}>
                <span className={`text-3xl font-black ${color}`}>{grade}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { icon: BookOpen,   label: 'Total Questions',
              value: response.answers?.length || 0,
              color: 'text-blue-400', bg: 'bg-blue-500/20' },
            { icon: CheckCircle, label: 'MCQ Correct',
              value: correctCount,
              color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
            { icon: Clock,      label: 'Time Taken',
              value: `${timeMins}m ${timeSecs}s`,
              color: 'text-amber-400', bg: 'bg-amber-500/20' },
            { icon: AlertCircle, label: 'Warnings',
              value: response.warningCount || 0,
              color: 'text-red-400', bg: 'bg-red-500/20' },
          ].map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className="card flex flex-col items-center text-center">
              <div className={`w-11 h-11 ${bg} rounded-xl flex items-center
                             justify-center mb-3`}>
                <Icon size={20} className={color}/>
              </div>
              <p className={`text-xl font-bold ${color}`}>{value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Score Breakdown */}
        <div className="card mb-6">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <BarChart2 size={18} className="text-blue-400"/>
            Score Breakdown
          </h2>
          <div className="space-y-4">
            {/* MCQ Score */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-300 font-medium">
                  MCQ Score
                </span>
                <span className="text-white font-bold">
                  {response.mcqScore}/
                  {mcqAnswers.reduce((s, a) => {
                    const q = response.examId?.questions?.find(
                      q => q._id === a.questionId?.toString()
                    );
                    return s + (q?.marks || 1);
                  }, 0)}
                </span>
              </div>
              <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full transition-all"
                  style={{
                    width: mcqAnswers.length > 0
                      ? `${(correctCount / mcqAnswers.length) * 100}%` : '0%'
                  }}/>
              </div>
            </div>

            {/* Descriptive Score */}
            {descAnswers.length > 0 && (
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-300 font-medium">
                    Descriptive Score
                  </span>
                  <span className={`font-bold
                    ${response.status === 'pending_review'
                      ? 'text-amber-400' : 'text-white'}`}>
                    {response.status === 'pending_review'
                      ? 'Pending Review' : `${response.descriptiveScore} marks`}
                  </span>
                </div>
                {response.status === 'pending_review' ? (
                  <div className="bg-amber-500/10 border border-amber-500/20
                                 rounded-lg p-3 text-sm text-amber-300">
                    ⏳ Your descriptive answers are being reviewed by the instructor.
                    Check back later for updated scores.
                  </div>
                ) : (
                  <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 rounded-full"
                      style={{ width: `${percent}%` }}/>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Answer Review */}
        {mcqAnswers.length > 0 && (
          <div className="card">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <CheckCircle size={18} className="text-blue-400"/>
              MCQ Answer Review
            </h2>
            <div className="space-y-3">
              {mcqAnswers.map((ans, i) => {
                const q = response.examId?.questions?.find(
                  qu => qu._id === ans.questionId?.toString()
                );
                return (
                  <div key={ans._id}
                    className={`p-4 rounded-xl border
                               ${ans.isCorrect
                                 ? 'bg-emerald-500/5 border-emerald-500/20'
                                 : 'bg-red-500/5 border-red-500/20'}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-7 h-7 rounded-lg flex items-center
                                      justify-center shrink-0 mt-0.5
                                      ${ans.isCorrect
                                        ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
                        {ans.isCorrect
                          ? <CheckCircle size={14} className="text-emerald-400"/>
                          : <XCircle size={14} className="text-red-400"/>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-200 text-sm font-medium mb-2">
                          Q{i+1}. {q?.questionText}
                        </p>
                        <div className="flex flex-wrap gap-2 text-xs">
                          <span className="bg-emerald-500/20 text-emerald-400
                                          border border-emerald-500/30 px-2.5
                                          py-1 rounded-full">
                            ✓ Correct: {q?.options?.[q.correctAnswer]}
                          </span>
                          {!ans.isCorrect && ans.selectedOption !== null && (
                            <span className="bg-red-500/20 text-red-400 border
                                            border-red-500/30 px-2.5 py-1 rounded-full">
                              ✗ Your answer: {q?.options?.[ans.selectedOption]}
                            </span>
                          )}
                          {ans.selectedOption === null && (
                            <span className="bg-slate-500/20 text-slate-400 border
                                            border-slate-500/30 px-2.5 py-1 rounded-full">
                              Not attempted
                            </span>
                          )}
                        </div>
                      </div>
                      <span className={`text-sm font-bold shrink-0
                        ${ans.isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                        {ans.marksAwarded}/{q?.marks || 1}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}