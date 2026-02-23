import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import IncidentReport from './pages/IncidentReport';
import MyTasks from './pages/MyTasks';
import Login from './pages/Login';
import PublicDashboard from './pages/PublicDashboard';
import Layout from './components/Layout';
import React, { useEffect, useState } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRole }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return (
    <div className="h-screen w-full flex items-center justify-center bg-slate-900 text-blue-400">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
    </div>
  );

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = localStorage.getItem('userRole');
  if (allowedRole && userRole !== allowedRole) {
    return <Navigate to={userRole === 'Admin' ? '/dashboard' : '/report'} replace />;
  }
  return children ? children : <Outlet />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/public" element={<PublicDashboard />} />

        {/* Protected Layout Routes */}
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRole="Admin">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/report"
            element={
              <ProtectedRoute allowedRole="Engineer">
                <IncidentReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tasks"
            element={
              <ProtectedRoute allowedRole="Engineer">
                <MyTasks />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
