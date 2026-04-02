import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { GraduationCap, User, Mail, Lock, Phone, 
         Building, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function Signup() {
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    role: 'student', phone: '', department: '',
  });
  const [show, setShow]       = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password)
      return toast.error('Please fill all required fields');
    if (form.password.length < 6)
      return toast.error('Password must be at least 6 characters');
    try {
      setLoading(true);
      const { data } = await API.post('/auth/register', form);
      login(data);
      toast.success(`Account created! Welcome, ${data.name}! 🎉`);
      navigate(data.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center 
                   justify-center p-6">
      <div className="w-full max-w-lg animate-slide-up">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center 
                         justify-center mx-auto mb-4">
            <GraduationCap size={28} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white">Create Account</h2>
          <p className="text-slate-400 mt-1">Join ExamPortal today</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="label">Full Name *</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 
                                          text-slate-500" />
                <input type="text" placeholder="Your full name"
                  value={form.name} onChange={e => set('name', e.target.value)}
                  className="input-field pl-10" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="label">Email Address *</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 
                                          text-slate-500" />
                <input type="email" placeholder="you@example.com"
                  value={form.email} onChange={e => set('email', e.target.value)}
                  className="input-field pl-10" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="label">Password *</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 
                                          text-slate-500" />
                <input type={show ? 'text' : 'password'}
                  placeholder="Minimum 6 characters"
                  value={form.password} onChange={e => set('password', e.target.value)}
                  className="input-field pl-10 pr-10" />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 
                             text-slate-500 hover:text-slate-300">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Phone + Department in a row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Phone</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3.5 top-1/2 
                                             -translate-y-1/2 text-slate-500" />
                  <input type="tel" placeholder="+91 XXXXX"
                    value={form.phone} onChange={e => set('phone', e.target.value)}
                    className="input-field pl-10" />
                </div>
              </div>
              <div>
                <label className="label">Department</label>
                <div className="relative">
                  <Building size={16} className="absolute left-3.5 top-1/2 
                                                -translate-y-1/2 text-slate-500" />
                  <input type="text" placeholder="CSE, IT..."
                    value={form.department}
                    onChange={e => set('department', e.target.value)}
                    className="input-field pl-10" />
                </div>
              </div>
            </div>

            {/* Role */}
            <div>
              <label className="label">Role</label>
              <div className="grid grid-cols-2 gap-3">
                {['student', 'admin'].map(r => (
                  <button key={r} type="button"
                    onClick={() => set('role', r)}
                    className={`py-3 rounded-lg border text-sm font-semibold 
                               capitalize transition-all duration-200
                               ${form.role === r
                                 ? 'bg-blue-600 border-blue-500 text-white'
                                 : 'bg-slate-800 border-slate-700 text-slate-400 '
                                 + 'hover:border-slate-600'}`}>
                    {r === 'student' ? '🎓 Student' : '⚙️ Admin'}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center 
                         gap-2 py-3 mt-2">
              {loading
                ? <><div className="w-5 h-5 border-2 border-white/30 
                                    border-t-white rounded-full animate-spin" />
                    Creating...</>
                : <><span>Create Account</span><ArrowRight size={18} /></>}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-400 mt-5 text-sm">
          Already have an account?{' '}
          <Link to="/login"
            className="text-blue-400 hover:text-blue-300 font-semibold">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}