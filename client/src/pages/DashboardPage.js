import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getGrowthPlan, getCareerTrends, getJobVulnerability, getRoadmaps, getCareerPathAdminDemand } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, TrendingUp, AlertTriangle, Target, Map,
  ChevronRight, Loader2, BarChart2, Shield, Zap, Star,
  ArrowUpRight, Users
} from 'lucide-react';

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const [growthPlan, setGrowthPlan] = useState(null);
  const [trends, setTrends] = useState(null);
  const [vulnerability, setVulnerability] = useState(null);
  const [roadmaps, setRoadmaps] = useState([]);
  const [adminDemand, setAdminDemand] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const isAdmin = user?.role === 'admin' || String(user?.email || '').toLowerCase().includes('admin');

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    const requests = [
      getGrowthPlan().then(r => setGrowthPlan(r.data)),
      getCareerTrends().then(r => setTrends(r.data)),
      getJobVulnerability().then(r => setVulnerability(r.data)),
      getRoadmaps().then(r => setRoadmaps(r.data)),
    ];

    if (isAdmin) {
      requests.push(getCareerPathAdminDemand().then((r) => setAdminDemand(r.data)));
    }

    Promise.allSettled(requests).finally(() => setLoading(false));
  }, [isAuthenticated, isAdmin]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <LayoutDashboard className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Sign In to View Your Dashboard</h2>
        <p className="text-gray-600 mb-6">Track your progress, see career trends, and get personalized insights.</p>
        <Link to="/login" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700">Sign In</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Loading your dashboard...</p>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'growth', label: 'Growth Plan', icon: Target },
    { id: 'trends', label: 'Career Trends', icon: TrendingUp },
    { id: 'vulnerability', label: 'Job Vulnerability', icon: Shield },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin Demand', icon: Users }] : []),
  ];

  const roleRecs = growthPlan?.roleRecommendations || [];
  const prioritySkills = growthPlan?.prioritySkills || [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Welcome back, {user?.name}</h1>
        <p className="text-gray-600">Your personalized AI career dashboard</p>
      </div>

      {/* Tabs */}
      <div className="overflow-x-auto mb-8">
        <div className="min-w-max flex gap-1 bg-white rounded-lg border border-gray-200 p-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Roles Assessed', value: roleRecs.length, icon: BarChart2, color: 'text-blue-600 bg-blue-50' },
              { label: 'Roadmaps Created', value: roadmaps.length, icon: Map, color: 'text-purple-600 bg-purple-50' },
              { label: 'Skills to Develop', value: prioritySkills.length, icon: Zap, color: 'text-orange-600 bg-orange-50' },
              { label: 'Best Match', value: roleRecs[0] ? `${roleRecs[0].matchScore}%` : 'N/A', icon: Star, color: 'text-green-600 bg-green-50' },
            ].map(stat => (
              <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className={`inline-flex p-2 rounded-lg ${stat.color} mb-3`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Top Role Matches */}
          {roleRecs.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Top Role Matches</h2>
              <div className="space-y-3">
                {roleRecs.slice(0, 5).map(r => (
                  <Link
                    key={r.roleId}
                    to={`/roles/${r.roleSlug}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold ${
                        r.matchScore >= 70 ? 'bg-green-100 text-green-700' :
                        r.matchScore >= 40 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {r.matchScore}%
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{r.roleTitle}</div>
                        <div className="text-xs text-gray-500">{r.domain} &middot; {r.gapCount} skill gap{r.gapCount !== 1 ? 's' : ''}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        r.priority === 'good-fit' ? 'bg-green-100 text-green-700' :
                        r.priority === 'development-needed' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {r.priority.replace('-', ' ')}
                      </span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Priority Skills */}
          {prioritySkills.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Priority Skills to Develop</h2>
              <div className="space-y-3">
                {prioritySkills.map(s => (
                  <div key={s.skill} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                    <span className="font-medium text-gray-900">{s.skill}</span>
                    <span className="text-sm text-orange-700">Appears in {s.frequency} role{s.frequency > 1 ? 's' : ''}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {roleRecs.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <Target className="h-12 w-12 text-gray-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No assessments yet</h3>
              <p className="text-gray-600 mb-4">Take role quizzes to see your personalized matches and growth plan.</p>
              <Link to="/roles" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700">
                Explore Roles <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Growth Plan Tab */}
      {activeTab === 'growth' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Personalized Growth Plan</h2>
            <p className="text-sm text-gray-600 mb-6">Based on your quiz results and skill assessments</p>

            {roleRecs.length > 0 ? (
              <div className="space-y-4">
                {roleRecs.map(r => (
                  <div key={r.roleId} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">{r.roleTitle}</h3>
                        <span className="text-xs text-gray-500">{r.domain}</span>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${
                          r.matchScore >= 70 ? 'text-green-600' : r.matchScore >= 40 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {r.matchScore}% match
                        </div>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                      <div
                        className={`h-full rounded-full ${
                          r.matchScore >= 70 ? 'bg-green-500' : r.matchScore >= 40 ? 'bg-yellow-500' : 'bg-red-400'
                        }`}
                        style={{ width: `${r.matchScore}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex gap-3">
                        <span className="text-gray-500">Demand: <span className="font-medium text-gray-700 capitalize">{r.demandLevel?.replace('-', ' ')}</span></span>
                        <span className="text-gray-500">Growth: <span className="font-medium text-gray-700 capitalize">{r.growthOutlook?.replace('-', ' ')}</span></span>
                      </div>
                      <Link to={`/roles/${r.roleSlug}`} className="text-blue-600 hover:underline flex items-center gap-1">
                        View <ChevronRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">Complete role quizzes to see your growth plan.</p>
                <Link to="/roles" className="text-blue-600 hover:underline text-sm mt-2 inline-block">Browse roles</Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Career Trends Tab */}
      {activeTab === 'trends' && (
        <div className="space-y-6">
          {/* Emerging Roles */}
          {trends?.emergingRoles?.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-1 flex items-center gap-2">
                <ArrowUpRight className="h-5 w-5 text-green-500" /> Emerging Roles
              </h2>
              <p className="text-sm text-gray-500 mb-4">High-demand roles with rapid growth outlook</p>
              <div className="grid md:grid-cols-2 gap-3">
                {trends.emergingRoles.map(r => (
                  <Link
                    key={r.slug}
                    to={`/roles/${r.slug}`}
                    className="flex items-center justify-between p-3 rounded-lg border border-green-100 bg-green-50/50 hover:bg-green-50 transition-colors"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{r.title}</div>
                      <div className="text-xs text-gray-500">{r.domain}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full capitalize">{r.growthOutlook?.replace('-', ' ')}</span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* At-Risk Roles */}
          {trends?.atRiskRoles?.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-1 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" /> At-Risk Roles
              </h2>
              <p className="text-sm text-gray-500 mb-4">Roles with high automation risk</p>
              <div className="space-y-2">
                {trends.atRiskRoles.map(r => (
                  <Link
                    key={r.slug}
                    to={`/roles/${r.slug}`}
                    className="flex items-center justify-between p-3 rounded-lg border border-red-100 bg-red-50/50 hover:bg-red-50 transition-colors"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{r.title}</div>
                      <div className="text-xs text-gray-500">{r.domain}</div>
                    </div>
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">High risk</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Domain Trends */}
          {trends?.domainTrends?.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <BarChart2 className="h-5 w-5 text-blue-500" /> Domain Overview
              </h2>
              <div className="space-y-3">
                {trends.domainTrends.map(d => (
                  <div key={d._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">{d._id}</div>
                      <div className="text-xs text-gray-500">{d.count} role{d.count !== 1 ? 's' : ''}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(d.avgDemand / d.count * 25, 100)}%` }}></div>
                      </div>
                      <span className="text-xs text-gray-500 w-16 text-right">Demand</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!trends && (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
              <TrendingUp className="h-12 w-12 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-500">Career trend data is loading...</p>
            </div>
          )}
        </div>
      )}

      {/* Job Vulnerability Tab */}
      {activeTab === 'vulnerability' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-500" /> Job Vulnerability Assessment
            </h2>
            <p className="text-sm text-gray-500 mb-6">Understand automation risk and find pivot opportunities</p>

            {vulnerability?.currentRoleAssessment ? (
              <div className="mb-6 p-4 border border-gray-200 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">Current Role: {vulnerability.currentRoleAssessment.role}</h3>
                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div className="text-center">
                    <div className={`text-lg font-bold capitalize ${
                      vulnerability.currentRoleAssessment.automationRisk === 'high' ? 'text-red-600' :
                      vulnerability.currentRoleAssessment.automationRisk === 'moderate' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {vulnerability.currentRoleAssessment.automationRisk}
                    </div>
                    <div className="text-xs text-gray-500">Automation Risk</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900 capitalize">{vulnerability.currentRoleAssessment.demandLevel?.replace('-', ' ')}</div>
                    <div className="text-xs text-gray-500">Demand</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-900 capitalize">{vulnerability.currentRoleAssessment.growthOutlook?.replace('-', ' ')}</div>
                    <div className="text-xs text-gray-500">Growth</div>
                  </div>
                </div>
                {vulnerability.currentRoleAssessment.riskFactors?.length > 0 && (
                  <div className="space-y-1">
                    {vulnerability.currentRoleAssessment.riskFactors.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm text-red-600">
                        <AlertTriangle className="h-3.5 w-3.5" /> {f}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg text-center text-sm text-gray-600">
                Select a current role from the Role Explorer to see your vulnerability assessment.
              </div>
            )}

            {/* Pivot Roles */}
            {vulnerability?.suggestedPivotRoles?.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Suggested Pivot Roles</h3>
                <div className="space-y-2">
                  {vulnerability.suggestedPivotRoles.map(r => (
                    <Link
                      key={r.slug}
                      to={`/roles/${r.slug}`}
                      className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-blue-200 hover:bg-blue-50/50 transition-colors"
                    >
                      <div>
                        <div className="font-medium text-gray-900">{r.title}</div>
                        <div className="text-xs text-gray-500">{r.domain}</div>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-1">{r.shortDescription}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0 ml-4">
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full capitalize">{r.growthOutlook?.replace('-', ' ')}</span>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full capitalize">{r.demandLevel?.replace('-', ' ')}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Demand Tab */}
      {activeTab === 'admin' && isAdmin && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" /> Persona Demand Dashboard
            </h2>
            <p className="text-sm text-gray-500 mb-6">Top career persona demand signals from onboarding and weekly pulse activity.</p>

            {adminDemand?.topPersonas?.length > 0 ? (
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                {adminDemand.topPersonas.map((persona, idx) => (
                  <div key={persona.persona} className="border border-blue-100 bg-blue-50/50 rounded-lg p-4">
                    <div className="text-xs text-blue-700 font-semibold mb-1">#{idx + 1} MOST ACTIVE</div>
                    <div className="font-semibold text-gray-900 capitalize">{persona.persona.replace(/-/g, ' ')}</div>
                    <div className="text-sm text-gray-600 mt-1">Demand Score: <span className="font-semibold text-gray-900">{persona.demandScore}</span></div>
                    <div className="text-xs text-gray-500 mt-1">
                      Members: {persona.members} · Active: {persona.activeMembers} ({persona.activeRate}%)
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mb-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600">No demand data yet. Complete career-path intake/quiz to generate signals.</div>
            )}

            {!!adminDemand?.personas?.length && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">All Persona Signals</h3>
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr>
                        <th className="text-left px-3 py-2 font-medium">Persona</th>
                        <th className="text-left px-3 py-2 font-medium">Demand</th>
                        <th className="text-left px-3 py-2 font-medium">Members</th>
                        <th className="text-left px-3 py-2 font-medium">Urgency</th>
                        <th className="text-left px-3 py-2 font-medium">Readiness</th>
                        <th className="text-left px-3 py-2 font-medium">Completion</th>
                        <th className="text-left px-3 py-2 font-medium">Momentum</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminDemand.personas.map((persona) => (
                        <tr key={persona.persona} className="border-t border-gray-100">
                          <td className="px-3 py-2 capitalize">{persona.persona.replace(/-/g, ' ')}</td>
                          <td className="px-3 py-2 font-semibold text-gray-900">{persona.demandScore}</td>
                          <td className="px-3 py-2">{persona.members}</td>
                          <td className="px-3 py-2">{persona.avgUrgency}%</td>
                          <td className="px-3 py-2">{persona.avgReadiness}%</td>
                          <td className="px-3 py-2">{persona.avgCompletion}%</td>
                          <td className={`px-3 py-2 font-medium ${persona.avgMomentum >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {persona.avgMomentum >= 0 ? '+' : ''}{persona.avgMomentum}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
