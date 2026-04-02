import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import {
  BookOpen, Clock, Award, Trash2, PlusCircle,
  Search, Users, ToggleLeft, ToggleRight, Eye
} from 'lucide-react';

export default function ManageExams() {
  const navigate = useNavigate();
  const [exams, setExams]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [deleting, setDeleting] = useState(null);

  const fetchExams = async () => {
    try {
      const { data } = await API.get('/exams');
      setExams(data);
    } catch {
      toast.error('Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchExams(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this exam? This cannot be undone.')) return;
    try {
      setDeleting(id);
      await API.delete(`/exams/${id}`);
      toast.success('Exam deleted');
      setExams(exams.filter(e => e._id !== id));
    } catch {
      toast.error('Failed to delete exam');
    } finally {
      setDeleting(null);
    }
  };

  const toggleActive = async (exam) => {
    try {
      await API.put(`/exams/${exam._id}`, { isActive: !exam.isActive });
      setExams(exams.map(e =>
        e._id === exam._id ? { ...e, isActive: !e.isActive } : e
      ));
      toast.success(`Exam ${!exam.isActive ? 'activated' : 'deactivated'}`);
    } catch {
      toast.error('Failed to update exam');
    }
  };

  const filtered = exams.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center 
                       justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Manage Exams</h1>
            <p className="text-slate-400 mt-1">
              {exams.length} exam{exams.length !== 1 ? 's' : ''} total
            </p>
          </div>
          <button onClick={() => navigate('/admin/create-exam')}
            className="btn-primary flex items-center gap-2">
            <PlusCircle size={18}/> Create New Exam
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 
                                      text-slate-500"/>
          <input type="text" placeholder="Search exams..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="input-field pl-11"/>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-slate-700 border-t-blue-500 
                           rounded-full animate-spin"/>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card text-center py-16">
            <BookOpen size={48} className="text-slate-600 mx-auto mb-4"/>
            <p className="text-xl font-semibold text-slate-400">No exams found</p>
            <button onClick={() => navigate('/admin/create-exam')}
              className="btn-primary mt-4">
              Create First Exam
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map(exam => (
              <div key={exam._id}
                className="card hover:border-slate-600 transition-all duration-300">
                {/* Top */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="min-w-0">
                    <h3 className="font-bold text-white text-lg leading-snug 
                                  truncate">
                      {exam.title}
                    </h3>
                    {exam.description && (
                      <p className="text-slate-400 text-sm mt-1 line-clamp-2">
                        {exam.description}
                      </p>
                    )}
                  </div>
                  <span className={exam.isActive ? 'badge-success' : 'badge-danger'}>
                    {exam.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {[
                    { icon: Clock,   label: 'Duration',
                      value: `${exam.duration}m` },
                    { icon: BookOpen, label: 'Questions',
                      value: exam.questions?.length || 0 },
                    { icon: Award,   label: 'Total Marks',
                      value: exam.totalMarks },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label}
                      className="bg-slate-900/50 rounded-lg p-3 text-center 
                                 border border-slate-700/50">
                      <Icon size={14} className="text-blue-400 mx-auto mb-1"/>
                      <p className="text-white font-bold text-sm">{value}</p>
                      <p className="text-slate-500 text-xs">{label}</p>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-3 
                               border-t border-slate-700/50">
                  <button onClick={() => toggleActive(exam)}
                    className={`flex items-center gap-1.5 text-xs px-3 py-2 
                               rounded-lg font-medium transition-all flex-1
                               justify-center border
                               ${exam.isActive
                                 ? 'border-amber-500/30 text-amber-400 '
                                 + 'bg-amber-500/10 hover:bg-amber-500/20'
                                 : 'border-emerald-500/30 text-emerald-400 '
                                 + 'bg-emerald-500/10 hover:bg-emerald-500/20'}`}>
                    {exam.isActive
                      ? <><ToggleRight size={14}/> Deactivate</>
                      : <><ToggleLeft size={14}/> Activate</>}
                  </button>
                  <button onClick={() => navigate('/admin/responses')}
                    className="flex items-center gap-1.5 text-xs px-3 py-2 
                               rounded-lg font-medium border border-blue-500/30 
                               text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 
                               transition-all">
                    <Eye size={14}/> Results
                  </button>
                  <button onClick={() => handleDelete(exam._id)}
                    disabled={deleting === exam._id}
                    className="flex items-center gap-1.5 text-xs px-3 py-2 
                               rounded-lg font-medium border border-red-500/30 
                               text-red-400 bg-red-500/10 hover:bg-red-500/20 
                               transition-all disabled:opacity-50">
                    <Trash2 size={14}/>
                    {deleting === exam._id ? '...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}