import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import {
  Search, Eye, CheckCircle, Clock,
  AlertCircle, Users, FileText, TrendingUp
} from 'lucide-react';

export default function AllResponses() {
  const navigate = useNavigate();
  const [responses, setResponses] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('all');

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await API.get('/responses/all');
        setResponses(data);
      } catch {
        toast.error('Failed to load responses');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = responses.filter(r => {
    const matchSearch =
      r.studentId?.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.examId?.title?.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === 'all' ? true :
      filter === 'pending' ? r.status === 'pending_review' :
      filter === 'evaluated' ? r.status === 'evaluated' : true;
    return matchSearch && matchFilter;
  });

  const stats = {
    total:     responses.length,
    pending:   responses.filter(r => r.status === 'pending_review').length,
    evaluated: responses.filter(r => r.status === 'evaluated').length,
    passed:    responses.filter(r => r.isPassed).length,
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">All Submissions</h1>
          <p className="text-slate-400 mt-1">
            Review and evaluate student exam responses
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label:'Total',     value: stats.total,
              icon: FileText,  color:'text-blue-400',   bg:'bg-blue-500/20' },
            { label:'Pending',   value: stats.pending,
              icon: Clock,     color:'text-amber-400',  bg:'bg-amber-500/20' },
            { label:'Evaluated', value: stats.evaluated,
              icon: CheckCircle,color:'text-emerald-400',bg:'bg-emerald-500/20'},
            { label:'Passed',    value: stats.passed,
              icon: TrendingUp, color:'text-purple-400', bg:'bg-purple-500/20'},
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="card flex items-center gap-4">
              <div className={`w-11 h-11 ${bg} rounded-xl flex items-center 
                             justify-center`}>
                <Icon size={20} className={color}/>
              </div>
              <div>
                <p className="text-xl font-bold text-white">{value}</p>
                <p className="text-sm text-slate-400">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 
                                        text-slate-500"/>
            <input type="text" placeholder="Search by student or exam..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="input-field pl-11"/>
          </div>
          <div className="flex gap-2">
            {['all','pending','evaluated'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-2.5 rounded-lg text-sm font-medium 
                           capitalize transition-all border
                           ${filter === f
                             ? 'bg-blue-600 border-blue-500 text-white'
                             : 'bg-slate-800 border-slate-700 text-slate-400 '
                             + 'hover:border-slate-600'}`}>
                {f === 'all' ? 'All' : f === 'pending' ? '⏳ Pending' : '✅ Evaluated'}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-slate-700 border-t-blue-500 
                           rounded-full animate-spin"/>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card text-center py-16">
            <FileText size={48} className="text-slate-600 mx-auto mb-4"/>
            <p className="text-xl font-semibold text-slate-400">
              No submissions found
            </p>
          </div>
        ) : (
          <div className="card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700/50">
                    {['Student','Exam','Submitted','Score','Status','Action']
                      .map(h => (
                      <th key={h}
                        className="text-left text-xs font-semibold text-slate-400 
                                   uppercase tracking-wide px-6 py-4">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/30">
                  {filtered.map(r => (
                    <tr key={r._id}
                      className="hover:bg-slate-700/20 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-600/20 rounded-lg 
                                         flex items-center justify-center shrink-0">
                            <span className="text-blue-400 text-sm font-bold">
                              {r.studentId?.name?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="text-white font-medium text-sm">
                              {r.studentId?.name}
                            </p>
                            <p className="text-slate-500 text-xs">
                              {r.studentId?.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-slate-200 text-sm font-medium">
                          {r.examId?.title}
                        </p>
                        <p className="text-slate-500 text-xs">
                          {r.examId?.totalMarks} marks
                        </p>
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-sm">
                        {new Date(r.submittedAt).toLocaleDateString('en-IN',{
                          day:'numeric', month:'short', year:'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`font-bold text-sm
                          ${r.isPassed ? 'text-emerald-400' : 'text-red-400'}`}>
                          {r.totalScore}/{r.totalMarks}
                        </span>
                        <p className="text-xs text-slate-500">
                          {r.totalMarks > 0
                            ? Math.round((r.totalScore/r.totalMarks)*100) : 0}%
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={
                          r.status === 'evaluated'      ? 'badge-success' :
                          r.status === 'pending_review' ? 'badge-warning' :
                          'badge-info'
                        }>
                          {r.status === 'pending_review' ? 'Pending'
                           : r.status === 'evaluated' ? 'Evaluated' : 'Submitted'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => navigate(`/admin/evaluate/${r._id}`)}
                          className="flex items-center gap-1.5 text-xs px-3 py-2 
                                    bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 
                                    rounded-lg transition-all border 
                                    border-blue-500/30 font-medium">
                          <Eye size={13}/>
                          {r.status === 'pending_review' ? 'Evaluate' : 'Review'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}