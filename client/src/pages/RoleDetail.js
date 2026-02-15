import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getRole, trackEvent } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft, Zap, TrendingUp, Shield, BookOpen, Users, ClipboardCheck,
  Map, ExternalLink, DollarSign, BarChart2, ChevronRight, Star
} from 'lucide-react';

const levelColors = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-blue-100 text-blue-700',
  advanced: 'bg-purple-100 text-purple-700',
  expert: 'bg-red-100 text-red-700',
};

export default function RoleDetail() {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    setLoading(true);
    getRole(slug)
      .then(res => {
        setRole(res.data);
        trackEvent('role_view', res.data._id);
      })
      .catch(() => setRole(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-64 bg-gray-200 rounded"></div>
          <div className="h-4 w-96 bg-gray-200 rounded"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!role) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Role not found</h2>
        <Link to="/roles" className="text-blue-600 hover:underline">Back to roles</Link>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart2 },
    { id: 'skills', label: 'Skills', icon: Zap },
    { id: 'pathways', label: 'Pathways', icon: Map },
    { id: 'community', label: 'Community', icon: Users },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <Link to="/roles" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to roles
      </Link>

      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{role.title}</h1>
              {role.featured && (
                <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <Star className="h-3 w-3" /> Featured
                </span>
              )}
            </div>
            <p className="text-gray-500 mb-4">{role.domain} &middot; {role.seniority} level</p>
            <p className="text-gray-700 leading-relaxed">{role.description}</p>
          </div>
          <div className="flex flex-col gap-2 flex-shrink-0">
            {isAuthenticated ? (
              <>
                <Link
                  to={`/quiz/${slug}`}
                  className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
                >
                  <ClipboardCheck className="h-4 w-4" /> Take the Quiz
                </Link>
                <Link
                  to={`/roadmap?generate=${slug}`}
                  className="flex items-center gap-2 bg-white border border-blue-600 text-blue-600 px-5 py-2.5 rounded-lg font-medium hover:bg-blue-50 transition-colors text-sm"
                >
                  <Map className="h-4 w-4" /> Build My Roadmap
                </Link>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
              >
                Sign in to get started
              </Link>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">
          <div className="text-center">
            <Zap className="h-5 w-5 mx-auto text-orange-500 mb-1" />
            <div className="text-sm font-semibold text-gray-900 capitalize">{role.demandLevel?.replace('-', ' ')}</div>
            <div className="text-xs text-gray-500">Demand</div>
          </div>
          <div className="text-center">
            <TrendingUp className="h-5 w-5 mx-auto text-green-500 mb-1" />
            <div className="text-sm font-semibold text-gray-900 capitalize">{role.growthOutlook?.replace('-', ' ')}</div>
            <div className="text-xs text-gray-500">Growth</div>
          </div>
          <div className="text-center">
            <Shield className="h-5 w-5 mx-auto text-blue-500 mb-1" />
            <div className="text-sm font-semibold text-gray-900 capitalize">{role.automationRisk}</div>
            <div className="text-xs text-gray-500">Automation Risk</div>
          </div>
          {role.salaryRange && (
            <div className="text-center">
              <DollarSign className="h-5 w-5 mx-auto text-emerald-500 mb-1" />
              <div className="text-sm font-semibold text-gray-900">
                ${(role.salaryRange.min / 1000).toFixed(0)}K–${(role.salaryRange.max / 1000).toFixed(0)}K
              </div>
              <div className="text-xs text-gray-500">Salary Range</div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Tabs */}
      <div className="sticky top-16 z-40 bg-gray-50 -mx-4 px-4 py-2 mb-6">
        <div className="flex gap-1 bg-white rounded-lg border border-gray-200 p-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors flex-1 justify-center ${
                activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">About This Role</h2>
            <p className="text-gray-700 leading-relaxed">{role.description}</p>
            {role.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {role.tags.map(tag => (
                  <span key={tag} className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">#{tag}</span>
                ))}
              </div>
            )}
          </div>

          {role.relatedRoles?.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Related Roles</h2>
              <div className="grid md:grid-cols-2 gap-3">
                {role.relatedRoles.map(r => (
                  <Link
                    key={r._id}
                    to={`/roles/${r.slug}`}
                    className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-colors"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{r.title}</div>
                      <div className="text-xs text-gray-500">{r.domain}</div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'skills' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Required Skills</h2>
          <div className="space-y-3">
            {role.skills?.map(skill => (
              <div key={skill.name} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="font-medium text-gray-900">{skill.name}</div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${levelColors[skill.level] || ''}`}>
                    {skill.level}
                  </span>
                  <span className="text-xs text-gray-400 capitalize">{skill.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${skill.importance * 10}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-500 w-8">{skill.importance}/10</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'pathways' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Learning Pathway</h2>
          <div className="space-y-6">
            {role.pathway?.map((step, idx) => (
              <div key={idx} className="relative pl-8 pb-6 border-l-2 border-blue-200 last:border-l-0 last:pb-0">
                <div className="absolute left-0 top-0 -translate-x-1/2 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  {step.order}
                </div>
                <div className="ml-4">
                  <h3 className="font-semibold text-gray-900 mb-1">{step.title}</h3>
                  <p className="text-sm text-gray-600 mb-3">{step.description}</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {step.skills?.map(s => (
                      <span key={s} className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded">{s}</span>
                    ))}
                  </div>
                  <div className="text-xs text-gray-500 mb-3">Duration: ~{step.durationWeeks} weeks</div>
                  {step.resources?.length > 0 && (
                    <div className="space-y-2">
                      {step.resources.map((r, i) => (
                        <a
                          key={i}
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                          onClick={() => trackEvent('course_click', role._id, { resource: r.title })}
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          {r.title}
                          <span className="text-xs text-gray-400">({r.provider})</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'community' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Community Discussions</h2>
          <p className="text-gray-600 mb-4">Join the conversation about {role.title}</p>
          <Link
            to={`/community/${slug}`}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
          >
            View Discussions <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
