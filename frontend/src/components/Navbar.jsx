import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap, LogOut, User, LayoutDashboard,
  BookOpen, FileText, PlusCircle, Menu, X, ChevronDown
} from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const studentLinks = [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ];
  const adminLinks = [
    { to: '/admin/dashboard',    label: 'Dashboard',   icon: LayoutDashboard },
    { to: '/admin/create-exam',  label: 'Create Exam', icon: PlusCircle },
    { to: '/admin/manage-exams', label: 'Manage Exams',icon: BookOpen },
    { to: '/admin/responses',    label: 'Responses',   icon: FileText },
  ];

  const links = user?.role === 'admin' ? adminLinks : studentLinks;
  const profilePath = user?.role === 'admin' ? '/admin/profile' : '/student/profile';

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md 
                    border-b border-slate-700/50 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center 
                           justify-center group-hover:bg-blue-500 transition-colors">
              <GraduationCap size={20} className="text-white" />
            </div>
            <span className="font-bold text-lg text-white hidden sm:block">
              Exam<span className="text-blue-400">Portal</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm 
                           font-medium transition-all duration-200
                           ${isActive(to)
                             ? 'bg-blue-600 text-white'
                             : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {/* User Dropdown */}
            <div className="relative">
              <button onClick={() => setDropOpen(!dropOpen)}
                className="flex items-center gap-2.5 bg-slate-800 hover:bg-slate-700 
                           border border-slate-700 rounded-xl px-3 py-2 
                           transition-all duration-200">
                <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center 
                               justify-center text-xs font-bold text-white">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-white leading-none">
                    {user?.name?.split(' ')[0]}
                  </p>
                  <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
                </div>
                <ChevronDown size={14} className={`text-slate-400 transition-transform 
                  duration-200 ${dropOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropOpen && (
                <div className="absolute right-0 top-12 w-48 bg-slate-800 
                               border border-slate-700 rounded-xl shadow-2xl 
                               py-2 z-50 animate-fade-in">
                  <Link to={profilePath}
                    onClick={() => setDropOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm 
                               text-slate-300 hover:text-white hover:bg-slate-700 
                               transition-colors">
                    <User size={15} /> My Profile
                  </Link>
                  <hr className="border-slate-700 my-1" />
                  <button onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm 
                               text-red-400 hover:text-red-300 hover:bg-slate-700 
                               w-full transition-colors">
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-400 
                         hover:text-white hover:bg-slate-800 transition-colors">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden py-3 border-t border-slate-700/50 
                         animate-slide-up">
            {links.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg 
                           text-sm font-medium transition-colors mb-1
                           ${isActive(to)
                             ? 'bg-blue-600 text-white'
                             : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
                <Icon size={16} /> {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}