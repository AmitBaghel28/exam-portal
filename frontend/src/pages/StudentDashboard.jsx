import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import {
  BookOpen, Clock, Trophy, TrendingUp,
  Play, CheckCircle, ChevronRight, Calendar,
  AlertCircle, Award
} from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [exams, setExams]         = useState([]);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [e, r] = await Promise.all([
          API.get('/exams'),
          API.get('/responses/my'),
        ]);
        setExams(e.data);
        setResponses(r.data);
      } catch {
        toast.error('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const attempted = new Set(responses.map(r => r.examId?._id));
  const totalScore = responses.reduce((s, r) => s + r.totalScore, 0);
  const avgScore   = responses.length
    ? Math.round(totalScore / responses.length) : 0;
  const passed     = responses.filter(r => r.isPassed).length;

  const StatCard = ({ icon: Icon, label, value, color, bg }) => (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}>
        <Icon size={22} className={color} />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
    </div>
  );

  if (loading) return (
    <>
      <Navbar />
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-700 border-t-blue-500 
                       rounded-full animate-spin" />
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Welcome Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 
                       to-indigo-700 rounded-2xl p-6 mb-8 shadow-2xl 
                       shadow-blue-600/20">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 
                         rounded-full -translate-y-32 translate-x-32"></div>
          <div className="relative z-10">
            <p className="text-blue-200 text-sm font-medium mb-1">
              Welcome back 👋
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
              {user?.name}
            </h1>
            <p className="text-blue-200 text-sm">
              {exams.length - attempted.size} new exam
              {exams.length - attempted.size !== 1 ? 's' : ''} available for you
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={BookOpen}  label="Available Exams"
            value={exams.length}          color="text-blue-400"   bg="bg-blue-500/20" />
          <StatCard icon={CheckCircle} label="Attempted"
            value={attempted.size}        color="text-emerald-400" bg="bg-emerald-500/20" />
          <StatCard icon={Trophy}    label="Passed"
            value={passed}                color="text-amber-400"   bg="bg-amber-500/20" />
          <StatCard icon={TrendingUp} label="Avg Score"
            value={`${avgScore}%`}        color="text-purple-400"  bg="bg-purple-500/20" />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Available Exams */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Available Exams</h2>
              <span className="badge-info">{exams.length} total</span>
            </div>
            <div className="space-y-3">
              {exams.length === 0 && (
                <div className="card text-center py-12">
                  <BookOpen size={40} className="text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">No exams available yet</p>
                </div>
              )}
              {exams.map(exam => {
                const done = attempted.has(exam._id);
                const resp = responses.find(r => r.examId?._id === exam._id);
                return (
                  <div key={exam._id}
                    className="card hover:border-blue-500/50 transition-all 
                               duration-300 group cursor-pointer"
                    onClick={() => !done && navigate(`/exam/${exam._id}`)}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {done
                            ? <span className="badge-success">Attempted</span>
                            : <span className="badge-info">Available</span>}
                        </div>
                        <h3 className="font-semibold text-white group-hover:text-blue-400 
                                      transition-colors text-lg truncate">
                          {exam.title}
                        </h3>
                        {exam.description && (
                          <p className="text-sm text-slate-400 mt-1 line-clamp-1">
                            {exam.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-3 text-sm 
                                       text-slate-400">
                          <span className="flex items-center gap-1.5">
                            <Clock size={14} /> {exam.duration} mins
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Award size={14} /> {exam.totalMarks} marks
                          </span>
                          <span className="flex items-center gap-1.5">
                            <BookOpen size={14} />
                            {exam.questions?.length} questions
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {done ? (
                          <div className="text-right">
                            <p className="text-2xl font-bold text-emerald-400">
                              {resp?.totalScore ?? 0}
                            </p>
                            <p className="text-xs text-slate-400">
                              / {resp?.totalMarks ?? exam.totalMarks}
                            </p>
                            <button
                              onClick={e => {
                                e.stopPropagation();
                                navigate(`/result/${resp?._id}`);
                              }}
                              className="mt-2 text-xs text-blue-400 
                                        hover:text-blue-300 flex items-center gap-1">
                              View <ChevronRight size={12} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => navigate(`/exam/${exam._id}`)}
                            className="flex items-center gap-2 bg-blue-600 
                                      hover:bg-blue-500 text-white text-sm font-medium 
                                      px-4 py-2 rounded-lg transition-all 
                                      group-hover:shadow-lg group-hover:shadow-blue-600/30">
                            <Play size={14} /> Start
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Results */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">Recent Results</h2>
            <div className="space-y-3">
              {responses.length === 0 && (
                <div className="card text-center py-8">
                  <AlertCircle size={32} className="text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-400 text-sm">No results yet</p>
                </div>
              )}
              {responses.slice(0, 5).map(r => (
                <div key={r._id}
                  className="card hover:border-slate-600 transition-all cursor-pointer"
                  onClick={() => navigate(`/result/${r._id}`)}>
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="font-medium text-white text-sm truncate">
                        {r.examId?.title || 'Exam'}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <Calendar size={12} className="text-slate-500" />
                        <p className="text-xs text-slate-400">
                          {new Date(r.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-lg font-bold 
                                    ${r.isPassed ? 'text-emerald-400' : 'text-red-400'}`}>
                        {r.totalScore}/{r.totalMarks}
                      </p>
                      <span className={r.isPassed ? 'badge-success' : 'badge-danger'}>
                        {r.isPassed ? 'Pass' : 'Fail'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}