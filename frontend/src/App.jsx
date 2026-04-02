import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login             from './pages/Login';
import Signup            from './pages/Signup';
import StudentDashboard  from './pages/StudentDashboard';
import AdminDashboard    from './pages/AdminDashboard';
import ExamPage          from './pages/ExamPage';
import ResultPage        from './pages/ResultPage';
import Profile           from './pages/Profile';
import CreateExam        from './pages/CreateExam';
import ManageExams       from './pages/ManageExams';
import AllResponses      from './pages/AllResponses';
import EvaluateResponse  from './pages/EvaluateResponse';
import NotFound          from './pages/NotFound';
import Loader            from './components/Loader';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
};

const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" replace />;
  return user.role === 'admin'
    ? <Navigate to="/admin/dashboard" replace />
    : <Navigate to="/student/dashboard" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"       element={<RootRedirect />} />
        <Route path="/login"  element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/student/dashboard" element={
          <ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>
        }/>
        <Route path="/student/profile" element={
          <ProtectedRoute role="student"><Profile /></ProtectedRoute>
        }/>
        <Route path="/exam/:id" element={
          <ProtectedRoute role="student"><ExamPage /></ProtectedRoute>
        }/>
        <Route path="/result/:id" element={
          <ProtectedRoute><ResultPage /></ProtectedRoute>
        }/>
        <Route path="/admin/dashboard" element={
          <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
        }/>
        <Route path="/admin/profile" element={
          <ProtectedRoute role="admin"><Profile /></ProtectedRoute>
        }/>
        <Route path="/admin/create-exam" element={
          <ProtectedRoute role="admin"><CreateExam /></ProtectedRoute>
        }/>
        <Route path="/admin/manage-exams" element={
          <ProtectedRoute role="admin"><ManageExams /></ProtectedRoute>
        }/>
        <Route path="/admin/responses" element={
          <ProtectedRoute role="admin"><AllResponses /></ProtectedRoute>
        }/>
        <Route path="/admin/evaluate/:id" element={
          <ProtectedRoute role="admin"><EvaluateResponse /></ProtectedRoute>
        }/>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}