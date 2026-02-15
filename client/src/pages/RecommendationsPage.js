import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getRecommendations } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles, Loader2, ChevronRight, TrendingUp, Shield, Zap,
  Target, BarChart2, Brain, AlertTriangle, Lightbulb, Star,
  ArrowRight, Clock, DollarSign, Briefcase
} from 'lucide-react';

const insightIcons = {
  strength: Star,
  opportunity: Lightbulb,
  growth: TrendingUp,
  market: Briefcase,
  trend: TrendingUp,
  safety: Shield,
  warning: AlertTriangle,
  action: Zap,
};

const insightColors = {
  strength: 'text-green-600 bg-green-50',
  opportunity: 'text-blue-600 bg-blue-50',
  growth: 'text-purple-600 bg-purple-50',
  market: 'text-emerald-600 bg-emerald-50',
  trend: 'text-indigo-600 bg-indigo-50',
  safety: 'text-green-600 bg-green-50',
  warning: 'text-red-600 bg-red-50',
  action: 'text-orange-600 bg-orange-50',
};

function ScoreBadge({ score }) {
  const color = score >= 75 ? 'bg-green-100 text-green-700 border-green-200'
    : score >= 50 ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
    : 'bg-red-100 text-red-700 border-red-200';
  return (
    <span className={`inline-flex items-center justify-center w-12 h-12 rounded-full text-sm font-bold border ${color}`}>
      {score}
    </span>
  );
}

