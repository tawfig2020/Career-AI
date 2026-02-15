import React, { useState, useCallback, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Brain, Menu, X, User, LogOut, LayoutDashboard, Compass, Map,
  Github, Twitter, Linkedin, Mail, ExternalLink, ChevronRight,
  ShieldAlert,
  Route,
  Sparkles,
  GraduationCap
} from 'lucide-react';

export default function Layout({ children }) {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showSessionExpired, setShowSessionExpired] = useState(false);

  const navLinks = [
    { to: '/', label: 'Home', icon: Brain },
    { to: '/roles', label: 'AI Roles', icon: Compass },
    { to: '/career-path', label: 'Career Path', icon: Route },
    { to: '/entry-level-resilience', label: 'Entry-Level AI', icon: GraduationCap },
    { to: '/roadmap', label: 'My Roadmap', icon: Map, auth: true },
    { to: '/recommendations', label: 'AI Recs', icon: Sparkles, auth: true },
    { to: '/risk-mitigation', label: 'Risk', icon: ShieldAlert, auth: true },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, auth: true },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/');
    closeMobile();
  }, [logout, navigate, closeMobile]);

  useEffect(() => {
    const handleSessionExpired = () => setShowSessionExpired(true);
    window.addEventListener('career-ai:session-expired', handleSessionExpired);
    return () => window.removeEventListener('career-ai:session-expired', handleSessionExpired);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    setShowSessionExpired(false);
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        {showSessionExpired && (
          <div className="bg-amber-50 border-b border-amber-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-amber-800">
                  Session expired. Please sign in again to continue.
                </p>
                <Link
                  to="/login"
                  className="text-sm font-medium text-amber-900 hover:underline"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        )}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" onClick={closeMobile} className="flex items-center gap-2">
              <Brain className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">Career<span className="text-blue-600">AI</span></span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.filter(l => !l.auth || isAuthenticated).map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(link.to) ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  <Link to="/dashboard" className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    <User className="h-4 w-4" />
                    <span>{user?.name}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600 transition-colors p-1.5 rounded-md hover:bg-red-50"
                    title="Sign Out"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors active:scale-95"
                >
                  Sign In
                </Link>
              )}
            </div>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white shadow-lg">
            <div className="px-4 py-3 space-y-1">
              {navLinks.filter(l => !l.auth || isAuthenticated).map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMobile}
                  className={`flex items-center gap-2 px-3 py-3 rounded-lg text-sm font-medium transition-colors active:bg-gray-100 ${
                    isActive(link.to) ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                  <ChevronRight className="h-4 w-4 ml-auto text-gray-300" />
                </Link>
              ))}
              <div className="border-t border-gray-100 pt-2 mt-2">
                {isAuthenticated ? (
                  <>
                    <div className="flex items-center gap-2 px-3 py-2 text-sm text-gray-500">
                      <User className="h-4 w-4" />
                      Signed in as <span className="font-medium text-gray-700">{user?.name}</span>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg w-full active:bg-red-100 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={closeMobile}
                    className="flex items-center justify-center gap-2 px-3 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg active:scale-95 transition-all"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-gray-900 text-gray-400 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <Link to="/" className="flex items-center gap-2 mb-4 group">
                <Brain className="h-6 w-6 text-blue-400 group-hover:text-blue-300 transition-colors" />
                <span className="text-lg font-bold text-white">CareerAI</span>
              </Link>
              <p className="text-sm mb-4">Discover your future in the AI-driven job market. Explore roles, build skills, and grow your career.</p>
              <div className="flex items-center gap-3">
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg hover:bg-gray-800 hover:text-white transition-colors" aria-label="GitHub">
                  <Github className="h-4 w-4" />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg hover:bg-gray-800 hover:text-white transition-colors" aria-label="Twitter">
                  <Twitter className="h-4 w-4" />
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg hover:bg-gray-800 hover:text-white transition-colors" aria-label="LinkedIn">
                  <Linkedin className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Explore */}
            <div>
              <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Explore</h4>
              <nav className="space-y-2.5 text-sm">
                <Link to="/roles" className="block hover:text-white transition-colors py-0.5">Browse Roles</Link>
                <Link to="/roles?domain=AI+Operations" className="block hover:text-white transition-colors py-0.5">AI Operations</Link>
                <Link to="/roles?domain=AI+Strategy" className="block hover:text-white transition-colors py-0.5">AI Strategy</Link>
                <Link to="/roles?domain=AI+Healthcare" className="block hover:text-white transition-colors py-0.5">AI Healthcare</Link>
                <Link to="/roles?domain=AI+Finance" className="block hover:text-white transition-colors py-0.5">AI Finance</Link>
              </nav>
            </div>

            {/* Features */}
            <div>
              <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Features</h4>
              <nav className="space-y-2.5 text-sm">
                <Link to="/login" className="block hover:text-white transition-colors py-0.5">Take a Quiz</Link>
                <Link to="/career-path" className="block hover:text-white transition-colors py-0.5">Career Path Planner</Link>
                <Link to="/entry-level-resilience" className="block hover:text-white transition-colors py-0.5">Entry-Level AI Resilience</Link>
                <Link to="/roadmap" className="block hover:text-white transition-colors py-0.5">My Roadmap</Link>
                <Link to="/recommendations" className="block hover:text-white transition-colors py-0.5">AI Recommendations</Link>
                <Link to="/dashboard" className="block hover:text-white transition-colors py-0.5">Dashboard</Link>
                <Link to="/risk-mitigation" className="block hover:text-white transition-colors py-0.5">Risk Mitigation</Link>
              </nav>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Company</h4>
              <nav className="space-y-2.5 text-sm">
                <Link to="/about" className="block hover:text-white transition-colors py-0.5">About Us</Link>
                <Link to="/privacy" className="block hover:text-white transition-colors py-0.5">Privacy Policy</Link>
                <Link to="/terms" className="block hover:text-white transition-colors py-0.5">Terms of Service</Link>
                <a href="mailto:support@careerai.com" className="flex items-center gap-1 hover:text-white transition-colors py-0.5">
                  <Mail className="h-3 w-3" /> Contact
                </a>
              </nav>
            </div>
          </div>

          {/* References */}
          <div className="border-t border-gray-800 mt-8 pt-6">
            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-2">Sources & References:</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                <a href="https://www.weforum.org/publications/the-future-of-jobs-report-2023/" target="_blank" rel="noopener noreferrer" className="hover:text-gray-300 flex items-center gap-1">
                  WEF Future of Jobs 2023 <ExternalLink className="h-2.5 w-2.5" />
                </a>
                <a href="https://builtin.com/artificial-intelligence" target="_blank" rel="noopener noreferrer" className="hover:text-gray-300 flex items-center gap-1">
                  Built In – AI Jobs <ExternalLink className="h-2.5 w-2.5" />
                </a>
                <a href="https://www.forbes.com/ai/" target="_blank" rel="noopener noreferrer" className="hover:text-gray-300 flex items-center gap-1">
                  Forbes – AI Roles <ExternalLink className="h-2.5 w-2.5" />
                </a>
                <a href="https://openai.com/research" target="_blank" rel="noopener noreferrer" className="hover:text-gray-300 flex items-center gap-1">
                  OpenAI Research <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
            </div>
            <div className="mb-4 rounded-lg border border-gray-800 bg-gray-950/40 p-3 text-xs text-gray-300">
              <p className="font-semibold text-gray-100">Powered by DDBIS Dr Taufeeq</p>
              <p className="mt-1 leading-relaxed text-gray-400">
                43-2, Jalan Sulaiman 3,<br />
                Taman Putra Sulaiman,<br />
                68000 Ampang, Selangor, Malaysia
              </p>
            </div>
            <p className="text-center text-xs text-gray-600">
              &copy; {new Date().getFullYear()} CareerAI. All rights reserved. Salary data sourced from Glassdoor, Levels.fyi, and LinkedIn (2024).
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
