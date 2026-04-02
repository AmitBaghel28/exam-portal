import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { GraduationCap, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function Login() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [show, setShow]       = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password)
      return toast.error('Please fill all fields');
    try {
      setLoading(true);
      const { data } = await API.post('/auth/login', form);
      login(data);
      toast.success(`Welcome back, ${data.name}! 👋`);
      navigate(data.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">

      {/* Left Panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-blue-900
                     via-slate-900 to-slate-950 items-center justify-center p-12
                     relative overflow-hidden">

        {/* Decorative Circles */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-600/10
                       rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-indigo-600/10
                       rounded-full blur-3xl"></div>

        <div className="relative z-10 text-center max-w-md">

          {/* Logo */}
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center
                         justify-center mx-auto mb-8 shadow-2xl
                         shadow-blue-600/30">
            <GraduationCap size={40} className="text-white" />
          </div>

          <h1 className="text-4xl font-bold text-white mb-3">
            Online Exam Portal
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed">
            A secure, fast and reliable platform for conducting
            online examinations anytime, anywhere.
          </p>

          {/* Features */}
          <div className="mt-10 space-y-3 text-left">
            {[
              { emoji: '🔒', title: 'Secure Exams',
                desc: 'Tab switch detection & auto-submit' },
              { emoji: '⚡', title: 'Instant Results',
                desc: 'MCQ auto-graded immediately' },
              { emoji: '📊', title: 'Detailed Reports',
                desc: 'Track performance and scores' },
            ].map(({ emoji, title, desc }) => (
              <div key={title}
                className="flex items-center gap-4 bg-white/5 border
                           border-white/10 rounded-xl px-4 py-3">
                <span className="text-2xl">{emoji}</span>
                <div>
                  <p className="text-white font-semibold text-sm">{title}</p>
                  <p className="text-slate-400 text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Developer Credit */}
          <div className="mt-8 bg-white/5 border border-white/10
                         rounded-xl p-4">
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">
              Developed & Deployed by
            </p>
            <p className="text-white font-bold text-lg">
              Amit Kumar Baghel
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-slide-up">

          {/* Mobile Logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center
                           justify-center">
              <GraduationCap size={22} className="text-white" />
            </div>
            <div>
              <p className="text-white font-bold">Online Exam Portal</p>
              <p className="text-slate-400 text-xs">by Amit Kumar Baghel</p>
            </div>
          </div>

          <h2 className="text-3xl font-bold text-white mb-2">Welcome back</h2>
          <p className="text-slate-400 mb-8">
            Sign in to continue to your account
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail size={17} className="absolute left-3.5 top-1/2
                                          -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-1/2
                                          -translate-y-1/2 text-slate-500" />
                <input
                  type={show ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="input-field pl-10 pr-10"
                />
                <button type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2
                             text-slate-500 hover:text-slate-300 transition-colors">
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center
                         gap-2 py-3">
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30
                                  border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-slate-400 mt-6 text-sm">
            Don't have an account?{' '}
            <Link to="/signup"
              className="text-blue-400 hover:text-blue-300
                         font-semibold transition-colors">
              Create account
            </Link>
          </p>

          {/* Bottom Credit — Mobile only */}
          <p className="text-center text-slate-600 text-xs mt-8 lg:hidden">
            Developed by Amit Kumar Baghel
          </p>
        </div>
      </div>
    </div>
  );
}