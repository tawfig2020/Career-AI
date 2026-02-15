import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getRiskMitigation } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert, Loader2, TrendingUp, Shield, Zap,
  AlertTriangle, CheckCircle2, ArrowRight, Target, Lightbulb,
  Users, BookOpen, Globe
} from 'lucide-react';

const strategyIcons = {
  upskill: Zap,
  diversify: Globe,
  network: Users,
  pivot: ArrowRight,
};

export default function RiskMitigationPage() {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadRiskMitigation = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getRiskMitigation();
      setData(response.data);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load risk data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    loadRiskMitigation();
  }, [isAuthenticated, loadRiskMitigation]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <ShieldAlert className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Career Risk Mitigation</h2>
        <p className="text-gray-600 mb-6">Sign in to assess your career risk and discover mitigation strategies.</p>
        <Link to="/login" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">Sign In</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Analyzing career risk factors...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <AlertTriangle className="h-12 w-12 text-red-300 mx-auto mb-4" />
        <p className="text-gray-600 mb-4">{error}</p>
        <button onClick={loadRiskMitigation} className="text-blue-600 hover:underline">Try Again</button>
      </div>
    );
  }

  const { personalRisk, highRiskRoles, safeAlternatives, mitigationStrategies } = data || {};

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl">
            <ShieldAlert className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Risk Mitigation</h1>
            <p className="text-gray-600">Protect your career against automation and market shifts</p>
          </div>
        </div>
      </div>

      {/* Personal Risk Assessment */}
      {personalRisk ? (
        <div className={`rounded-xl border-2 p-6 mb-8 ${
          personalRisk.riskLevel === 'low' ? 'border-green-200 bg-green-50/50' :
          personalRisk.riskLevel === 'moderate' ? 'border-yellow-200 bg-yellow-50/50' :
          'border-red-200 bg-red-50/50'
        }`}>
          <div className="flex items-start gap-6">
            <div className="flex-shrink-0 text-center">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold border-4 ${
                personalRisk.riskLevel === 'low' ? 'border-green-300 text-green-700 bg-green-100' :
                personalRisk.riskLevel === 'moderate' ? 'border-yellow-300 text-yellow-700 bg-yellow-100' :
                'border-red-300 text-red-700 bg-red-100'
              }`}>
                {personalRisk.overallRiskScore}/10
              </div>
              <div className={`text-xs font-semibold mt-2 uppercase tracking-wider ${
                personalRisk.riskLevel === 'low' ? 'text-green-700' :
                personalRisk.riskLevel === 'moderate' ? 'text-yellow-700' : 'text-red-700'
              }`}>
                {personalRisk.riskLevel} risk
              </div>
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Your Personal Risk Assessment</h2>
              <p className="text-sm text-gray-700 mb-4">{personalRisk.recommendation}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="text-center p-3 bg-white/70 rounded-lg">
                  <div className="text-lg font-bold text-green-600">{personalRisk.breakdown.low}</div>
                  <div className="text-xs text-gray-500">Low Risk Roles</div>
                </div>
                <div className="text-center p-3 bg-white/70 rounded-lg">
                  <div className="text-lg font-bold text-yellow-600">{personalRisk.breakdown.moderate}</div>
                  <div className="text-xs text-gray-500">Moderate Risk</div>
                </div>
                <div className="text-center p-3 bg-white/70 rounded-lg">
                  <div className="text-lg font-bold text-red-600">{personalRisk.breakdown.high}</div>
                  <div className="text-xs text-gray-500">High Risk</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-8 mb-8 text-center">
          <Target className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-900 mb-2">Take quizzes to unlock your personal risk assessment</h3>
          <p className="text-sm text-gray-600 mb-4">Complete role assessments so we can analyze your career risk profile.</p>
          <Link to="/roles" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm">
            Explore & Assess Roles <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Mitigation Strategies */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            Mitigation Strategies
          </h2>

          {(mitigationStrategies || []).map(strategy => {
            const Icon = strategyIcons[strategy.id] || Lightbulb;
            return (
              <div key={strategy.id} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-start gap-3 mb-3">
                  <div className={`p-2 rounded-lg ${
                    strategy.priority === 'high' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">{strategy.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        strategy.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {strategy.priority} priority
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{strategy.description}</p>
                  </div>
                </div>
                <div className="space-y-1.5 ml-12">
                  {strategy.actions.map((action, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle2 className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
                      {action}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Safe Alternatives */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            Future-Proof Roles
          </h2>
          <p className="text-sm text-gray-500">High-demand, low-risk roles with strong growth outlook</p>

          {(safeAlternatives || []).map(role => (
            <Link
              key={role.slug || role._id}
              to={`/roles/${role.slug}`}
              className="block bg-white rounded-xl border border-gray-200 p-4 hover:border-green-200 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900">{role.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{role.domain}</div>
                  {role.shortDescription && (
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">{role.shortDescription}</p>
                  )}
                  {role.salaryRange && (
                    <div className="text-xs text-gray-500 mt-2">
                      ${(role.salaryRange.min / 1000).toFixed(0)}K – ${(role.salaryRange.max / 1000).toFixed(0)}K
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full capitalize">
                    {role.growthOutlook?.replace('-', ' ')}
                  </span>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full capitalize">
                    {role.demandLevel?.replace('-', ' ')}
                  </span>
                  <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                    Low risk
                  </span>
                </div>
              </div>
            </Link>
          ))}

          {(safeAlternatives || []).length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <BookOpen className="h-8 w-8 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Future-proof role data is loading...</p>
            </div>
          )}
        </div>
      </div>

      {/* High Risk Warning */}
      {highRiskRoles?.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Roles at Higher Automation Risk
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {highRiskRoles.map(role => (
              <Link
                key={role.slug || role._id}
                to={`/roles/${role.slug}`}
                className="bg-white rounded-lg border border-red-100 p-4 hover:bg-red-50/50 transition-colors"
              >
                <div className="font-medium text-gray-900">{role.title}</div>
                <div className="text-xs text-gray-500 mt-0.5">{role.domain}</div>
                {role.mitigationTip && (
                  <p className="text-xs text-red-600 mt-2">{role.mitigationTip}</p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
