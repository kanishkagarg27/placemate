import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import Setup from './pages/Interview/Setup';
import Room from './pages/Interview/Room';
import Scorecard from './pages/Interview/Scorecard';
import Upload from './pages/Resume/Upload';
import Analysis from './pages/Resume/Analysis';
import Search from './pages/Intel/Search';
import Report from './pages/Intel/Report';

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/interview" element={<ProtectedRoute><Setup /></ProtectedRoute>} />
      <Route path="/interview/:id" element={<ProtectedRoute><Room /></ProtectedRoute>} />
      <Route path="/interview/:id/scorecard" element={<ProtectedRoute><Scorecard /></ProtectedRoute>} />
      <Route path="/login"     element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register"  element={user ? <Navigate to="/dashboard" /> : <Register />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="*"          element={<Navigate to={user ? '/dashboard' : '/login'} />} />
      <Route path="/resume" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
      <Route path="/resume/:id" element={<ProtectedRoute><Analysis /></ProtectedRoute>} />
      <Route path="/intel" element={<ProtectedRoute><Search /></ProtectedRoute>} />
      <Route path="/intel/:id" element={<ProtectedRoute><Report /></ProtectedRoute>} />
    </Routes>
  );
}