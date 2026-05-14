import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import LandingLogin from './pages/LandingLogin';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import HomePage from './pages/HomePage';
import AdminDashboard from './pages/AdminDashboard';

/* Routes where the global Navbar should be hidden (they have their own) */
const NO_NAVBAR_PATHS = ['/login', '/'];

function App() {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  const hideNavbar = NO_NAVBAR_PATHS.includes(location.pathname) || location.pathname === '/admin';

  const ProtectedRoute = ({ children, role }) => {
    if (!user) return <Navigate to="/login" />;
    if (role && user.role !== role) {
      if (user.role === 'ADMIN')   return <Navigate to="/admin" replace />;
      if (user.role === 'DOCTOR')  return <Navigate to="/doctor-dash" replace />;
      if (user.role === 'PATIENT') return <Navigate to="/patient-dash" replace />;
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  return (
    <div>
      {!hideNavbar && <Navbar />}
      <div style={hideNavbar ? {} : { maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
        <Routes>
          {/* Root: redirect based on login state */}
          <Route path="/" element={
            !user ? <Navigate to="/login" /> :
            user.role === 'ADMIN'   ? <Navigate to="/admin" /> :
            <Navigate to="/home" />
          } />

          {/* Public landing + login page */}
          <Route path="/login" element={user ? <Navigate to="/" /> : <LandingLogin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Shared home (stats + calendar) for Patient & Doctor */}
          <Route path="/home" element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          } />

          {/* Patient dashboard */}
          <Route path="/patient-dash" element={
            <ProtectedRoute role="PATIENT">
              <PatientDashboard />
            </ProtectedRoute>
          } />

          {/* Doctor dashboard */}
          <Route path="/doctor-dash" element={
            <ProtectedRoute role="DOCTOR">
              <DoctorDashboard />
            </ProtectedRoute>
          } />

          {/* Admin dashboard — full page, no shared navbar */}
          <Route path="/admin" element={
            <ProtectedRoute role="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </div>
  );
}

export default App;
