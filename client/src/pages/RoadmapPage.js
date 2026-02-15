import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { getRoadmaps, generateRoadmap, toggleRoadmapStep, trackEvent } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  Map, CheckCircle2, Circle, ExternalLink, BookOpen,
  ChevronDown, ChevronUp, Loader2, AlertTriangle, Clock, Award
} from 'lucide-react';

export default function RoadmapPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const generateSlug = searchParams.get('generate');
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [expandedMap, setExpandedMap] = useState(0);
  const [error, setError] = useState(null);

  const loadRoadmaps = React.useCallback(async () => {
    try {
      const res = await getRoadmaps();
      setRoadmaps(res.data);
    } catch {
      setRoadmaps([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleGenerate = React.useCallback(async (slug) => {
    setGenerating(true);
    setError(null);
    try {
      await generateRoadmap(slug);
      await loadRoadmaps();
      setExpandedMap(0);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate roadmap');
    } finally {
      setGenerating(false);
    }
  }, [loadRoadmaps]);

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    loadRoadmaps();
  }, [isAuthenticated, loadRoadmaps]);

  useEffect(() => {
    if (generateSlug && isAuthenticated && !generating) {
      handleGenerate(generateSlug);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generateSlug, isAuthenticated]);

  const handleToggleStep = async (roadmapIndex, stepId) => {
    try {
      const res = await toggleRoadmapStep(roadmapIndex, stepId);
      const updated = [...roadmaps];
      updated[roadmapIndex] = res.data;
      setRoadmaps(updated);
    } catch {
      // silent
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <Map className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Sign In to View Your Roadmap</h2>
        <p className="text-gray-600 mb-6">Create personalized learning roadmaps for your AI career journey.</p>
        <Link to="/login" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700">Sign In</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Loading your roadmaps...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Learning Roadmaps</h1>
          <p className="text-gray-600">{roadmaps.length} roadmap{roadmaps.length !== 1 ? 's' : ''} created</p>
        </div>
        <Link to="/roles" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
          Explore More Roles
        </Link>
      </div>

      {generating && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6 text-center">
          <Loader2 className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-blue-700 font-medium">Generating your personalized roadmap...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {roadmaps.length === 0 && !generating ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <Map className="h-16 w-16 text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No roadmaps yet</h3>
          <p className="text-gray-600 mb-6">Take a quiz for any AI role to generate your personalized learning roadmap.</p>
          <Link to="/roles" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700">
            Browse AI Roles
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {roadmaps.map((roadmap, mapIdx) => {
            const completedCount = roadmap.items?.filter(i => i.completed).length || 0;
            const totalSteps = roadmap.items?.length || 0;
            const progressPct = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;
            const isExpanded = expandedMap === mapIdx;

            return (
              <div key={mapIdx} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <button
                  onClick={() => setExpandedMap(isExpanded ? -1 : mapIdx)}
                  className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4 text-left">
                    <div className="relative">
                      <svg className="w-12 h-12" viewBox="0 0 36 36">
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="3"
                        />
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke={progressPct === 100 ? '#22c55e' : '#3b82f6'}
                          strokeWidth="3"
                          strokeDasharray={`${progressPct}, 100`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-gray-700">
                        {progressPct}%
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{roadmap.roleName || 'Roadmap'}</h3>
                      <p className="text-sm text-gray-500">{completedCount}/{totalSteps} steps completed</p>
                    </div>
                  </div>
                  {isExpanded ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
                </button>

                {isExpanded && (
                  <div className="border-t border-gray-100 p-5">
                    <div className="space-y-4">
                      {roadmap.items?.map((step, stepIdx) => (
                        <div
                          key={step.stepId}
                          className={`relative pl-10 pb-4 ${stepIdx < totalSteps - 1 ? 'border-l-2 border-gray-200 ml-3' : 'ml-3'}`}
                        >
                          <button
                            onClick={() => handleToggleStep(mapIdx, step.stepId)}
                            className="absolute left-0 top-0 -translate-x-1/2"
                          >
                            {step.completed ? (
                              <CheckCircle2 className="h-7 w-7 text-green-500" />
                            ) : (
                              <Circle className="h-7 w-7 text-gray-300 hover:text-blue-400 transition-colors" />
                            )}
                          </button>

                          <div className={`ml-4 p-4 rounded-lg ${step.completed ? 'bg-green-50' : 'bg-gray-50'}`}>
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className={`font-medium ${step.completed ? 'text-green-700 line-through' : 'text-gray-900'}`}>
                                  {step.title}
                                </h4>
                                {step.description && (
                                  <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                                )}
                              </div>
                              <div className="flex items-center gap-1 text-xs text-gray-500 flex-shrink-0 ml-4">
                                <Clock className="h-3 w-3" />
                                {step.durationWeeks}w
                              </div>
                            </div>

                            {step.skills?.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {step.skills.map(s => (
                                  <span key={s} className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded">{s}</span>
                                ))}
                              </div>
                            )}

                            {step.resources?.length > 0 && (
                              <div className="mt-3 space-y-1.5">
                                {step.resources.map((r, i) => (
                                  <a
                                    key={i}
                                    href={r.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                                    onClick={() => trackEvent('course_click', null, { resource: r.title })}
                                  >
                                    <BookOpen className="h-3.5 w-3.5" />
                                    {r.title}
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                ))}
                              </div>
                            )}

                            {step.completed && step.completedAt && (
                              <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
                                <Award className="h-3 w-3" />
                                Completed {new Date(step.completedAt).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
