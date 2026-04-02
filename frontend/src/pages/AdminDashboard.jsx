import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import {
  BookOpen, Users, FileText,
  PlusCircle, Clock, Award,
  CheckCircle, AlertCircle, ChevronRight
} from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [exams, setExams]         = useState([]);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [e, r] = await Promise.all([
          API.get('/exams'),
          API.get('/responses/all'),
        ]);
        setExams(e.data);
        setResponses(r.data);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalStudents = new Set(responses.map(r => r.studentId?._id)).size;
  const pending       = responses.filter(r => r.status === 'pending_review').length;
  const evaluated     = responses.filter(r => r.status === 'evaluated').length;

  const StatCard = ({ icon: Icon, label, value, color, bg, onClick }) => (
    <div onClick={onClick}
      className={`card flex items-center gap-4 
                 ${onClick ? 'cursor-pointer hover:border-blue-500/50' : ''} 
                 transition-all duration-300`}>
      <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}>
        <Icon size={22} className={color} />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
      {onClick && <ChevronRight size={16} className="text-slate-600 ml-auto" />}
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

        {/* Header Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-indigo-700
                       to-blue-600 rounded-2xl p-6 mb-8 shadow-2xl
                       shadow-indigo-600/20">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full
                         -translate-y-32 translate-x-32" />
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <p className="text-indigo-200 text-sm font-medium mb-1">
                Admin Panel ⚙️
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                Dashboard Overview
              </h1>
              <p className="text-indigo-200 text-sm">
                {pending} submission{pending !== 1 ? 's' : ''} pending review
              </p>
            </div>
            <button onClick={() => navigate('/admin/create-exam')}
              className="hidden sm:flex items-center gap-2 bg-white/20
                        hover:bg-white/30 text-white font-semibold px-5 py-2.5
                        rounded-xl transition-all border border-white/20">
              <PlusCircle size={18} /> New Exam
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={BookOpen}   label="Total Exams"
            value={exams.length}        color="text-blue-400"   bg="bg-blue-500/20"
            onClick={() => navigate('/admin/manage-exams')} />
          <StatCard icon={Users}      label="Students"
            value={totalStudents}       color="text-emerald-400" bg="bg-emerald-500/20"
            onClick={() => navigate('/admin/responses')} />
          <StatCard icon={AlertCircle} label="Pending Review"
            value={pending}            color="text-amber-400"   bg="bg-amber-500/20"
            onClick={() => navigate('/admin/responses')} />
          <StatCard icon={CheckCircle} label="Evaluated"
            value={evaluated}          color="text-purple-400"  bg="bg-purple-500/20" />
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Create New Exam', icon: PlusCircle,
              to: '/admin/create-exam',
              color: 'from-blue-600 to-blue-700',
              desc: 'Add MCQ & descriptive questions' },
            { label: 'Manage Exams',   icon: BookOpen,
              to: '/admin/manage-exams',
              color: 'from-indigo-600 to-indigo-700',
              desc: 'Edit or delete existing exams' },
            { label: 'View Responses', icon: FileText,
              to: '/admin/responses',
              color: 'from-emerald-600 to-emerald-700',
              desc: 'Evaluate student submissions' },
          ].map(({ label, icon: Icon, to, color, desc }) => (
            <button key={to} onClick={() => navigate(to)}
              className={`bg-gradient-to-br ${color} rounded-xl p-5 text-left
                         hover:opacity-90 transition-all hover:shadow-xl
                         hover:-translate-y-0.5 active:translate-y-0`}>
              <Icon size={24} className="text-white mb-3" />
              <p className="font-bold text-white text-lg">{label}</p>
              <p className="text-white/70 text-sm mt-1">{desc}</p>
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Exams */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Recent Exams</h2>
              <button onClick={() => navigate('/admin/manage-exams')}
                className="text-sm text-blue-400 hover:text-blue-300
                           flex items-center gap-1">
                View all <ChevronRight size={14} />
              </button>
            </div>
            <div className="space-y-3">
              {exams.length === 0 && (
                <div className="card text-center py-10">
                  <BookOpen size={36} className="text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-400">No exams created yet</p>
                  <button onClick={() => navigate('/admin/create-exam')}
                    className="btn-primary mt-4 text-sm py-2 px-4">
                    Create First Exam
                  </button>
                </div>
              )}
              {exams.slice(0, 4).map(exam => (
                <div key={exam._id}
                  className="card hover:border-blue-500/40 transition-all
                             cursor-pointer group"
                  onClick={() => navigate('/admin/manage-exams')}>
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-white group-hover:text-blue-400
                                    transition-colors truncate">
                        {exam.title}
                      </h3>
                      <div className="flex items-center gap-3 mt-1.5 text-sm
                                     text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> {exam.duration}m
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen size={12} /> {exam.questions?.length}q
                        </span>
                        <span className="flex items-center gap-1">
                          <Award size={12} /> {exam.totalMarks} marks
                        </span>
                      </div>
                    </div>
                    <span className={exam.isActive ? 'badge-success' : 'badge-danger'}>
                      {exam.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Submissions */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Recent Submissions</h2>
              <button onClick={() => navigate('/admin/responses')}
                className="text-sm text-blue-400 hover:text-blue-300
                           flex items-center gap-1">
                View all <ChevronRight size={14} />
              </button>
            </div>
            <div className="space-y-3">
              {responses.length === 0 && (
                <div className="card text-center py-10">
                  <FileText size={36} className="text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-400">No submissions yet</p>
                </div>
              )}
              {responses.slice(0, 4).map(r => (
                <div key={r._id}
                  className="card hover:border-slate-600 transition-all cursor-pointer"
                  onClick={() => navigate(`/admin/evaluate/${r._id}`)}>
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="font-medium text-white truncate">
                        {r.studentId?.name || 'Student'}
                      </p>
                      <p className="text-sm text-slate-400 truncate">
                        {r.examId?.title || 'Exam'}
                      </p>
                    </div>
                    <div className="text-right shrink-0 ml-4">
                      <p className="font-bold text-white">
                        {r.totalScore}/{r.totalMarks}
                      </p>
                      <span className={
                        r.status === 'evaluated'   ? 'badge-success' :
                        r.status === 'pending_review' ? 'badge-warning' :
                        'badge-info'
                      }>
                        {r.status === 'pending_review' ? 'Pending' :
                         r.status === 'evaluated' ? 'Evaluated' : 'Submitted'}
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