import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Brain,
  ShieldAlert,
  Users,
  Sparkles,
  Target,
  CalendarClock,
  Briefcase,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Loader2,
  Trophy,
  Flame,
  Medal,
  Network,
  BookOpen,
} from 'lucide-react';
import {
  getEntryLevelContent,
  submitEntryLevelIntake,
  getEntryLevelProfile,
  getEntryLevelProgress,
  submitEntryLevelActivity,
  getEntryLevelLeaderboard,
} from '../api';

const ENTRY_SESSION_KEY = 'career-ai-entry-level-session';

const PERSONAS = [
  {
    name: 'Priya - CS Graduate',
    pain: 'Fears AI coding assistants will remove beginner developer opportunities.',
    goal: 'Land a developer role and build skills that AI cannot easily replace.',
  },
  {
    name: 'Marcus - IT Support',
    pain: 'Repetitive ticket work feels replaceable by chatbots and automation.',
    goal: 'Pivot into cloud/security with practical, project-backed skills.',
  },
  {
    name: 'Jasmine - Career Changer',
    pain: 'Competes with younger grads and worries basic analytics work is automated.',
    goal: 'Build portfolio proof and mentor-backed confidence for AI-augmented roles.',
  },
  {
    name: 'Carlos - Junior BA',
    pain: 'Manual reporting is shrinking as AI tools automate routine analysis.',
    goal: 'Move into strategy-focused decision support and stakeholder leadership.',
  },
];

const PHASES = [
  {
    title: 'Phase 1 - Discovery Assessment',
    desc: 'Role-risk scoring, skill inventory, psychometrics, and motivation mapping tuned for 0-2 years experience.',
  },
  {
    title: 'Phase 2 - Personalized Roadmap',
    desc: 'AI-powered 3, 6, and 12 month plan with skill priorities, projects, and role pivot targets.',
  },
  {
    title: 'Phase 3 - Guided Execution',
    desc: 'Weekly learning schedule with measurable goals, milestones, and performance checkpoints.',
  },
  {
    title: 'Phase 4 - Community & Mentorship',
    desc: 'Mentor matching, peer cohorts, and success-story insights to maintain momentum.',
  },
  {
    title: 'Phase 5 - Continuous Adaptation',
    desc: 'Roadmap and recommendations adjust with user progress and changing market demand.',
  },
];

const ROADMAP_WINDOWS = {
  '3-month': {
    label: '3 Months - Stabilize',
    focus: 'Reduce immediate replacement risk by improving AI-tool fluency + human review quality.',
    goals: [
      'Complete baseline AI literacy + domain workflow toolkit',
      'Ship one portfolio artifact demonstrating AI-augmented output',
      'Build repeatable weekly learning loop with evidence logging',
    ],
  },
  '6-month': {
    label: '6 Months - Differentiate',
    focus: 'Develop high-value judgment, systems thinking, and cross-functional collaboration skills.',
    goals: [
      'Deliver 2-3 scoped projects with measurable business impact',
      'Demonstrate human-in-the-loop QA and decision frameworks',
      'Earn role-relevant credential or mentorship endorsement',
    ],
  },
  '12-month': {
    label: '12 Months - Advance',
    focus: 'Transition from task executor to AI-augmented contributor in higher-value roles.',
    goals: [
      'Lead an end-to-end initiative or workflow improvement',
      'Present outcomes to stakeholders with strategic recommendations',
      'Qualify for next-level opportunities in resilient role tracks',
    ],
  },
};

