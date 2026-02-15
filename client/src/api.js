import axios from 'axios';
import {
  mockAuth,
  mockGetRoles,
  mockGetDomains,
  mockGetRole,
  mockGetSuggestions,
  mockGetQuiz,
  mockSubmitQuiz,
  mockGetRoadmaps,
  mockGenerateRoadmap,
  mockToggleRoadmapStep,
  mockGetGrowthPlan,
  mockGetSkillGap,
  mockGetCareerTrends,
  mockGetJobVulnerability,
  mockGetRecommendations,
  mockGetRoleRecommendation,
  mockGetPlatformKPIs,
  mockGetUserMetrics,
  mockGetRiskMitigation,
  mockGetDiscussions,
  mockCreateDiscussion,
  mockReplyDiscussion,
  mockUpvoteDiscussion,
  mockGetCareerPathForms,
  mockGetCareerPathQuiz,
  mockSubmitCareerPathIntake,
  mockSubmitCareerPathQuiz,
  mockGetCareerPathProfile,
  mockSubmitCareerPathWeeklyPulse,
  mockGetCareerPathProgress,
  mockGetTopCareerPersonas,
  mockGetCareerPathAdminDemand,
  mockGetEntryLevelContent,
  mockSubmitEntryLevelIntake,
  mockGetEntryLevelProfile,
  mockGetEntryLevelProgress,
  mockSubmitEntryLevelActivity,
  mockGetEntryLevelLeaderboard,
} from './mockData';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

let backendUnavailable = false;
let sessionExpiryNoticeShown = false;
const SESSION_EXPIRED_EVENT = 'career-ai:session-expired';

const isNetworkFailure = (err) => {
  if (!err) return false;
  if (!err.response) return true;
  return err.code === 'ERR_NETWORK' || err.code === 'ECONNREFUSED';
};

const mockResponse = (data) => Promise.resolve({ data });

const requestWithFallback = async (requestFn, fallbackFn) => {
  if (backendUnavailable) {
    return mockResponse(fallbackFn());
  }

  try {
    const response = await requestFn();
    backendUnavailable = false;
    return response;
  } catch (err) {
    if (isNetworkFailure(err)) {
      backendUnavailable = true;
      return mockResponse(fallbackFn());
    }
    throw err;
  }
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('career-ai-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    sessionExpiryNoticeShown = false;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const hadToken = Boolean(localStorage.getItem('career-ai-token'));
      localStorage.removeItem('career-ai-token');
      if (hadToken && !sessionExpiryNoticeShown && typeof window !== 'undefined') {
        sessionExpiryNoticeShown = true;
        window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
      }
    }
    return Promise.reject(err);
  }
);

// Auth
export const loginAsGuest = (name) => requestWithFallback(
  () => api.post('/auth/guest', { name }),
  () => mockAuth(name)
);
export const login = (email, name) => requestWithFallback(
  () => api.post('/auth/login', { email, name }),
  () => mockAuth(name || email?.split('@')?.[0] || 'User', email)
);

// Roles
export const getRoles = (params) => requestWithFallback(
  () => api.get('/roles', { params }),
  () => mockGetRoles(params)
);
export const getDomains = () => requestWithFallback(
  () => api.get('/roles/domains'),
  () => mockGetDomains()
);
export const getRole = (slug) => requestWithFallback(
  () => api.get(`/roles/${slug}`),
  () => mockGetRole(slug)
);

// Search
export const searchRoles = (params) => requestWithFallback(
  () => api.get('/search', { params }),
  () => mockGetRoles(params)
);
export const getSearchSuggestions = (q) => requestWithFallback(
  () => api.get('/search/suggestions', { params: { q } }),
  () => mockGetSuggestions(q)
);

// Quiz
export const getQuiz = (roleSlug) => requestWithFallback(
  () => api.get(`/quiz/${roleSlug}`),
  () => mockGetQuiz(roleSlug)
);
export const submitQuiz = (roleSlug, answers) => requestWithFallback(
  () => api.post(`/quiz/${roleSlug}/submit`, { answers }),
  () => mockSubmitQuiz(roleSlug, answers)
);

// Roadmap
export const generateRoadmap = (roleSlug) => requestWithFallback(
  () => api.post(`/roadmap/generate/${roleSlug}`),
  () => mockGenerateRoadmap(roleSlug)
);
export const getRoadmaps = () => requestWithFallback(
  () => api.get('/roadmap'),
  () => mockGetRoadmaps()
);
export const toggleRoadmapStep = (roadmapIndex, stepId) => requestWithFallback(
  () => api.patch(`/roadmap/${roadmapIndex}/step/${stepId}`),
  () => mockToggleRoadmapStep(roadmapIndex, stepId)
);

// Discussions
export const getDiscussions = (roleSlug, params) => requestWithFallback(
  () => api.get(`/discussions/${roleSlug}`, { params }),
  () => mockGetDiscussions(roleSlug, params)
);
export const createDiscussion = (roleSlug, data) => requestWithFallback(
  () => api.post(`/discussions/${roleSlug}`, data),
  () => mockCreateDiscussion(roleSlug, data)
);
export const replyToDiscussion = (id, content) => requestWithFallback(
  () => api.post(`/discussions/${id}/reply`, { content }),
  () => mockReplyDiscussion(id, content)
);
export const upvoteDiscussion = (id) => requestWithFallback(
  () => api.post(`/discussions/${id}/upvote`),
  () => mockUpvoteDiscussion(id)
);