function DemandBadge({ level }) {
  const colors = {
    'very-high': 'bg-green-100 text-green-700',
    'high': 'bg-emerald-100 text-emerald-700',
    'moderate': 'bg-yellow-100 text-yellow-700',
    'low': 'bg-gray-100 text-gray-600',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${colors[level] || 'bg-gray-100 text-gray-600'}`}>
      {level?.replace('-', ' ')} demand
    </span>
  );
}

export default function RecommendationsPage() {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [view, setView] = useState('top'); // 'top' | 'all' | 'domains'

  const loadRecommendations = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getRecommendations();
      setData(response.data);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load recommendations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    loadRecommendations();
  }, [isAuthenticated, loadRecommendations]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <Sparkles className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">AI-Powered Recommendations</h2>
        <p className="text-gray-600 mb-6">Sign in to get personalized AI career recommendations based on your skills and interests.</p>
        <Link to="/login" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">Sign In</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Analyzing your profile and generating recommendations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <AlertTriangle className="h-12 w-12 text-red-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Error Loading Recommendations</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button onClick={loadRecommendations} className="text-blue-600 hover:underline">Try Again</button>
      </div>
    );
  }

  const recommendations = data?.recommendations || [];
  const allRanked = data?.allRanked || [];
  const domainInsights = data?.domainInsights || [];
  const meta = data?.meta || {};

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">AI Recommendations</h1>
            <p className="text-gray-600">Personalized career paths powered by our AI engine</p>
          </div>
        </div>
        {!meta.hasPersonalization && (
          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <Lightbulb className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-800">Take quizzes for better recommendations</p>
              <p className="text-sm text-amber-700 mt-1">
                Complete role quizzes to unlock personalized scoring based on your actual skills.{' '}
                <Link to="/roles" className="underline font-medium">Explore roles &rarr;</Link>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Roles Analyzed', value: meta.totalRoles || 0, icon: Brain, color: 'text-blue-600 bg-blue-50' },
          { label: 'Quizzes Taken', value: meta.quizzesTaken || 0, icon: Target, color: 'text-purple-600 bg-purple-50' },
          { label: 'Top Score', value: recommendations[0]?.score || 0, icon: Star, color: 'text-green-600 bg-green-50' },
          { label: 'Domains', value: domainInsights.length, icon: BarChart2, color: 'text-orange-600 bg-orange-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className={`inline-flex p-2 rounded-lg ${s.color} mb-3`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div className="text-2xl font-bold text-gray-900">{s.value}</div>
            <div className="text-sm text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* View Tabs */}
      <div className="flex gap-1 bg-white rounded-lg border border-gray-200 p-1 mb-6">
        {[
          { id: 'top', label: 'Top Picks', icon: Sparkles },
          { id: 'all', label: 'All Roles', icon: BarChart2 },
          { id: 'domains', label: 'By Domain', icon: Briefcase },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setView(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors flex-1 justify-center ${
              view === tab.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Top Picks View */}
      {view === 'top' && (
        <div className="space-y-4">
          {recommendations.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <Target className="h-12 w-12 text-gray-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No recommendations yet</h3>
              <p className="text-gray-600 mb-4">Start by exploring AI roles and taking skill assessments.</p>
              <Link to="/roles" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700">
                Explore Roles <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {recommendations.map((rec, idx) => (
            <div key={rec.roleId} className={`bg-white rounded-xl border ${idx === 0 ? 'border-blue-200 ring-1 ring-blue-100' : 'border-gray-200'} p-6 hover:shadow-md transition-shadow`}>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <ScoreBadge score={rec.score} />
                  {idx === 0 && <div className="text-xs text-center text-blue-600 font-medium mt-1">Best</div>}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link to={`/roles/${rec.slug}`} className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                        {rec.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-sm text-gray-500">{rec.domain}</span>
                        <span className="text-gray-300">·</span>
                        <span className="text-sm text-gray-500 capitalize">{rec.seniority}</span>
                        {rec.quizTaken && (
                          <>
                            <span className="text-gray-300">·</span>
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Quiz: {rec.quizMatch}%</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex-shrink-0 hidden sm:flex flex-col items-end gap-1">
                      <DemandBadge level={rec.demandLevel} />
                      <span className="text-xs text-gray-500 capitalize">{rec.growthOutlook?.replace('-', ' ')}</span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mt-2">{rec.shortDescription}</p>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {rec.topSkills.map(skill => (
                      <span key={skill} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md">{skill}</span>
                    ))}
                  </div>

                  {/* Insights */}
                  {rec.insights?.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {rec.insights.slice(0, 3).map((insight, i) => {
                        const Icon = insightIcons[insight.type] || Lightbulb;
                        const colors = insightColors[insight.type] || 'text-gray-600 bg-gray-50';
                        return (
                          <div key={i} className={`flex items-start gap-2 text-sm p-2 rounded-lg ${colors.split(' ')[1]}`}>
                            <Icon className={`h-4 w-4 flex-shrink-0 mt-0.5 ${colors.split(' ')[0]}`} />
                            <span className="text-gray-700">{insight.text}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      {rec.salaryRange && (
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          ${(rec.salaryRange.min / 1000).toFixed(0)}K–${(rec.salaryRange.max / 1000).toFixed(0)}K
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {rec.estimatedWeeks} weeks pathway
                      </span>
                      <span className="flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        {rec.automationRisk} risk
                      </span>
                    </div>
                    <Link
                      to={`/roles/${rec.slug}`}
                      className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View Details <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* All Roles Ranked View */}
      {view === 'all' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">All {allRanked.length} Roles Ranked</h2>
            <p className="text-sm text-gray-500">Complete ranking based on your profile and market data</p>
          </div>
          <div className="divide-y divide-gray-100">
            {allRanked.map((rec, idx) => (
              <Link
                key={rec.roleId}
                to={`/roles/${rec.slug}`}
                className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="text-sm font-medium text-gray-400 w-6 text-right">#{idx + 1}</div>
                <ScoreBadge score={rec.score} />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900">{rec.title}</div>
                  <div className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                    <span>{rec.domain}</span>
                    <span className="text-gray-300">·</span>
                    <span className="capitalize">{rec.seniority}</span>
                    {rec.quizTaken && (
                      <>
                        <span className="text-gray-300">·</span>
                        <span className="text-blue-600">Quiz: {rec.quizMatch}%</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="hidden sm:flex flex-col items-end gap-1 flex-shrink-0">
                  <DemandBadge level={rec.demandLevel} />
                  <span className={`text-xs ${
                    rec.automationRisk === 'low' ? 'text-green-600' :
                    rec.automationRisk === 'moderate' ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {rec.automationRisk} risk
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-300 flex-shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Domain Insights View */}
      {view === 'domains' && (
        <div className="space-y-4">
          {domainInsights.map(d => (
            <div key={d.domain} className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{d.domain}</h3>
                  <p className="text-sm text-gray-500">{d.roles.length} role{d.roles.length !== 1 ? 's' : ''} · Top: {d.topRole}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">{d.avgScore}</div>
                  <div className="text-xs text-gray-500">Avg Score</div>
                </div>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                <div
                  className={`h-full rounded-full ${
                    d.avgScore >= 70 ? 'bg-green-500' : d.avgScore >= 50 ? 'bg-yellow-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${d.avgScore}%` }}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {d.roles.map(title => {
                  const rec = allRanked.find(r => r.title === title);
                  return rec ? (
                    <Link
                      key={title}
                      to={`/roles/${rec.slug}`}
                      className="text-xs bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-blue-700 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-blue-200 transition-colors"
                    >
                      {title} ({rec.score})
                    </Link>
                  ) : (
                    <span key={title} className="text-xs bg-gray-50 text-gray-500 px-3 py-1.5 rounded-lg">{title}</span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LLM Ready Banner */}
      {meta.llmReady && (
        <div className="mt-8 bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <Brain className="h-6 w-6 text-purple-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-purple-900">Enhanced AI Analysis Available</h3>
              <p className="text-sm text-purple-700 mt-1">
                Your profile has enough data for advanced LLM-powered analysis including personalized
                90-day action plans, detailed career trajectory advice, and AI-generated skill development roadmaps.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
