import React, { useEffect, useMemo, useState } from 'react';
import {
  getCareerPathForms,
  submitCareerPathIntake,
  getCareerPathQuiz,
  submitCareerPathQuiz,
  submitCareerPathWeeklyPulse,
  getCareerPathProgress,
} from '../api';
import { useAuth } from '../context/AuthContext';
import {
  Loader2,
  TrendingUp,
  ShieldAlert,
  CheckCircle2,
  CalendarDays,
  Target,
  Users,
  Sparkles,
  Activity,
  BarChart3,
  Gauge,
} from 'lucide-react';

const SESSION_KEY = 'career-ai-career-path-session';

const PERSONA_LABELS = {
  'data-engineer': 'Data Engineer',
  'software-engineer': 'Software Engineer',
  'data-analyst': 'Data Analyst',
  other: 'Other Technical Role',
};

const average = (values = []) => {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + Number(value || 0), 0) / values.length;
};

const asPrompt = (question) => (typeof question === 'string' ? question : question?.prompt || '');
const asHint = (question) => (typeof question === 'string' ? '' : question?.evidenceHint || '');
const asDimension = (question) => (typeof question === 'string' ? '' : question?.dimension || '');

function StageCard({ stage, title, weeks }) {
  return (
    <div className="rounded-2xl border border-sky-100 bg-gradient-to-br from-white to-sky-50 p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-slate-900">Stage {stage}: {title}</h4>
        <span className="text-xs text-slate-500">Weeks {weeks[0]?.week}-{weeks[weeks.length - 1]?.week}</span>
      </div>
      <div className="space-y-2.5 max-h-60 overflow-auto pr-1">
        {weeks.map((row) => (
          <div key={row.week} className="text-sm rounded-xl border border-sky-100 bg-white/80 p-2.5">
            <div className="font-medium text-slate-800">Week {row.week}: {row.action}</div>
            <div className="text-xs text-slate-600 mt-1">Deliverable: {row.deliverable}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CareerPathPlannerPage() {
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState('intake');
  const [formsMeta, setFormsMeta] = useState(null);
  const [quizMeta, setQuizMeta] = useState(null);
  const [result, setResult] = useState(null);
  const [progressReport, setProgressReport] = useState(null);
  const [sessionId, setSessionId] = useState(localStorage.getItem(SESSION_KEY) || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formState, setFormState] = useState({
    persona: 'data-engineer',
    currentRole: '',
    experienceYears: 3,
    weeklyHours: 6,
    goal: 'stay-and-evolve',
    fearLevel: 3,
    confidenceLevel: 3,
    expectations: '',
    onboardingStatus: isAuthenticated ? 'member' : 'guest-week',
    tasks: [
      { taskName: 'Build pipelines', frequency: 'daily', criticality: 'high', automationRisk: 65, painLevel: 45, timeSharePct: 35 },
      { taskName: 'Monitor data quality', frequency: 'weekly', criticality: 'high', automationRisk: 50, painLevel: 55, timeSharePct: 25 },
      { taskName: 'Work with stakeholders', frequency: 'weekly', criticality: 'medium', automationRisk: 30, painLevel: 35, timeSharePct: 20 },
    ],
  });

  const [coreAnswers, setCoreAnswers] = useState([]);
  const [moduleAnswers, setModuleAnswers] = useState([]);
  const [pulseState, setPulseState] = useState({
    weekNumber: 1,
    fearLevel: 3,
    confidenceLevel: 3,
    weekCompletionPct: 65,
    selfRatedReadiness: 55,
    projectsShipped: 0,
    skillsPracticed: '',
    evidenceLinks: '',
    blockers: '',
    wins: '',
    requestedGuidance: '',
  });

  useEffect(() => {
    setLoading(true);
    getCareerPathForms()
      .then((res) => setFormsMeta(res.data))
      .catch(() => setFormsMeta({ personas: ['data-engineer', 'software-engineer', 'data-analyst', 'other'], goals: ['stay-and-evolve', 'pivot-role', 'leadership', 'freelance'], topPersonas: [] }))
      .finally(() => setLoading(false));
  }, []);

  const updateTask = (index, key, value) => {
    const next = [...formState.tasks];
    next[index] = { ...next[index], [key]: value };
    setFormState((prev) => ({ ...prev, tasks: next }));
  };

  const stageGroups = useMemo(() => {
    if (!result?.roadmapWeeks?.length) return [];
    const groups = {};
    result.roadmapWeeks.forEach((row) => {
      if (!groups[row.stage]) groups[row.stage] = [];
      groups[row.stage].push(row);
    });
    return Object.entries(groups).map(([stage, weeks]) => ({ stage: Number(stage), weeks }));
  }, [result]);

  const allQuestionCount = (quizMeta?.coreQuestions?.length || 0) + (quizMeta?.moduleQuestions?.length || 0);
  const answeredCount = [...coreAnswers, ...moduleAnswers].filter((v) => v !== undefined && v !== null).length;

  const liveReadinessEstimate = useMemo(() => {
    const corePct = Math.round((Math.max(0, Math.min(4, average(coreAnswers))) / 4) * 100);
    const modulePct = Math.round((Math.max(0, Math.min(4, average(moduleAnswers))) / 4) * 100);
    return Math.round(corePct * 0.45 + modulePct * 0.55);
  }, [coreAnswers, moduleAnswers]);

  const loadProgress = async (sid) => {
    if (!sid) return;
    try {
      const res = await getCareerPathProgress(sid);
      setProgressReport(res.data?.progress || null);
    } catch {
      setProgressReport(null);
    }
  };

  const handleStartAssessment = async () => {
    setSaving(true);
    setError('');
    try {
      const response = await submitCareerPathIntake({ ...formState, sessionId: sessionId || undefined });
      const sid = response.data.sessionId;
      localStorage.setItem(SESSION_KEY, sid);
      setSessionId(sid);

      const quizResponse = await getCareerPathQuiz(formState.persona);
      const quiz = quizResponse.data;
      setQuizMeta(quiz);
      setCoreAnswers(Array(quiz.coreQuestions.length).fill(2));
      setModuleAnswers(Array(quiz.moduleQuestions.length).fill(2));
      setStep('quiz');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to start assessment');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!sessionId) return;
    setSaving(true);
    setError('');
    try {
      const response = await submitCareerPathQuiz({ sessionId, coreAnswers, moduleAnswers });
      setResult(response.data);
      await loadProgress(sessionId);
      setStep('result');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit qualification quiz');
    } finally {
      setSaving(false);
    }
  };

  const handlePulseSubmit = async () => {
    if (!sessionId) return;
    setSaving(true);
    setError('');
    try {
      await submitCareerPathWeeklyPulse({
        sessionId,
        weekNumber: Number(pulseState.weekNumber),
        fearLevel: Number(pulseState.fearLevel),
        confidenceLevel: Number(pulseState.confidenceLevel),
        weekCompletionPct: Number(pulseState.weekCompletionPct),
        selfRatedReadiness: Number(pulseState.selfRatedReadiness),
        projectsShipped: Number(pulseState.projectsShipped),
        skillsPracticed: pulseState.skillsPracticed.split(',').map((value) => value.trim()).filter(Boolean),
        evidenceLinks: pulseState.evidenceLinks.split(',').map((value) => value.trim()).filter(Boolean),
        blockers: pulseState.blockers ? [pulseState.blockers] : [],
        wins: pulseState.wins ? [pulseState.wins] : [],
        requestedGuidance: pulseState.requestedGuidance ? [pulseState.requestedGuidance] : [],
      });

      await loadProgress(sessionId);
      setPulseState((prev) => ({ ...prev, blockers: '', wins: '', requestedGuidance: '', evidenceLinks: '' }));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit weekly pulse');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <Loader2 className="h-8 w-8 text-cyan-600 animate-spin mx-auto mb-4" />
        <p className="text-slate-600">Loading career path planner...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="relative overflow-hidden rounded-3xl border border-cyan-100 bg-gradient-to-br from-cyan-50 via-white to-indigo-50 p-6 md:p-8 mb-8">
        <div className="absolute -top-20 -right-16 h-44 w-44 rounded-full bg-cyan-200/35 blur-2xl" />
        <div className="absolute -bottom-24 -left-20 h-48 w-48 rounded-full bg-indigo-200/35 blur-2xl" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-medium text-cyan-700 border border-cyan-200 mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            Career Path v2: Evaluation + Progress Intelligence
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Career Path Planner</h1>
          <p className="text-slate-700 mt-2 max-w-3xl">
            Advanced persona assessment, measurable readiness scoring, and a weekly progression system that shows how close you are to your target role.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-3 text-red-700 text-sm">{error}</div>
      )}

      <div className="grid lg:grid-cols-3 gap-4 mb-8">
        {[
          { id: 'intake', title: '1. Intake', desc: 'Role context + automation exposure' },
          { id: 'quiz', title: '2. Qualification Quiz', desc: 'Depth-based capability evaluation' },
          { id: 'result', title: '3. Progress + Roadmap', desc: 'Readiness tracking + weekly plan' },
        ].map((item) => (
          <div
            key={item.id}
            className={`rounded-2xl border p-4 transition-all duration-300 hover:-translate-y-0.5 ${
              step === item.id ? 'border-cyan-300 bg-cyan-50 shadow-sm' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="font-semibold text-slate-900">{item.title}</div>
            <div className="text-sm text-slate-600">{item.desc}</div>
          </div>
        ))}
      </div>

      {step === 'intake' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="text-sm">
              <span className="text-slate-700">Persona</span>
              <select className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2" value={formState.persona} onChange={(e) => setFormState((p) => ({ ...p, persona: e.target.value }))}>
                {(formsMeta?.personas || ['data-engineer', 'software-engineer', 'data-analyst', 'other']).map((persona) => (
                  <option key={persona} value={persona}>{PERSONA_LABELS[persona] || persona}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="text-slate-700">Current Role</span>
              <input className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2" value={formState.currentRole} onChange={(e) => setFormState((p) => ({ ...p, currentRole: e.target.value }))} placeholder="e.g. Senior Data Engineer" />
            </label>
          </div>

          <div className="grid sm:grid-cols-4 gap-4">
            <label className="text-sm"><span className="text-slate-700">Experience (years)</span><input type="number" className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2" value={formState.experienceYears} onChange={(e) => setFormState((p) => ({ ...p, experienceYears: Number(e.target.value) }))} /></label>
            <label className="text-sm"><span className="text-slate-700">Weekly Hours</span><input type="number" className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2" value={formState.weeklyHours} onChange={(e) => setFormState((p) => ({ ...p, weeklyHours: Number(e.target.value) }))} /></label>
            <label className="text-sm"><span className="text-slate-700">Fear Level (1-5)</span><input type="number" min="1" max="5" className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2" value={formState.fearLevel} onChange={(e) => setFormState((p) => ({ ...p, fearLevel: Number(e.target.value) }))} /></label>
            <label className="text-sm"><span className="text-slate-700">Confidence (1-5)</span><input type="number" min="1" max="5" className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2" value={formState.confidenceLevel} onChange={(e) => setFormState((p) => ({ ...p, confidenceLevel: Number(e.target.value) }))} /></label>
          </div>

          <label className="text-sm block">
            <span className="text-slate-700">Goal</span>
            <select className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2" value={formState.goal} onChange={(e) => setFormState((p) => ({ ...p, goal: e.target.value }))}>
              {(formsMeta?.goals || []).map((goal) => <option key={goal} value={goal}>{goal}</option>)}
            </select>
          </label>

          <label className="text-sm block">
            <span className="text-slate-700">What guidance do you expect?</span>
            <textarea className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2" rows={3} value={formState.expectations} onChange={(e) => setFormState((p) => ({ ...p, expectations: e.target.value }))} />
          </label>

          <div>
            <h3 className="font-semibold text-slate-900 mb-2">Task Exposure Mapping</h3>
            <div className="space-y-3">
              {formState.tasks.map((task, idx) => (
                <div key={idx} className="grid md:grid-cols-6 gap-2 border border-slate-100 rounded-xl p-3 transition-all duration-300 hover:border-cyan-200 hover:shadow-sm">
                  <input className="md:col-span-2 border border-slate-200 rounded px-2 py-1" value={task.taskName} onChange={(e) => updateTask(idx, 'taskName', e.target.value)} placeholder="Task" />
                  <select className="border border-slate-200 rounded px-2 py-1" value={task.frequency} onChange={(e) => updateTask(idx, 'frequency', e.target.value)}><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select>
                  <select className="border border-slate-200 rounded px-2 py-1" value={task.criticality} onChange={(e) => updateTask(idx, 'criticality', e.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>
                  <input type="number" className="border border-slate-200 rounded px-2 py-1" value={task.automationRisk} onChange={(e) => updateTask(idx, 'automationRisk', Number(e.target.value))} placeholder="Risk 0-100" />
                  <input type="number" className="border border-slate-200 rounded px-2 py-1" value={task.timeSharePct} onChange={(e) => updateTask(idx, 'timeSharePct', Number(e.target.value))} placeholder="Time %" />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button className="text-sm text-cyan-700 hover:underline" onClick={() => setFormState((p) => ({ ...p, tasks: [...p.tasks, { taskName: '', frequency: 'weekly', criticality: 'medium', automationRisk: 50, painLevel: 50, timeSharePct: 15 }] }))}>+ Add task</button>
            <button onClick={handleStartAssessment} disabled={saving || !formState.currentRole} className="bg-gradient-to-r from-cyan-600 to-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium hover:opacity-95 disabled:opacity-60 transition-all">{saving ? 'Starting...' : 'Continue to Quiz'}</button>
          </div>

          {(formsMeta?.topPersonas?.length > 0) && (
            <div className="bg-slate-50 rounded-xl p-3">
              <div className="text-sm font-semibold text-slate-800 mb-1 flex items-center gap-2"><Users className="h-4 w-4" /> Current Top Personas</div>
              <div className="text-xs text-slate-600">{formsMeta.topPersonas.map((p) => `${p.persona} (${p.count})`).join(' • ')}</div>
            </div>
          )}
        </div>
      )}

      {step === 'quiz' && quizMeta && (
        <div className="grid xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
            <div>
              <h3 className="font-semibold text-slate-900 mb-1">Qualification Assessment (v2)</h3>
              <p className="text-sm text-slate-600">
                This is a structured self-assessment with evidence prompts. Each answer directly feeds readiness scoring and progress benchmarks.
              </p>
            </div>

            {[...(quizMeta.coreQuestions || []), ...(quizMeta.moduleQuestions || [])].map((question, idx) => {
              const isCore = idx < quizMeta.coreQuestions.length;
              const arr = isCore ? coreAnswers : moduleAnswers;
              const questionIndex = isCore ? idx : idx - quizMeta.coreQuestions.length;
              const setArr = isCore ? setCoreAnswers : setModuleAnswers;
              const selectedValue = arr[questionIndex];
              const dimension = asDimension(question);

              return (
                <div key={`${isCore ? 'c' : 'm'}-${questionIndex}`} className="rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-slate-50 p-4 transition-all duration-300 hover:border-cyan-200 hover:shadow-md">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className={`text-[11px] uppercase tracking-wide px-2 py-0.5 rounded-full ${isCore ? 'bg-cyan-100 text-cyan-700' : 'bg-indigo-100 text-indigo-700'}`}>
                      {isCore ? 'Core' : 'Persona'}
                    </span>
                    {dimension && <span className="text-[11px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{dimension}</span>}
                  </div>

                  <div className="text-sm font-medium text-slate-800 mb-2">{asPrompt(question)}</div>
                  {asHint(question) && <div className="text-xs text-slate-500 mb-3">Evidence hint: {asHint(question)}</div>}

                  <div className="flex flex-wrap gap-2">
                    {(quizMeta.answerGuide || []).map((option) => (
                      <button
                        key={option.score}
                        onClick={() => {
                          const next = [...arr];
                          next[questionIndex] = option.score;
                          setArr(next);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${selectedValue === option.score ? 'bg-cyan-600 text-white border-cyan-600 shadow' : 'bg-white text-slate-700 border-slate-200 hover:bg-cyan-50 hover:border-cyan-300'}`}
                        title={option.description}
                      >
                        {option.score} · {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="flex justify-end">
              <button onClick={handleSubmitQuiz} disabled={saving} className="bg-gradient-to-r from-cyan-600 to-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium hover:opacity-95 disabled:opacity-60 transition-all">{saving ? 'Scoring...' : 'Generate Evaluation + 12-Month Plan'}</button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2"><Gauge className="h-4 w-4 text-cyan-600" /> Live Readiness Estimator</h4>
              <div className="text-3xl font-bold text-slate-900">{liveReadinessEstimate}%</div>
              <div className="h-2 mt-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-500" style={{ width: `${liveReadinessEstimate}%` }} />
              </div>
              <p className="text-xs text-slate-500 mt-2">Updated as you answer each question.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2"><Activity className="h-4 w-4 text-indigo-600" /> Completion</h4>
              <div className="text-2xl font-bold text-slate-900">{answeredCount}/{allQuestionCount}</div>
              <div className="text-sm text-slate-600">{allQuestionCount ? Math.round((answeredCount / allQuestionCount) * 100) : 0}% answered</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <h4 className="font-semibold text-slate-900 mb-2">How scoring works</h4>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                <li>Core capability weight: 45%</li>
                <li>Persona depth capability weight: 55%</li>
                <li>Outputs: readiness band, strengths, development areas, cadence recommendation</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {step === 'result' && result && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { label: 'Automation Exposure', value: `${result.scores.automationExposure}%`, color: 'from-amber-500 to-orange-500' },
              { label: 'Future Readiness', value: `${result.scores.futureReadiness}%`, color: 'from-cyan-500 to-blue-500' },
              { label: 'Transition Urgency', value: `${result.scores.transitionUrgency}%`, color: 'from-rose-500 to-pink-500' },
            ].map((metric) => (
              <div key={metric.label} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className="text-xs text-slate-500">{metric.label}</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{metric.value}</div>
                <div className="h-1.5 rounded-full bg-slate-100 mt-3 overflow-hidden">
                  <div className={`h-full rounded-full bg-gradient-to-r ${metric.color}`} style={{ width: metric.value }} />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-cyan-50 to-indigo-50 border border-cyan-100 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <div className="text-sm text-cyan-700">Assigned Stage</div>
              <div className="font-semibold text-cyan-900 capitalize">{result.assignedStage}</div>
            </div>
            <Target className="h-6 w-6 text-cyan-700" />
          </div>

          {result.evaluation && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2"><BarChart3 className="h-4 w-4 text-indigo-600" /> Evaluation & Measurement</h3>
              <div className="grid lg:grid-cols-3 gap-4 mb-4">
                <div className="rounded-xl border border-slate-100 p-3 bg-slate-50">
                  <div className="text-xs text-slate-500">Readiness Band</div>
                  <div className="font-semibold text-slate-900 capitalize">{result.evaluation.readinessBand?.replace('-', ' ')}</div>
                </div>
                <div className="rounded-xl border border-slate-100 p-3 bg-slate-50">
                  <div className="text-xs text-slate-500">Top Strengths</div>
                  <div className="font-semibold text-slate-900 text-sm">{(result.evaluation.strengths || []).join(', ') || 'Building'}</div>
                </div>
                <div className="rounded-xl border border-slate-100 p-3 bg-slate-50">
                  <div className="text-xs text-slate-500">Development Areas</div>
                  <div className="font-semibold text-slate-900 text-sm">{(result.evaluation.developmentAreas || []).join(', ') || 'None'}</div>
                </div>
              </div>

              <div className="space-y-2">
                {(result.evaluation.dimensionScores || []).slice(0, 6).map((dim) => (
                  <div key={dim.dimension}>
                    <div className="flex justify-between text-xs text-slate-600 mb-1">
                      <span className="capitalize">{dim.dimension.replace(/-/g, ' ')}</span>
                      <span>{dim.score}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full" style={{ width: `${dim.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {progressReport && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2"><Activity className="h-4 w-4 text-emerald-600" /> Progression Intelligence</h3>
              <div className="grid md:grid-cols-4 gap-3 mb-4">
                <div className="rounded-xl border border-slate-100 p-3 bg-slate-50"><div className="text-xs text-slate-500">Current Readiness</div><div className="text-xl font-bold text-slate-900">{progressReport.currentReadiness}%</div></div>
                <div className="rounded-xl border border-slate-100 p-3 bg-slate-50"><div className="text-xs text-slate-500">Delta vs Baseline</div><div className={`text-xl font-bold ${progressReport.readinessDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{progressReport.readinessDelta >= 0 ? '+' : ''}{progressReport.readinessDelta}%</div></div>
                <div className="rounded-xl border border-slate-100 p-3 bg-slate-50"><div className="text-xs text-slate-500">Schedule Adherence</div><div className="text-xl font-bold text-slate-900">{progressReport.adherencePct}%</div></div>
                <div className="rounded-xl border border-slate-100 p-3 bg-slate-50"><div className="text-xs text-slate-500">Avg Completion</div><div className="text-xl font-bold text-slate-900">{progressReport.avgCompletionPct}%</div></div>
              </div>

              {progressReport.trend?.length > 0 && (
                <div className="mb-4">
                  <div className="text-sm font-medium text-slate-800 mb-2">Readiness Trend by Week</div>
                  <div className="flex items-end gap-2 h-28 bg-slate-50 rounded-xl p-3 overflow-x-auto">
                    {progressReport.trend.slice(-12).map((point) => (
                      <div key={point.weekNumber} className="min-w-[28px] flex flex-col items-center gap-1">
                        <div className="w-5 rounded-t bg-gradient-to-t from-cyan-500 to-indigo-500" style={{ height: `${Math.max(8, Math.round(point.readinessEstimate * 0.9))}px` }} />
                        <span className="text-[10px] text-slate-500">W{point.weekNumber}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid lg:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-800 mb-2">Stage Progress</div>
                  <div className="space-y-2.5">
                    {(progressReport.stageProgress || []).map((stage) => (
                      <div key={stage.stage} className="rounded-xl border border-slate-100 p-3">
                        <div className="flex justify-between text-xs text-slate-600 mb-1">
                          <span>{stage.title}</span>
                          <span>{stage.completionPct}% completion</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500" style={{ width: `${stage.completionPct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium text-slate-800 mb-2">Skill Momentum + Guidance</div>
                  <div className="rounded-xl border border-slate-100 p-3 bg-slate-50 mb-2">
                    <div className="flex flex-wrap gap-2">
                      {(progressReport.skillMomentum || []).length ? progressReport.skillMomentum.map((skill) => (
                        <span key={skill.skill} className="text-xs bg-white border border-slate-200 text-slate-700 rounded-full px-2 py-1">{skill.skill} · {skill.mentions}</span>
                      )) : <span className="text-xs text-slate-500">Log weekly practiced skills to see momentum.</span>}
                    </div>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                    {(progressReport.recommendedActions || []).map((action, idx) => <li key={idx}>{action}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2"><TrendingUp className="h-4 w-4 text-emerald-600" /> Recommended Future Roles</h3>
            <div className="grid md:grid-cols-3 gap-3">
              {(result.recommendedRoles || []).map((role) => (
                <div key={role.slug} className="border border-slate-100 rounded-xl p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-cyan-200">
                  <div className="font-medium text-slate-900">{role.title}</div>
                  <div className="text-xs text-slate-500 mt-1">Confidence: {role.confidence}%</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2"><CalendarDays className="h-4 w-4 text-cyan-600" /> 12-Month Weekly Roadmap</h3>
            <div className="grid lg:grid-cols-2 gap-4">
              {stageGroups.map((group) => (
                <StageCard
                  key={group.stage}
                  stage={group.stage}
                  title={group.stage === 1 ? 'Foundation' : group.stage === 2 ? 'Build' : group.stage === 3 ? 'Transition' : 'Lead'}
                  weeks={group.weeks}
                />
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-orange-600" /> Weekly Pulse (Evaluation + Measurement)</h3>
            <p className="text-sm text-slate-600 mb-3">Submit weekly evidence so your readiness and progress metrics become more accurate and actionable.</p>
            <div className="grid md:grid-cols-2 gap-3">
              <input type="number" min="1" max="52" className="border border-slate-200 rounded-lg px-3 py-2" value={pulseState.weekNumber} onChange={(e) => setPulseState((p) => ({ ...p, weekNumber: e.target.value }))} placeholder="Week #" />
              <input type="number" min="0" max="100" className="border border-slate-200 rounded-lg px-3 py-2" value={pulseState.weekCompletionPct} onChange={(e) => setPulseState((p) => ({ ...p, weekCompletionPct: e.target.value }))} placeholder="Roadmap completion %" />
              <input type="number" min="1" max="5" className="border border-slate-200 rounded-lg px-3 py-2" value={pulseState.fearLevel} onChange={(e) => setPulseState((p) => ({ ...p, fearLevel: e.target.value }))} placeholder="Fear level 1-5" />
              <input type="number" min="1" max="5" className="border border-slate-200 rounded-lg px-3 py-2" value={pulseState.confidenceLevel} onChange={(e) => setPulseState((p) => ({ ...p, confidenceLevel: e.target.value }))} placeholder="Confidence 1-5" />
              <input type="number" min="0" max="100" className="border border-slate-200 rounded-lg px-3 py-2" value={pulseState.selfRatedReadiness} onChange={(e) => setPulseState((p) => ({ ...p, selfRatedReadiness: e.target.value }))} placeholder="Self-rated readiness %" />
              <input type="number" min="0" max="20" className="border border-slate-200 rounded-lg px-3 py-2" value={pulseState.projectsShipped} onChange={(e) => setPulseState((p) => ({ ...p, projectsShipped: e.target.value }))} placeholder="Projects shipped this week" />
              <input className="border border-slate-200 rounded-lg px-3 py-2" value={pulseState.skillsPracticed} onChange={(e) => setPulseState((p) => ({ ...p, skillsPracticed: e.target.value }))} placeholder="Skills practiced (comma-separated)" />
              <input className="border border-slate-200 rounded-lg px-3 py-2" value={pulseState.evidenceLinks} onChange={(e) => setPulseState((p) => ({ ...p, evidenceLinks: e.target.value }))} placeholder="Evidence links (comma-separated)" />
              <input className="border border-slate-200 rounded-lg px-3 py-2" value={pulseState.blockers} onChange={(e) => setPulseState((p) => ({ ...p, blockers: e.target.value }))} placeholder="Top blocker" />
              <input className="border border-slate-200 rounded-lg px-3 py-2" value={pulseState.wins} onChange={(e) => setPulseState((p) => ({ ...p, wins: e.target.value }))} placeholder="Top win" />
              <input className="md:col-span-2 border border-slate-200 rounded-lg px-3 py-2" value={pulseState.requestedGuidance} onChange={(e) => setPulseState((p) => ({ ...p, requestedGuidance: e.target.value }))} placeholder="Guidance needed next week" />
            </div>
            <div className="mt-4 flex justify-end">
              <button onClick={handlePulseSubmit} disabled={saving} className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm hover:bg-black disabled:opacity-60 transition-all">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-4 w-4" /> Save Weekly Pulse</span>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
