import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import RoleExplorer from './pages/RoleExplorer';
import RoleDetail from './pages/RoleDetail';
import QuizPage from './pages/QuizPage';
import RoadmapPage from './pages/RoadmapPage';
import CommunityPage from './pages/CommunityPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import StaticPage from './pages/StaticPage';
import RecommendationsPage from './pages/RecommendationsPage';
import RiskMitigationPage from './pages/RiskMitigationPage';
import CareerPathPlannerPage from './pages/CareerPathPlannerPage';
import EntryLevelResiliencePage from './pages/EntryLevelResiliencePage';

function App() {
  return (
    <AuthProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Layout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/roles" element={<RoleExplorer />} />
            <Route path="/roles/:slug" element={<RoleDetail />} />
            <Route path="/quiz/:slug" element={<QuizPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/community/:slug" element={<CommunityPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/recommendations" element={<RecommendationsPage />} />
            <Route path="/risk-mitigation" element={<RiskMitigationPage />} />
            <Route path="/career-path" element={<CareerPathPlannerPage />} />
            <Route path="/entry-level-resilience" element={<EntryLevelResiliencePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/about" element={<StaticPage page="about" />} />
            <Route path="/privacy" element={<StaticPage page="privacy" />} />
            <Route path="/terms" element={<StaticPage page="terms" />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;