// Integration
export const getSkillGap = (roleSlug) => requestWithFallback(
  () => api.get(`/integration/skill-gap/${roleSlug}`),
  () => mockGetSkillGap(roleSlug)
);
export const getGrowthPlan = () => requestWithFallback(
  () => api.get('/integration/growth-plan'),
  () => mockGetGrowthPlan()
);
export const getCareerTrends = () => requestWithFallback(
  () => api.get('/integration/career-trends'),
  () => mockGetCareerTrends()
);
export const getJobVulnerability = (currentRole) => requestWithFallback(
  () => api.get('/integration/job-vulnerability', { params: { currentRole } }),
  () => mockGetJobVulnerability(currentRole)
);

// Analytics
export const trackEvent = (eventType, roleId, metadata) => api.post('/analytics/track', { eventType, roleId, metadata }).catch(() => {});
export const getAnalyticsSummary = (days) => requestWithFallback(
  () => api.get('/analytics/summary', { params: { days } }),
  () => ({
    totalEvents: 1240,
    topEvents: [
      { eventType: 'role_view', count: 480 },
      { eventType: 'quiz_start', count: 330 },
      { eventType: 'quiz_submit', count: 210 },
      { eventType: 'roadmap_generate', count: 120 },
    ],
  })
);

// AI Recommendations
export const getRecommendations = () => requestWithFallback(
  () => api.get('/recommendations'),
  () => mockGetRecommendations()
);
export const getRoleRecommendation = (slug) => requestWithFallback(
  () => api.get(`/recommendations/role/${slug}`),
  () => mockGetRoleRecommendation(slug)
);

// Metrics & KPIs
export const getPlatformKPIs = () => requestWithFallback(
  () => api.get('/metrics/kpi'),
  () => mockGetPlatformKPIs()
);
export const getUserMetrics = () => requestWithFallback(
  () => api.get('/metrics/user'),
  () => mockGetUserMetrics()
);
export const getRiskMitigation = () => requestWithFallback(
  () => api.get('/metrics/risk-mitigation'),
  () => mockGetRiskMitigation()
);

// Career Path (Onboarding + Qualification + 12-Month Plan)
export const getCareerPathForms = () => requestWithFallback(
  () => api.get('/career-path/forms'),
  () => mockGetCareerPathForms()
);
export const submitCareerPathIntake = (payload) => requestWithFallback(
  () => api.post('/career-path/intake', payload),
  () => mockSubmitCareerPathIntake(payload)
);
export const getCareerPathQuiz = (persona) => requestWithFallback(
  () => api.get('/career-path/quiz', { params: { persona } }),
  () => mockGetCareerPathQuiz(persona)
);
export const submitCareerPathQuiz = (payload) => requestWithFallback(
  () => api.post('/career-path/quiz/submit', payload),
  () => mockSubmitCareerPathQuiz(payload)
);
export const getCareerPathProfile = (sessionId) => requestWithFallback(
  () => api.get(`/career-path/profile/${sessionId}`),
  () => mockGetCareerPathProfile(sessionId)
);
export const submitCareerPathWeeklyPulse = (payload) => requestWithFallback(
  () => api.post('/career-path/weekly-pulse', payload),
  () => mockSubmitCareerPathWeeklyPulse(payload)
);
export const getCareerPathProgress = (sessionId) => requestWithFallback(
  () => api.get(`/career-path/progress/${sessionId}`),
  () => mockGetCareerPathProgress(sessionId)
);
export const getTopCareerPersonas = (limit = 3) => requestWithFallback(
  () => api.get('/career-path/personas/top', { params: { limit } }),
  () => mockGetTopCareerPersonas(limit)
);
export const getCareerPathAdminDemand = () => requestWithFallback(
  () => api.get('/career-path/admin/demand-dashboard'),
  () => mockGetCareerPathAdminDemand()
);
export const getEntryLevelContent = () => requestWithFallback(
  () => api.get('/career-path/entry-level/content'),
  () => mockGetEntryLevelContent()
);
export const submitEntryLevelIntake = (payload) => requestWithFallback(
  () => api.post('/career-path/entry-level/intake', payload),
  () => mockSubmitEntryLevelIntake(payload)
);
export const getEntryLevelProfile = (sessionId) => requestWithFallback(
  () => api.get(`/career-path/entry-level/profile/${sessionId}`),
  () => mockGetEntryLevelProfile(sessionId)
);
export const getEntryLevelProgress = (sessionId) => requestWithFallback(
  () => api.get(`/career-path/entry-level/progress/${sessionId}`),
  () => mockGetEntryLevelProgress(sessionId)
);
export const submitEntryLevelActivity = (payload) => requestWithFallback(
  () => api.post('/career-path/entry-level/activity', payload),
  () => mockSubmitEntryLevelActivity(payload)
);
export const getEntryLevelLeaderboard = (params = {}) => requestWithFallback(
  () => api.get('/career-path/entry-level/leaderboard', { params }),
  () => mockGetEntryLevelLeaderboard(params)
);

export default api;
