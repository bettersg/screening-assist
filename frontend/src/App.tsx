import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';

// Public pages (no auth required)
import PublicHome from './pages/PublicHome';
import PublicSearchComingSoon from './pages/PublicSearchComingSoon';
import FormsDirectory from './pages/FormsDirectory';
import FscAimAssessment from './pages/FscAimAssessment';
import Login from './pages/Login';

// Authenticated pages
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AssessmentTypeSelector from './pages/AssessmentTypeSelector';
import NewCase from './pages/NewCase';
import Screening from './pages/Screening';
import DecisionTree from './pages/DecisionTree';
import Reporting from './pages/Reporting';
import CaseHistory from './pages/CaseHistory';
import ManualSearch from './pages/ManualSearch';

import { mockUser } from './data/mockData';
import type { User } from './types';

// Protected Route wrapper
function ProtectedRoute({ user, children }: { user: User | null; children: React.ReactNode }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function App() {
  const [user, setUser] = useState<User | null>(null);

  const handleLogin = () => {
    setUser(mockUser);
  };

  const handleLogout = () => {
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        {/* Public Routes - No authentication required */}
        <Route path="/" element={<PublicHome />} />
        <Route path="/search" element={<PublicSearchComingSoon />} />
        <Route path="/forms" element={<FormsDirectory />} />
        <Route path="/forms/fsc-aim" element={<FscAimAssessment />} />
        <Route path="/login" element={
          user ? <Navigate to="/app" replace /> : <Login onLogin={handleLogin} />
        } />

        {/* Protected Routes - Authentication required */}
        <Route path="/app" element={
          <ProtectedRoute user={user}>
            <Layout user={user!} onLogout={handleLogout}>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/app/assessment/new" element={
          <ProtectedRoute user={user}>
            <Layout user={user!} onLogout={handleLogout}>
              <AssessmentTypeSelector />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/app/assessment/:type/start" element={
          <ProtectedRoute user={user}>
            <Layout user={user!} onLogout={handleLogout}>
              <NewCase />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/app/cases" element={
          <ProtectedRoute user={user}>
            <Layout user={user!} onLogout={handleLogout}>
              <CaseHistory />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/app/case/:caseId/screening" element={
          <ProtectedRoute user={user}>
            <Layout user={user!} onLogout={handleLogout}>
              <Screening />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/app/case/:caseId/decision-tree" element={
          <ProtectedRoute user={user}>
            <Layout user={user!} onLogout={handleLogout}>
              <DecisionTree />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/app/case/:caseId/reporting" element={
          <ProtectedRoute user={user}>
            <Layout user={user!} onLogout={handleLogout}>
              <Reporting />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/app/history" element={
          <ProtectedRoute user={user}>
            <Layout user={user!} onLogout={handleLogout}>
              <CaseHistory />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/app/search" element={
          <ProtectedRoute user={user}>
            <Layout user={user!} onLogout={handleLogout}>
              <ManualSearch />
            </Layout>
          </ProtectedRoute>
        } />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