const WEEKLY_SCHEDULE = [
  { day: 'Mon', activity: 'Skill Sprint (90m)', outcome: 'Core concept practice + note consolidation' },
  { day: 'Tue', activity: 'Applied Lab (120m)', outcome: 'Hands-on workflow with AI + human QA checkpoints' },
  { day: 'Wed', activity: 'Mentor/Peer Touchpoint (60m)', outcome: 'Feedback, blockers, and scope calibration' },
  { day: 'Thu', activity: 'Portfolio Build (120m)', outcome: 'Project milestone and evidence capture' },
  { day: 'Fri', activity: 'Reflection + Plan (45m)', outcome: 'Progress score, next-week goals, adaptation plan' },
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const average = (rows = []) => rows.length ? rows.reduce((sum, row) => sum + Number(row || 0), 0) / rows.length : 0;
const textToList = (value) => String(value || '').split(',').map((row) => row.trim()).filter(Boolean);
const sectionLabel = (value) => value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export default function EntryLevelResiliencePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activitySaving, setActivitySaving] = useState(false);
  const [error, setError] = useState('');

  const [content, setContent] = useState(null);
  const [sessionId, setSessionId] = useState(localStorage.getItem(ENTRY_SESSION_KEY) || '');
  const [profile, setProfile] = useState(null);
  const [progress, setProgress] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);

  const [selectedRoleId, setSelectedRoleId] = useState('junior-developer');
  const [currentRole, setCurrentRole] = useState('Junior Developer / Software Engineer');
  const [yearsExperience, setYearsExperience] = useState(1);
  const [educationLevel, setEducationLevel] = useState('undergraduate');
  const [targetRole, setTargetRole] = useState('');
  const [roadmapWindow, setRoadmapWindow] = useState('3-month');

  const [aiAttitude, setAiAttitude] = useState(2);
  const [learningAgility, setLearningAgility] = useState(3);
  const [problemSolvingStyle, setProblemSolvingStyle] = useState('analytical');
  const [collaborationPreference, setCollaborationPreference] = useState('team-oriented');
  const [weeklyHours, setWeeklyHours] = useState(6);
  const [windowKey, setWindowKey] = useState('3-month');
  const [interestsText, setInterestsText] = useState('AI workflows, product impact, problem solving');
  const [valuesText, setValuesText] = useState('critical thinking, ethics, collaboration');
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(false);

  const [questionAnswers, setQuestionAnswers] = useState({});
  const [skillRatings, setSkillRatings] = useState({});

  const roleTracks = useMemo(() => {
    if (!content?.roleTracks) return [];
    return Object.entries(content.roleTracks).map(([id, value]) => ({ id, ...value }));
  }, [content]);

  const selectedRole = roleTracks.find((role) => role.id === selectedRoleId) || roleTracks[0];
  const questions = useMemo(() => content?.assessment?.questions || [], [content]);
  const skillDatabase = useMemo(() => content?.skillDatabase || [], [content]);
  const projectBriefs = content?.projectBriefs || [];
  const templates = content?.roadmapTemplates || {};

  const questionsBySection = useMemo(() => {
    const map = {};
    questions.forEach((q) => {
      if (!map[q.section]) map[q.section] = [];
      map[q.section].push(q);
    });
    return map;
  }, [questions]);

  const hydrateFromEntry = useCallback((entryLevel) => {
    if (!entryLevel) return;

    const demographics = entryLevel.demographics || {};
    const psychometrics = entryLevel.psychometrics || {};

    setSelectedRoleId(demographics.roleTrack || 'junior-developer');
    setCurrentRole(demographics.currentRole || 'Entry-Level Professional');
    setYearsExperience(Number(demographics.yearsExperience || 0));
    setEducationLevel(demographics.educationLevel || 'undergraduate');
    setTargetRole(demographics.targetRole || '');

    setAiAttitude(Number(psychometrics.aiAttitude || 3));
    setLearningAgility(Number(psychometrics.learningAgility || 3));
    setProblemSolvingStyle(psychometrics.problemSolvingStyle || 'analytical');
    setCollaborationPreference(psychometrics.collaborationPreference || 'team-oriented');

    setWeeklyHours(Number(entryLevel.weeklyHours || 6));
    setRoadmapWindow(entryLevel.roadmapWindow || '3-month');
    setWindowKey(entryLevel.roadmapWindow || '3-month');
    setInterestsText((entryLevel.interests || []).join(', '));
    setValuesText((entryLevel.values || []).join(', '));
    setLeaderboardOptIn(Boolean(entryLevel?.progress?.leaderboardOptIn));

    if (Array.isArray(entryLevel.questionAnswers) && entryLevel.questionAnswers.length) {
      const answerMap = {};
      entryLevel.questionAnswers.forEach((row) => {
        answerMap[row.questionId] = Number(row.score || 3);
      });
      setQuestionAnswers(answerMap);
    }

    if (Array.isArray(entryLevel.skillRatings) && entryLevel.skillRatings.length) {
      const ratingMap = {};
      entryLevel.skillRatings.forEach((row) => {
        ratingMap[row.skill] = Number(row.rating || 3);
      });
      setSkillRatings(ratingMap);
    }
  }, []);

  const fetchLeaderboard = async (roleTrackFilter = '') => {
    try {
      const res = await getEntryLevelLeaderboard({ roleTrack: roleTrackFilter, limit: 10 });
      setLeaderboard(res.data?.leaderboard || []);
    } catch {
      setLeaderboard([]);
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const contentRes = await getEntryLevelContent();
        const fetchedContent = contentRes.data;
        setContent(fetchedContent);

        const defaultRole = Object.keys(fetchedContent?.roleTracks || {})[0] || 'junior-developer';
        const defaultRoleLabel = fetchedContent?.roleTracks?.[defaultRole]?.label || 'Entry-Level Professional';

        setSelectedRoleId((prev) => prev || defaultRole);
        setCurrentRole((prev) => prev || defaultRoleLabel);

        const defaultAnswers = {};
        (fetchedContent?.assessment?.questions || []).forEach((q) => {
          defaultAnswers[q.id] = 3;
        });
        setQuestionAnswers((prev) => (Object.keys(prev).length ? prev : defaultAnswers));

        const defaultRatings = {};
        (fetchedContent?.skillDatabase || []).forEach((skill) => {
          defaultRatings[skill.skill] = 3;
        });
        setSkillRatings((prev) => (Object.keys(prev).length ? prev : defaultRatings));

        if (sessionId) {
          const [profileRes, progressRes] = await Promise.all([
            getEntryLevelProfile(sessionId),
            getEntryLevelProgress(sessionId),
          ]);

          setProfile(profileRes.data?.entryLevel || null);
          setProgress(progressRes.data?.progress || null);
          hydrateFromEntry(profileRes.data?.entryLevel || null);
        }

        await fetchLeaderboard('');
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load entry-level resilience content');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [sessionId, hydrateFromEntry]);

  const assessmentInputAnswers = useMemo(
    () => Object.entries(questionAnswers).map(([questionId, score]) => ({ questionId, score: Number(score || 3) })),
    [questionAnswers]
  );

  const assessmentSkillRatings = useMemo(
    () => skillDatabase.map((skill) => ({ skill: skill.skill, category: skill.category, rating: Number(skillRatings[skill.skill] || 3) })),
    [skillDatabase, skillRatings]
  );

  const localAssessment = useMemo(() => {
    if (!selectedRole) return { vulnerabilityScore: 60, readinessScore: 45, band: 'moderate-risk', saferPivots: [] };
    const answerAvg = average(Object.values(questionAnswers).map((v) => Number(v || 0)));
    const technical = assessmentSkillRatings.filter((row) => row.category === 'technical').map((row) => row.rating);
    const soft = assessmentSkillRatings.filter((row) => row.category === 'soft').map((row) => row.rating);

    const skillScore = Math.round((((average(technical) * 0.6) + (average(soft) * 0.4)) / 5) * 100);
    const attitudeScore = Math.round(((aiAttitude - 1) / 4) * 100);
    const agilityScore = Math.round(((learningAgility - 1) / 4) * 100);
    const answerScore = Math.round((answerAvg / 5) * 100);
    const cadenceBoost = weeklyHours >= 8 ? 8 : weeklyHours >= 5 ? 4 : 0;

    const vulnerabilityScore = clamp(
      Math.round(selectedRole.baseRisk * 0.45 + (100 - skillScore) * 0.25 + (100 - attitudeScore) * 0.15 + (100 - agilityScore) * 0.15 - cadenceBoost),
      20,
      95
    );
    const readinessScore = clamp(Math.round((100 - vulnerabilityScore) * 0.55 + answerScore * 0.2 + skillScore * 0.25), 8, 96);

    return {
      vulnerabilityScore,
      readinessScore,
      band: vulnerabilityScore >= 75 ? 'high-risk' : vulnerabilityScore >= 55 ? 'moderate-risk' : 'lower-risk',
      saferPivots: selectedRole.pivots || [],
    };
  }, [selectedRole, questionAnswers, assessmentSkillRatings, aiAttitude, learningAgility, weeklyHours]);

  const activeAssessment = profile?.assessmentSummary || localAssessment;

  const activeWindow = ROADMAP_WINDOWS[windowKey];

  const activeTemplate = templates[selectedRoleId]?.windows || templates.default?.windows || {};
  const skillTree = profile?.skillTree || assessmentSkillRatings.map((row) => ({
    skill: row.skill,
    category: row.category,
    status: row.rating >= 4 ? 'acquired' : row.rating >= 3 ? 'in-progress' : 'next',
    rating: row.rating,
  }));

  const handleSaveAssessment = async () => {
    setSaving(true);
    setError('');
    try {
      const payload = {
        sessionId: sessionId || undefined,
        roleTrack: selectedRoleId,
        currentRole,
        yearsExperience: Number(yearsExperience),
        educationLevel,
        targetRole,
        weeklyHours: Number(weeklyHours),
        aiAttitude: Number(aiAttitude),
        learningAgility: Number(learningAgility),
        problemSolvingStyle,
        collaborationPreference,
        interests: textToList(interestsText),
        values: textToList(valuesText),
        roadmapWindow,
        leaderboardOptIn,
        questionAnswers: assessmentInputAnswers,
        skillRatings: assessmentSkillRatings,
      };

      const intakeRes = await submitEntryLevelIntake(payload);
      const sid = intakeRes.data?.sessionId;
      if (sid) {
        localStorage.setItem(ENTRY_SESSION_KEY, sid);
        setSessionId(sid);
      }

      setProfile(intakeRes.data?.entryLevel || null);
      setProgress(intakeRes.data?.progress || null);

      const progressRes = await getEntryLevelProgress(sid || sessionId);
      setProgress(progressRes.data?.progress || intakeRes.data?.progress || null);

      if (leaderboardOptIn) {
        await fetchLeaderboard('');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save entry-level assessment');
    } finally {
      setSaving(false);
    }
  };

  const handleLogActivity = async (activityType, projectId = '') => {
    if (!sessionId) {
      setError('Save your assessment first to start progress tracking.');
      return;
    }

    setActivitySaving(true);
    setError('');
    try {
      const res = await submitEntryLevelActivity({
        sessionId,
        activityType,
        projectId: projectId || undefined,
        leaderboardOptIn,
      });
      setProgress(res.data?.progress || null);
      if (leaderboardOptIn) {
        await fetchLeaderboard('');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to log activity');
    } finally {
      setActivitySaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 text-emerald-600 animate-spin mx-auto mb-4" />
        <p className="text-slate-600">Loading entry-level resilience program...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-6 md:p-8">
        <div className="absolute -top-20 -right-10 h-40 w-40 rounded-full bg-emerald-200/40 blur-2xl" />
        <div className="absolute -bottom-24 -left-10 h-48 w-48 rounded-full bg-cyan-200/35 blur-2xl" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-medium text-emerald-700 mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            Entry-Level White-Collar AI Resilience Program
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900">From AI-Replaceable to AI-Augmented</h1>
          <p className="text-slate-700 mt-2 max-w-3xl">
            A dedicated window for 0-2 year professionals that combines multi-dimensional assessment, personalized skill-building roadmap,
            structured weekly schedules, and mentorship to help early-career workers grow into higher-value roles.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/career-path" className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors">
              Start Assessment <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
              Track Progress
            </Link>
          </div>
        </div>
      </section>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm p-3">{error}</div>}

      <section className="grid md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">AI Vulnerability</div>
          <div className="text-2xl font-bold text-slate-900">{activeAssessment.vulnerabilityScore}</div>
          <div className="text-xs text-slate-600 mt-1 capitalize">{activeAssessment.band?.replace('-', ' ') || activeAssessment.riskBand?.replace('-', ' ')}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">Adaptation Readiness</div>
          <div className="text-2xl font-bold text-slate-900">{activeAssessment.readinessScore}</div>
          <div className="text-xs text-slate-600 mt-1">Session-backed and trackable</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">XP / Level</div>
          <div className="text-2xl font-bold text-slate-900">{progress?.xp || 0} / L{progress?.level || 1}</div>
          <div className="text-xs text-slate-600 mt-1">Gamified execution momentum</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs text-slate-500">Streak</div>
          <div className="text-2xl font-bold text-slate-900">{progress?.streakDays || 0} days</div>
          <div className="text-xs text-slate-600 mt-1">Best: {progress?.bestStreakDays || 0}</div>
        </div>
      </section>

      <section className="grid md:grid-cols-4 gap-4">
        {[
          { title: 'Assessment', icon: Brain, text: 'Role risk + skill inventory + psychometric readiness' },
          { title: 'Roadmap', icon: Target, text: '3/6/12 month personalized transition path' },
          { title: 'Schedule', icon: CalendarClock, text: 'Weekly execution plan with measurable milestones' },
          { title: 'Mentorship', icon: Users, text: 'Peer cohort + expert guidance for accountability' },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <item.icon className="h-5 w-5 text-emerald-600 mb-2" />
            <div className="font-semibold text-slate-900">{item.title}</div>
            <div className="text-xs text-slate-600 mt-1">{item.text}</div>
          </div>
        ))}
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-5">
          <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-rose-600" /> Problem Statement</h2>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>Entry-level tasks in coding, reporting, support, and documentation are increasingly automated.</li>
            <li>Career starters face a catch-22: fewer beginner tasks means fewer opportunities to gain experience.</li>
            <li>Fear and uncertainty reduce confidence and delay proactive upskilling decisions.</li>
            <li>Most current training is either too generic or too advanced for the 0-2 year cohort.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2"><Briefcase className="h-5 w-5 text-cyan-600" /> Target Audience</h2>
          <div className="space-y-3 text-sm text-slate-700">
            <p><span className="font-semibold text-slate-900">Primary:</span> Recent graduates, 0-2 year professionals, and career changers entering entry-level tech/business roles.</p>
            <p><span className="font-semibold text-slate-900">Secondary:</span> University career centers, educators, HR/L&D teams building AI-era onboarding programs.</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">User Personas</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {PERSONAS.map((persona) => (
            <div key={persona.name} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="font-semibold text-slate-900">{persona.name}</div>
              <div className="text-xs text-rose-700 mt-2"><span className="font-semibold">Pain:</span> {persona.pain}</div>
              <div className="text-xs text-emerald-700 mt-1"><span className="font-semibold">Goal:</span> {persona.goal}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">AI Vulnerability Assessment Window (Entry-Level)</h2>
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="space-y-3">
            <label className="text-sm block">
              <span className="text-slate-700">Current Role Track</span>
              <select value={selectedRoleId} onChange={(event) => {
                const next = event.target.value;
                setSelectedRoleId(next);
                setCurrentRole(content?.roleTracks?.[next]?.label || currentRole);
              }} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2">
                {roleTracks.map((role) => <option key={role.id} value={role.id}>{role.label}</option>)}
              </select>
            </label>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="text-sm block">
                <span className="text-slate-700">Current Role Title</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={currentRole} onChange={(event) => setCurrentRole(event.target.value)} />
              </label>
              <label className="text-sm block">
                <span className="text-slate-700">Target Role</span>
                <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={targetRole} onChange={(event) => setTargetRole(event.target.value)} placeholder="e.g. AI Integration Specialist" />
              </label>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <label className="text-sm block">
                <span className="text-slate-700">Years (0-2 typical)</span>
                <input type="number" min="0" max="10" value={yearsExperience} onChange={(event) => setYearsExperience(Number(event.target.value))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" />
              </label>
              <label className="text-sm block">
                <span className="text-slate-700">Education</span>
                <select value={educationLevel} onChange={(event) => setEducationLevel(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2">
                  <option value="undergraduate">Undergraduate</option>
                  <option value="postgraduate">Postgraduate</option>
                  <option value="bootcamp">Bootcamp</option>
                  <option value="career-switch">Career Switcher</option>
                </select>
              </label>
              <label className="text-sm block">
                <span className="text-slate-700">Roadmap Window</span>
                <select value={roadmapWindow} onChange={(event) => {
                  setRoadmapWindow(event.target.value);
                  setWindowKey(event.target.value);
                }} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2">
                  <option value="3-month">3 Months</option>
                  <option value="6-month">6 Months</option>
                  <option value="12-month">12 Months</option>
                </select>
              </label>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <label className="text-sm block">
                <span className="text-slate-700">AI Attitude (1-5)</span>
                <input type="number" min="1" max="5" value={aiAttitude} onChange={(event) => setAiAttitude(Number(event.target.value))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" />
              </label>
              <label className="text-sm block">
                <span className="text-slate-700">Learning Agility (1-5)</span>
                <input type="number" min="1" max="5" value={learningAgility} onChange={(event) => setLearningAgility(Number(event.target.value))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" />
              </label>
              <label className="text-sm block">
                <span className="text-slate-700">Weekly Hours</span>
                <input type="number" min="2" max="20" value={weeklyHours} onChange={(event) => setWeeklyHours(Number(event.target.value))} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="text-sm block">
                <span className="text-slate-700">Problem-solving style</span>
                <select value={problemSolvingStyle} onChange={(event) => setProblemSolvingStyle(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2">
                  <option value="analytical">Analytical</option>
                  <option value="intuitive">Intuitive</option>
                  <option value="balanced">Balanced</option>
                </select>
              </label>
              <label className="text-sm block">
                <span className="text-slate-700">Collaboration preference</span>
                <select value={collaborationPreference} onChange={(event) => setCollaborationPreference(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2">
                  <option value="independent">Independent</option>
                  <option value="team-oriented">Team-oriented</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </label>
            </div>

            <label className="text-sm block">
              <span className="text-slate-700">Career interests (comma-separated)</span>
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={interestsText} onChange={(event) => setInterestsText(event.target.value)} />
            </label>
            <label className="text-sm block">
              <span className="text-slate-700">Career values (comma-separated)</span>
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2" value={valuesText} onChange={(event) => setValuesText(event.target.value)} />
            </label>

            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={leaderboardOptIn} onChange={(event) => setLeaderboardOptIn(event.target.checked)} />
              Opt-in to peer leaderboard (optional)
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button onClick={handleSaveAssessment} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Save Assessment Profile
              </button>
              <button onClick={() => handleLogActivity('daily-login')} disabled={activitySaving || !sessionId} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                <Flame className="h-4 w-4 text-orange-500" /> Daily Check-in
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
            <div className="text-xs uppercase tracking-wide text-emerald-700 font-semibold">Assessment Output</div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-white border border-emerald-100 p-3">
                <div className="text-xs text-slate-500">AI Vulnerability</div>
                <div className="text-2xl font-bold text-slate-900">{activeAssessment.vulnerabilityScore}</div>
              </div>
              <div className="rounded-lg bg-white border border-emerald-100 p-3">
                <div className="text-xs text-slate-500">Adaptation Readiness</div>
                <div className="text-2xl font-bold text-slate-900">{activeAssessment.readinessScore}</div>
              </div>
            </div>
            <div className="mt-3 text-sm text-slate-700">Risk Band: <span className="font-semibold capitalize">{(activeAssessment.riskBand || activeAssessment.band || '').replace('-', ' ')}</span></div>
            <div className="mt-3 text-sm text-slate-700">
              <span className="font-semibold text-slate-900">Top safer pivots:</span>
              <ul className="mt-1 list-disc pl-5 text-xs">
                {(activeAssessment.saferPivots || []).map((pivot) => <li key={pivot}>{pivot}</li>)}
              </ul>
            </div>
            {!!activeAssessment.skillGapPriorities?.length && (
              <div className="mt-3 text-xs text-slate-700">
                <span className="font-semibold text-slate-900">Priority skill gaps:</span> {activeAssessment.skillGapPriorities.join(', ')}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900 mb-2">Assessment Content Library</h2>
        <p className="text-sm text-slate-600 mb-4">
          {content?.assessment?.totalQuestions || 0} questions across demographics, skill self-rating, psychometric scales, and career interests/values.
        </p>
        <div className="space-y-4 max-h-[520px] overflow-auto pr-1">
          {Object.entries(questionsBySection).map(([section, sectionQuestions]) => (
            <div key={section} className="rounded-xl border border-slate-100 p-3 bg-slate-50">
              <div className="text-sm font-semibold text-slate-900 mb-2">{sectionLabel(section)} ({sectionQuestions.length})</div>
              <div className="space-y-2">
                {sectionQuestions.map((question) => (
                  <div key={question.id} className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <div className="text-xs text-slate-700 mb-2">{question.prompt}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {[1, 2, 3, 4, 5].map((score) => (
                        <button
                          key={score}
                          onClick={() => setQuestionAnswers((prev) => ({ ...prev, [question.id]: score }))}
                          className={`px-2 py-1 rounded-md text-xs border ${Number(questionAnswers[question.id] || 3) === score ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'}`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2"><BookOpen className="h-5 w-5 text-cyan-600" /> Skill & Resource Database</h2>
        <div className="grid lg:grid-cols-2 gap-4">
          {skillDatabase.map((skill) => (
            <div key={skill.skill} className="rounded-xl border border-slate-100 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900 text-sm">{skill.skill}</div>
                  <div className="text-xs text-slate-500">{skill.category} · {skill.difficulty} · {skill.estimatedHours}h</div>
                </div>
                <span className="text-xs rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 px-2 py-0.5">Resilience {skill.aiResilienceRating}</span>
              </div>
              <label className="text-xs text-slate-600 block mt-2">Self-rating (0-5)
                <input
                  type="number"
                  min="0"
                  max="5"
                  value={skillRatings[skill.skill] ?? 3}
                  onChange={(event) => setSkillRatings((prev) => ({ ...prev, [skill.skill]: Number(event.target.value) }))}
                  className="mt-1 w-24 rounded-md border border-slate-200 px-2 py-1"
                />
              </label>
              <div className="mt-2 space-y-1.5">
                {skill.resources.map((resource) => (
                  <div key={`${skill.skill}-${resource.title}`} className="text-xs text-slate-600 rounded-md bg-slate-50 border border-slate-100 p-2">
                    <span className="font-medium text-slate-800">{resource.title}</span> · {resource.provider} · {resource.cost} · {resource.estimatedHours}h
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2"><Trophy className="h-5 w-5 text-amber-500" /> Progress Tracking & Gamification</h2>

        <div className="grid md:grid-cols-4 gap-3 mb-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div className="text-xs text-slate-500">Experience Points</div>
            <div className="text-xl font-bold text-slate-900">{progress?.xp || 0}</div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div className="text-xs text-slate-500">Level</div>
            <div className="text-xl font-bold text-slate-900">{progress?.level || 1}</div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div className="text-xs text-slate-500">Current Streak</div>
            <div className="text-xl font-bold text-slate-900">{progress?.streakDays || 0}</div>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div className="text-xs text-slate-500">Skill Tree Completion</div>
            <div className="text-xl font-bold text-slate-900">{progress?.skillTreeCompletionPct || 0}%</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-100 p-3">
            <div className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2"><Network className="h-4 w-4 text-cyan-600" /> Skill Tree Visualization</div>
            <div className="grid grid-cols-2 gap-2">
              {skillTree.map((node) => (
                <div key={node.skill} className={`rounded-lg border px-2 py-2 text-xs ${node.status === 'acquired' ? 'border-emerald-300 bg-emerald-50' : node.status === 'in-progress' ? 'border-amber-300 bg-amber-50' : 'border-slate-200 bg-white'}`}>
                  <div className="font-medium text-slate-800">{node.skill}</div>
                  <div className="text-slate-600 capitalize">{node.status}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 p-3">
            <div className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2"><Medal className="h-4 w-4 text-amber-600" /> Badges & Certificates</div>
            <div className="flex flex-wrap gap-2 mb-3">
              {(progress?.badges || []).length ? (progress.badges || []).map((badge) => (
                <span key={badge.key || badge.label} className="text-xs rounded-full border border-amber-200 bg-amber-50 text-amber-700 px-2 py-1">{badge.label}</span>
              )) : <span className="text-xs text-slate-500">Complete activities to unlock badges.</span>}
            </div>
            <div className="space-y-1.5">
              {(progress?.certificates || []).length ? (progress.certificates || []).map((cert) => (
                <div key={cert} className="text-xs rounded-md bg-slate-50 border border-slate-100 p-2 text-slate-700">{cert}</div>
              )) : <div className="text-xs text-slate-500">Certificates unlock with higher readiness.</div>}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-100 p-3">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div className="text-sm font-semibold text-slate-900">Leaderboard (opt-in)</div>
            <button onClick={() => fetchLeaderboard('')} className="text-xs text-cyan-700 hover:underline">Refresh</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-slate-500">
                <tr>
                  <th className="text-left py-1.5">Rank</th>
                  <th className="text-left py-1.5">Role</th>
                  <th className="text-left py-1.5">XP</th>
                  <th className="text-left py-1.5">Level</th>
                  <th className="text-left py-1.5">Streak</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.slice(0, 10).map((row) => (
                  <tr key={row.sessionId} className="border-t border-slate-100">
                    <td className="py-1.5">#{row.rank}</td>
                    <td className="py-1.5">{row.currentRole}</td>
                    <td className="py-1.5">{row.xp}</td>
                    <td className="py-1.5">{row.level}</td>
                    <td className="py-1.5">{row.streakDays}</td>
                  </tr>
                ))}
                {!leaderboard.length && (
                  <tr>
                    <td colSpan={5} className="py-2 text-slate-500">No opt-in leaderboard data yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => handleLogActivity('weekly-checkin')} disabled={activitySaving || !sessionId} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">Weekly Check-in +XP</button>
          <button onClick={() => handleLogActivity('mentor-session')} disabled={activitySaving || !sessionId} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60">Mentor Session +XP</button>
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">Project Briefs (20+)</h2>
          <div className="text-xs text-slate-500 mb-3">Total briefs: {projectBriefs.length}</div>
          <div className="max-h-80 overflow-auto space-y-2 pr-1">
            {projectBriefs.map((project) => (
              <div key={project.id} className="rounded-lg border border-slate-100 p-2.5 bg-slate-50">
                <div className="text-sm font-medium text-slate-800">{project.title}</div>
                <div className="text-xs text-slate-600">{project.difficulty} · {project.estimatedHours}h</div>
                <button onClick={() => handleLogActivity('project-milestone', project.id)} disabled={activitySaving || !sessionId} className="mt-1.5 text-xs text-emerald-700 hover:underline disabled:opacity-60">Log milestone</button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">Role Roadmap Templates</h2>
          <div className="space-y-3">
            {Object.entries(activeTemplate).map(([window, steps]) => (
              <div key={window} className="rounded-lg border border-slate-100 p-3">
                <div className="text-sm font-semibold text-slate-900">{window.replace('-', ' ')}</div>
                <ul className="mt-1.5 text-xs text-slate-600 list-disc pl-4 space-y-1">
                  {(steps || []).map((step) => <li key={step}>{step}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Solution Overview - 5 Phases</h2>
        <div className="grid md:grid-cols-5 gap-3">
          {PHASES.map((phase) => (
            <div key={phase.title} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <div className="text-sm font-semibold text-slate-900">{phase.title}</div>
              <div className="text-xs text-slate-600 mt-1">{phase.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Personalized Roadmap Windows</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {Object.entries(ROADMAP_WINDOWS).map(([key, value]) => (
            <button
              key={key}
              onClick={() => setWindowKey(key)}
              className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${windowKey === key ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}
            >
              {value.label}
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
          <div className="text-sm font-semibold text-slate-900">{activeWindow.focus}</div>
          <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
            {activeWindow.goals.map((goal) => (
              <li key={goal} className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5" /> {goal}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Structured Weekly Learning Schedule</h2>
          <div className="space-y-2">
            {WEEKLY_SCHEDULE.map((slot) => (
              <div key={slot.day} className="rounded-lg border border-slate-100 p-3 flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900">{slot.day} - {slot.activity}</div>
                  <div className="text-xs text-slate-600 mt-1">{slot.outcome}</div>
                </div>
                <TrendingUp className="h-4 w-4 text-cyan-600 mt-1" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Mentorship & Community Layer</h2>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>Mentor matching by role target, transition stage, and project focus.</li>
            <li>Biweekly review sessions with structured rubric feedback.</li>
            <li>Peer cohort accountability circles for consistent execution.</li>
            <li>Success-story library from professionals who transitioned to AI-augmented roles.</li>
            <li>Adaptive recommendations based on progress and market trend shifts.</li>
          </ul>
          <div className="mt-5 rounded-xl border border-cyan-100 bg-cyan-50 p-4 text-sm text-slate-700">
            <div className="font-semibold text-slate-900 mb-1">Program objective</div>
            Equip entry-level workers with critical thinking, creativity, collaboration, and system-level execution so they can thrive alongside AI and move into higher-value positions.
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white">
        <h2 className="text-xl font-semibold mb-2">Ready to operationalize this pathway?</h2>
        <p className="text-slate-200 text-sm mb-4">Use Career Path Planner to run your intake + quiz + weekly pulse, then track progression in Dashboard.</p>
        <div className="flex flex-wrap gap-3">
          <Link to="/career-path" className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-400 transition-colors">
            Launch Career Path Planner <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/dashboard" className="inline-flex items-center gap-2 rounded-lg border border-slate-500 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-700 transition-colors">
            Open Dashboard
          </Link>
        </div>
      </section>
    </div>
  );
}
