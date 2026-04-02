import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import {
  User, Mail, Phone, Building, BookOpen,
  Edit3, Save, X, Shield, Calendar,
  Award, FileText, TrendingUp
} from 'lucide-react';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stats, setStats]     = useState(null);
  const [form, setForm] = useState({
    name: '', phone: '', bio: '', department: '', password: ''
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '', phone: user.phone || '',
        bio: user.bio || '', department: user.department || '',
        password: ''
      });
    }
    // Load stats
    const loadStats = async () => {
      try {
        if (user?.role === 'student') {
          const { data } = await API.get('/responses/my');
          const passed = data.filter(r => r.isPassed).length;
          const avg = data.length
            ? Math.round(data.reduce((s,r) => s + r.totalScore, 0) / data.length)
            : 0;
          setStats({ total: data.length, passed, avg });
        }
      } catch {}
    };
    loadStats();
  }, [user]);

  const handleSave = async () => {
    try {
      setLoading(true);
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      const { data } = await API.put('/auth/profile', payload);
      updateUser(data);
      toast.success('Profile updated successfully!');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const InfoRow = ({ icon: Icon, label, value }) => (
    <div className="flex items-center gap-4 py-3 border-b border-slate-700/50 
                   last:border-0">
      <div className="w-9 h-9 bg-slate-700/50 rounded-lg flex items-center 
                     justify-center shrink-0">
        <Icon size={16} className="text-blue-400" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 uppercase tracking-wide mb-0.5">
          {label}
        </p>
        <p className="text-slate-200 font-medium truncate">
          {value || <span className="text-slate-500 italic">Not set</span>}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">My Profile</h1>
          <p className="text-slate-400 mt-1">
            Manage your account information
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">

          {/* Left — Avatar Card */}
          <div className="lg:col-span-1 space-y-4">
            {/* Avatar */}
            <div className="card text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 
                             rounded-2xl flex items-center justify-center mx-auto mb-4 
                             shadow-xl shadow-blue-500/25">
                <span className="text-4xl font-black text-white">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <h2 className="text-xl font-bold text-white">{user?.name}</h2>
              <p className="text-slate-400 text-sm mt-1">{user?.email}</p>
              <div className="mt-3">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 
                                rounded-full text-sm font-semibold
                                ${user?.role === 'admin'
                                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                                  : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'}`}>
                  {user?.role === 'admin' ? <Shield size={12}/> : <User size={12}/>}
                  {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
                </span>
              </div>
              {user?.department && (
                <p className="text-slate-400 text-sm mt-2 flex items-center 
                             justify-center gap-1.5">
                  <Building size={13}/> {user.department}
                </p>
              )}
              <p className="text-slate-500 text-xs mt-2 flex items-center 
                           justify-center gap-1.5">
                <Calendar size={12}/>
                Joined {new Date(user?.createdAt || Date.now())
                  .toLocaleDateString('en-IN', { month:'long', year:'numeric' })}
              </p>
            </div>

            {/* Stats — only for student */}
            {user?.role === 'student' && stats && (
              <div className="card">
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <TrendingUp size={16} className="text-blue-400"/>
                  My Statistics
                </h3>
                <div className="space-y-3">
                  {[
                    { label: 'Exams Taken',   value: stats.total, icon: FileText,
                      color: 'text-blue-400' },
                    { label: 'Exams Passed',  value: stats.passed, icon: Award,
                      color: 'text-emerald-400' },
                    { label: 'Average Score', value: `${stats.avg}%`, icon: TrendingUp,
                      color: 'text-purple-400' },
                  ].map(({ label, value, icon: Icon, color }) => (
                    <div key={label}
                      className="flex items-center justify-between py-2 
                                 border-b border-slate-700/50 last:border-0">
                      <div className="flex items-center gap-2">
                        <Icon size={14} className={color}/>
                        <span className="text-sm text-slate-400">{label}</span>
                      </div>
                      <span className={`font-bold ${color}`}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right — Info / Edit Form */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white">
                  Personal Information
                </h3>
                {!editing ? (
                  <button onClick={() => setEditing(true)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 
                               text-white text-sm font-medium px-4 py-2 rounded-lg 
                               transition-all">
                    <Edit3 size={15}/> Edit Profile
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => setEditing(false)}
                      className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 
                                 text-white text-sm px-3 py-2 rounded-lg transition-all">
                      <X size={15}/> Cancel
                    </button>
                    <button onClick={handleSave} disabled={loading}
                      className="flex items-center gap-2 bg-emerald-600 
                                 hover:bg-emerald-500 text-white text-sm font-medium 
                                 px-4 py-2 rounded-lg transition-all disabled:opacity-50">
                      <Save size={15}/>
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                )}
              </div>

              {!editing ? (
                <div>
                  <InfoRow icon={User}     label="Full Name"   value={user?.name} />
                  <InfoRow icon={Mail}     label="Email"       value={user?.email} />
                  <InfoRow icon={Phone}    label="Phone"       value={user?.phone} />
                  <InfoRow icon={Building} label="Department"  value={user?.department} />
                  <InfoRow icon={BookOpen} label="Bio"         value={user?.bio} />
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="label">Full Name</label>
                    <div className="relative">
                      <User size={16} className="absolute left-3.5 top-1/2 
                                                -translate-y-1/2 text-slate-500"/>
                      <input type="text" value={form.name}
                        onChange={e => setForm({...form, name: e.target.value})}
                        className="input-field pl-10"
                        placeholder="Your full name"/>
                    </div>
                  </div>

                  {/* Phone + Department */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Phone</label>
                      <div className="relative">
                        <Phone size={16} className="absolute left-3.5 top-1/2 
                                                   -translate-y-1/2 text-slate-500"/>
                        <input type="tel" value={form.phone}
                          onChange={e => setForm({...form, phone: e.target.value})}
                          className="input-field pl-10"
                          placeholder="+91 XXXXX"/>
                      </div>
                    </div>
                    <div>
                      <label className="label">Department</label>
                      <div className="relative">
                        <Building size={16} className="absolute left-3.5 top-1/2 
                                                      -translate-y-1/2 text-slate-500"/>
                        <input type="text" value={form.department}
                          onChange={e => setForm({...form, department: e.target.value})}
                          className="input-field pl-10"
                          placeholder="CSE, IT..."/>
                      </div>
                    </div>
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="label">Bio</label>
                    <textarea value={form.bio}
                      onChange={e => setForm({...form, bio: e.target.value})}
                      className="input-field resize-none h-24"
                      placeholder="Tell something about yourself..."/>
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="label">
                      New Password
                      <span className="text-slate-500 font-normal ml-1">
                        (leave empty to keep current)
                      </span>
                    </label>
                    <input type="password" value={form.password}
                      onChange={e => setForm({...form, password: e.target.value})}
                      className="input-field"
                      placeholder="Enter new password"/>
                  </div>
                </div>
              )}
            </div>

            {/* Account Info */}
            <div className="card mt-4">
              <h3 className="text-lg font-bold text-white mb-4">
                Account Details
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Account Type', value: user?.role?.toUpperCase(),
                    color: 'text-blue-400' },
                  { label: 'Email Status', value: 'Verified ✓',
                    color: 'text-emerald-400' },
                  { label: 'Account ID',
                    value: user?._id?.slice(-8).toUpperCase(),
                    color: 'text-slate-300' },
                  { label: 'Status', value: 'Active',
                    color: 'text-emerald-400' },
                ].map(({ label, value, color }) => (
                  <div key={label}
                    className="bg-slate-900/50 rounded-xl p-4 
                               border border-slate-700/50">
                    <p className="text-xs text-slate-500 uppercase 
                                 tracking-wide mb-1">{label}</p>
                    <p className={`font-bold ${color}`}>{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}