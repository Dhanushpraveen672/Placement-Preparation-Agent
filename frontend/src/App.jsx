import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';

// Layouts
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Problems from './pages/Problems';
import Questions from './pages/Questions';
import MockInterview from './pages/MockInterview';
import Progress from './pages/Progress';
import Resume from './pages/Resume';
import SkillGap from './pages/SkillGap';
import Roadmap from './pages/Roadmap';
import AIAssistant from './pages/AIAssistant';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

// Layout wrappers for cohesive presentation
const AppLayout = ({ children }) => {
  return (
    <div className="flex flex-col h-screen bg-slate-950 overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        {children}
      </div>
    </div>
  );
};

const StandardLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-950">
      <Navbar />
      {children}
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          
          {/* Public Routes */}
          <Route path="/" element={<StandardLayout><Landing /></StandardLayout>} />
          <Route path="/login" element={<StandardLayout><Login /></StandardLayout>} />
          <Route path="/register" element={<StandardLayout><Register /></StandardLayout>} />
          
          {/* Student Toolkit Protected Routes (using Sidebar Layout) */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <AppLayout><Dashboard /></AppLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/problems" 
            element={
              <ProtectedRoute>
                <AppLayout><Problems /></AppLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/questions" 
            element={
              <ProtectedRoute>
                <AppLayout><Questions /></AppLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/interview" 
            element={
              <ProtectedRoute>
                <AppLayout><MockInterview /></AppLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/progress" 
            element={
              <ProtectedRoute>
                <AppLayout><Progress /></AppLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/resume" 
            element={
              <ProtectedRoute>
                <AppLayout><Resume /></AppLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/skill-gap" 
            element={
              <ProtectedRoute>
                <AppLayout><SkillGap /></AppLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/roadmap" 
            element={
              <ProtectedRoute>
                <AppLayout><Roadmap /></AppLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/assistant" 
            element={
              <ProtectedRoute>
                <AppLayout><AIAssistant /></AppLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <AppLayout><Profile /></AppLayout>
              </ProtectedRoute>
            } 
          />
          
          {/* Admin Protected Routes */}
          <Route 
            path="/admin" 
            element={
              <AdminRoute>
                <StandardLayout><Admin /></StandardLayout>
              </AdminRoute>
            } 
          />

          {/* 404 Route */}
          <Route path="*" element={<StandardLayout><NotFound /></StandardLayout>} />

        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
