import { Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import Home from './pages/Home'
import About from './pages/About'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import ManagerDashboard from './pages/ManagerDashboard'
import ClientDashboard from './pages/ClientDashboard'
import WorkerDashboard from './pages/WorkerDashboard'
import { useTheme } from './hooks/useTheme'
import './App.css'

function App() {
  useTheme(); // Initialize theme on mount

  const PrivateRoute = ({ children, allowedRole }) => {
    const role = localStorage.getItem('ft_role');
    const token = localStorage.getItem('access_token');
    
    if (!token) return <Navigate to="/signin" replace />;
    if (role !== allowedRole) return <Navigate to={`/dashboard/${role || 'manager'}`} replace />;
    return children;
  };

  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Routes>
        <Route path="/"                    element={<LandingPage />} />
        <Route path="/home"                element={<Home />} />
        <Route path="/about"               element={<About />} />
        <Route path="/signin"              element={<SignIn />} />
        <Route path="/signup"              element={<SignUp />} />
        <Route path="/dashboard/manager"   element={<PrivateRoute allowedRole="manager"><ManagerDashboard /></PrivateRoute>} />
        <Route path="/dashboard/client"    element={<PrivateRoute allowedRole="client"><ClientDashboard /></PrivateRoute>} />
        <Route path="/dashboard/worker"    element={<PrivateRoute allowedRole="worker"><WorkerDashboard /></PrivateRoute>} />
        <Route path="*"                    element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
