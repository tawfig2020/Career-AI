const express = require('express');
const { v4: uuidv4 } = require('uuid');
const CareerProfile = require('../models/CareerProfile');
const Role = require('../models/Role');
const { authMiddleware, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

const SCALE_GUIDE = [
  { score: 0, label: 'Not yet', description: 'No hands-on evidence yet.' },
  { score: 1, label: 'Beginner', description: 'Understand basics, need support to execute.' },
  { score: 2, label: 'Working level', description: 'Can deliver independently on scoped tasks.' },
  { score: 3, label: 'Advanced', description: 'Can lead delivery and improve team practices.' },
  { score: 4, label: 'Expert', description: 'Defines standards and mentors others.' },
];

const CORE_QUESTIONS = [
  {
    id: 'core-ai-automation',
    prompt: 'I can explain where AI agents can automate parts of my current role and where human judgment must remain.',
    dimension: 'ai-literacy',
    depth: 'advanced',
    evidenceHint: 'Share one workflow where you separated automation from human-in-the-loop decisions.',
  },
  {
    id: 'core-workflow-design',
    prompt: 'I can decompose ambiguous business goals into repeatable technical workflows with clear checkpoints.',
    dimension: 'workflow-design',
    depth: 'advanced',
    evidenceHint: 'Mention one project where you translated unclear requirements into an actionable implementation plan.',
  },
  {
    id: 'core-reliability',
    prompt: 'I can design systems with observability, rollback, and incident response readiness.',
    dimension: 'reliability-engineering',
    depth: 'advanced',
    evidenceHint: 'Describe one reliability incident and how you mitigated recurrence.',
  },
  {
    id: 'core-stakeholder',
    prompt: 'I can communicate technical tradeoffs to business stakeholders with measurable impact framing.',
    dimension: 'stakeholder-communication',
    depth: 'advanced',
    evidenceHint: 'Share an example where your communication changed a business decision.',
  },
  {
    id: 'core-tool-eval',
    prompt: 'I can evaluate new AI tools against security, maintainability, and delivery speed before adoption.',
    dimension: 'tool-evaluation',
    depth: 'advanced',
    evidenceHint: 'Reference a decision matrix or pilot process you used.',
  },
  {
    id: 'core-governance',
    prompt: 'I can operationalize governance requirements (privacy, auditability, compliance) in day-to-day delivery.',
    dimension: 'governance',
    depth: 'advanced',
    evidenceHint: 'Explain one guardrail or policy check integrated into your workflow.',
  },
  {
    id: 'core-outcome-mapping',
    prompt: 'I can define success metrics for technical initiatives and track outcomes to business KPIs.',
    dimension: 'outcome-mapping',
    depth: 'advanced',
    evidenceHint: 'List one KPI your work moved and how you measured it.',
  },
  {
    id: 'core-adaptability',
    prompt: 'I can pivot quickly when tooling, models, or market demand shifts without derailing delivery.',
    dimension: 'adaptability',
    depth: 'advanced',
    evidenceHint: 'Cite one instance where you changed approach mid-cycle and still delivered.',
  },
  {
    id: 'core-leadership',
    prompt: 'I can influence cross-functional priorities for AI-enabled initiatives and alignment.',
    dimension: 'cross-functional-leadership',
    depth: 'advanced',
    evidenceHint: 'Provide one example of driving alignment across multiple teams.',
  },
  {
    id: 'core-learning',
    prompt: 'I maintain a structured weekly learning loop that turns knowledge into shippable outcomes.',
    dimension: 'learning-velocity',
    depth: 'advanced',
    evidenceHint: 'Describe your weekly review loop and one outcome produced from it.',
  },
];

const MODULE_QUESTIONS = {
  'data-engineer': [
    { id: 'de-streaming', prompt: 'I can design resilient batch and streaming pipelines with predictable SLAs.', dimension: 'platform-architecture', depth: 'advanced', evidenceHint: 'Include throughput/latency target ownership.' },
    { id: 'de-contracts', prompt: 'I can enforce data contracts and schema evolution without downstream breakage.', dimension: 'data-governance', depth: 'advanced', evidenceHint: 'Reference contract versioning or change-management practice.' },
    { id: 'de-quality', prompt: 'I can implement proactive data quality monitoring and escalation playbooks.', dimension: 'data-reliability', depth: 'advanced', evidenceHint: 'Describe quality dimensions and alert thresholds you own.' },
    { id: 'de-cost', prompt: 'I can optimize query/storage cost while preserving reliability and performance.', dimension: 'cost-optimization', depth: 'advanced', evidenceHint: 'Mention one cost optimization with quantified impact.' },
    { id: 'de-orchestration', prompt: 'I can orchestrate multi-system pipelines with dependable dependency management.', dimension: 'delivery-operations', depth: 'advanced', evidenceHint: 'Reference one orchestrator DAG/workflow practice.' },
    { id: 'de-observability', prompt: 'I can instrument lineage, metadata, and observability for cross-team trust.', dimension: 'observability', depth: 'advanced', evidenceHint: 'Name one lineage or catalog initiative you built.' },
    { id: 'de-agentic', prompt: 'I can safely automate repetitive data engineering tasks using AI agents and guardrails.', dimension: 'agentic-automation', depth: 'advanced', evidenceHint: 'Explain one AI-assisted automation and its safeguards.' },
    { id: 'de-security', prompt: 'I can apply role-based access, masking, and auditing controls on data platforms.', dimension: 'platform-security', depth: 'advanced', evidenceHint: 'Mention a concrete privacy/security control you implemented.' },
    { id: 'de-incident', prompt: 'I can run incident response and postmortems for pipeline failures.', dimension: 'incident-management', depth: 'advanced', evidenceHint: 'Include MTTR reduction or recurrence prevention actions.' },
    { id: 'de-reusability', prompt: 'I can define reusable platform standards and templates for engineering teams.', dimension: 'platform-standardization', depth: 'advanced', evidenceHint: 'Provide one reusable blueprint adopted by others.' },
    { id: 'de-data-modeling', prompt: 'I can design durable data models that serve analytics and product use cases.', dimension: 'data-modeling', depth: 'advanced', evidenceHint: 'Reference one modeling tradeoff and why it was chosen.' },
    { id: 'de-business-impact', prompt: 'I can map data platform improvements to business KPIs and decision quality.', dimension: 'business-impact', depth: 'advanced', evidenceHint: 'Mention one KPI improved by platform work.' },
  ],
  'software-engineer': [
    { id: 'se-architecture', prompt: 'I can design secure, scalable service boundaries and API contracts.', dimension: 'system-architecture', depth: 'advanced', evidenceHint: 'Include one architecture tradeoff you made.' },
    { id: 'se-testing', prompt: 'I can build robust tests for happy path, edge cases, and failure recovery.', dimension: 'quality-engineering', depth: 'advanced', evidenceHint: 'Reference one test strategy beyond unit tests.' },
    { id: 'se-ai-coding', prompt: 'I can use AI-assisted coding while preserving maintainability and review quality.', dimension: 'ai-assisted-delivery', depth: 'advanced', evidenceHint: 'Explain your code-review and validation workflow.' },
    { id: 'se-cicd', prompt: 'I can operate CI/CD with observability, rollback, and release risk controls.', dimension: 'delivery-operations', depth: 'advanced', evidenceHint: 'Mention one release safety mechanism you manage.' },
    { id: 'se-decomposition', prompt: 'I can decompose legacy systems into maintainable and observable components.', dimension: 'modernization', depth: 'advanced', evidenceHint: 'Share one migration path you executed.' },
    { id: 'se-agentic', prompt: 'I can orchestrate tool-using AI agents in production with guardrails.', dimension: 'agentic-automation', depth: 'advanced', evidenceHint: 'Provide one agent orchestration scenario you built.' },
    { id: 'se-performance', prompt: 'I can identify and eliminate system bottlenecks using profiling data.', dimension: 'performance-optimization', depth: 'advanced', evidenceHint: 'Include one optimization with measurable latency/cost impact.' },
    { id: 'se-security', prompt: 'I can embed secure defaults (authn/authz, secrets, validation) into services.', dimension: 'application-security', depth: 'advanced', evidenceHint: 'Name one security control pattern you championed.' },
    { id: 'se-reliability', prompt: 'I can define and hit SLOs with practical error budgets and alerts.', dimension: 'reliability-engineering', depth: 'advanced', evidenceHint: 'Reference one SLO/alert policy in active use.' },
    { id: 'se-product', prompt: 'I can translate product goals into phased technical delivery plans.', dimension: 'product-execution', depth: 'advanced', evidenceHint: 'Share one roadmap breakdown you drove.' },
    { id: 'se-collaboration', prompt: 'I can align backend, frontend, and platform teams for end-to-end quality.', dimension: 'cross-functional-delivery', depth: 'advanced', evidenceHint: 'Describe one cross-team integration challenge resolved.' },
    { id: 'se-business-impact', prompt: 'I can link engineering output to user and business outcomes.', dimension: 'business-impact', depth: 'advanced', evidenceHint: 'Name a metric moved by engineering delivery.' },
  ],
  'data-analyst': [
    { id: 'da-metrics', prompt: 'I can define high-trust business metrics with clear ownership and guardrails.', dimension: 'metric-strategy', depth: 'advanced', evidenceHint: 'Include metric definitions and business consumers.' },
    { id: 'da-sql', prompt: 'I can write and optimize complex SQL for decision-critical questions.', dimension: 'analytical-engineering', depth: 'advanced', evidenceHint: 'Mention one optimization or query redesign outcome.' },
    { id: 'da-experiment', prompt: 'I can design experiments and interpret causality with methodological rigor.', dimension: 'experimentation', depth: 'advanced', evidenceHint: 'Provide one experiment with clear hypothesis/outcome.' },
    { id: 'da-validation', prompt: 'I can validate AI-generated insights before they influence decisions.', dimension: 'ai-insight-validation', depth: 'advanced', evidenceHint: 'Explain one validation checklist or QA protocol.' },
    { id: 'da-dashboard', prompt: 'I can build decision-grade dashboards that drive action, not vanity reporting.', dimension: 'decision-storytelling', depth: 'advanced', evidenceHint: 'Reference one dashboard tied to business decisions.' },
    { id: 'da-quality', prompt: 'I can identify data quality risks and communicate confidence levels clearly.', dimension: 'data-quality', depth: 'advanced', evidenceHint: 'Provide one quality incident and mitigation approach.' },
    { id: 'da-influence', prompt: 'I can influence cross-functional roadmaps with analytical evidence.', dimension: 'stakeholder-influence', depth: 'advanced', evidenceHint: 'Share one decision changed by your analysis.' },
    { id: 'da-ambiguity', prompt: 'I can transform ambiguous asks into structured analysis plans and milestones.', dimension: 'problem-framing', depth: 'advanced', evidenceHint: 'Describe one ambiguous ask you clarified.' },
    { id: 'da-segmentation', prompt: 'I can design robust segmentation and cohort analysis with practical implications.', dimension: 'customer-analytics', depth: 'advanced', evidenceHint: 'Include one segmentation that changed strategy.' },
    { id: 'da-forecast', prompt: 'I can build forecasting models and communicate confidence/assumptions responsibly.', dimension: 'forecasting', depth: 'advanced', evidenceHint: 'Name one forecast consumed by leadership.' },
    { id: 'da-governance', prompt: 'I can align analytics outputs with governance, privacy, and compliance requirements.', dimension: 'analytics-governance', depth: 'advanced', evidenceHint: 'Mention one privacy-by-design practice in your analysis flow.' },
    { id: 'da-business-impact', prompt: 'I can map analytics initiatives to concrete growth, retention, or efficiency outcomes.', dimension: 'business-impact', depth: 'advanced', evidenceHint: 'Share one KPI changed by your analysis.' },
  ],
  other: [
    { id: 'other-systems', prompt: 'I can build repeatable AI-enabled workflows for my core responsibilities.', dimension: 'workflow-design', depth: 'advanced', evidenceHint: 'Provide one workflow example.' },
    { id: 'other-governance', prompt: 'I can apply governance and quality controls in my AI-driven work.', dimension: 'governance', depth: 'advanced', evidenceHint: 'Mention one quality/governance checkpoint.' },
    { id: 'other-impact', prompt: 'I can connect my work to measurable business outcomes.', dimension: 'business-impact', depth: 'advanced', evidenceHint: 'State one metric influenced by your work.' },
    { id: 'other-adapt', prompt: 'I can quickly adapt to tooling and market shifts while staying productive.', dimension: 'adaptability', depth: 'advanced', evidenceHint: 'Cite one recent adaptation you made.' },
    { id: 'other-collab', prompt: 'I can communicate technical context effectively across non-technical teams.', dimension: 'stakeholder-communication', depth: 'advanced', evidenceHint: 'Reference one cross-team alignment effort.' },
    { id: 'other-automation', prompt: 'I can safely automate repetitive tasks using AI-assisted workflows.', dimension: 'agentic-automation', depth: 'advanced', evidenceHint: 'Include one automation use case and safeguard.' },
  ],
};

const PERSONA_ROLE_SLUGS = {
  'data-engineer': ['ai-data-engineer', 'ai-reliability-engineer', 'forward-deployed-engineer'],
  'software-engineer': ['forward-deployed-engineer', 'ai-implementation-specialist', 'ai-product-manager'],
  'data-analyst': ['data-scientist', 'ai-financial-analyst', 'ai-healthcare-analyst'],
  other: ['prompt-engineer', 'ai-product-manager', 'ai-implementation-specialist'],
};

const STAGE_PLANS = {
  foundation: {
    objective: 'Build baseline clarity and future role readiness fundamentals.',
    actions: [
      'Map your current tasks into automatable vs strategic work.',
      'Strengthen core AI literacy and workflow decomposition habits.',
      'Set weekly learning rhythm and measurable outcomes.',
    ],
    deliverables: ['Task risk map', 'Skill baseline', 'Learning cadence tracker'],
  },
  build: {
    objective: 'Build applied capability in high-demand transition skills.',
    actions: [
      'Develop one portfolio artifact every 3-4 weeks.',
      'Adopt observability and governance patterns in your work.',
      'Practice stakeholder communication for technical decisions.',
    ],
    deliverables: ['2-3 portfolio artifacts', 'Skill progress evidence', 'Stakeholder-ready summaries'],
  },
  transition: {
    objective: 'Execute role transition with visible business impact.',
    actions: [
      'Lead one AI-augmented initiative end-to-end.',
      'Document outcomes and lessons in reusable playbooks.',
      'Target role-aligned opportunities internally or externally.',
    ],
    deliverables: ['Impact case study', 'Transition resume updates', 'Interview/project proof'],
  },
  lead: {
    objective: 'Move into advanced leadership and platform influence.',
    actions: [
      'Define standards for agentic workflow reliability and governance.',
      'Mentor peers on transition pathways and best practices.',
      'Drive roadmap-level planning tied to business KPIs.',
    ],
    deliverables: ['Team standards', 'Mentoring outcomes', 'Strategic roadmap artifacts'],
  },
};

const FREQ_WEIGHT = { daily: 1.0, weekly: 0.7, monthly: 0.4 };
const CRITICALITY_WEIGHT = { high: 1.0, medium: 0.7, low: 0.4 };
const STAGE_TITLES = ['Foundation', 'Build', 'Transition', 'Lead'];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const normalizeDimension = (dimension = '') => dimension
  .split('-')
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(' ');

const average = (rows = []) => {
  if (!rows.length) return 0;
  return rows.reduce((sum, value) => sum + Number(value || 0), 0) / rows.length;
};

const ENTRY_ROLE_TRACKS = {
  'junior-developer': {
    label: 'Junior Developer / Software Engineer',
    persona: 'software-engineer',
    baseRisk: 74,
    pivots: ['AI Integration Specialist', 'Platform Engineer', 'AI QA Engineer'],
  },
  'it-support': {
    label: 'IT Support / Helpdesk',
    persona: 'other',
    baseRisk: 78,
    pivots: ['Cloud Operations Associate', 'Security Operations Analyst', 'IT Automation Specialist'],
  },
  'data-analyst': {
    label: 'Data Analyst / Junior Data Scientist',
    persona: 'data-analyst',
    baseRisk: 70,
    pivots: ['Decision Intelligence Analyst', 'Analytics Engineer', 'AI Insight Validator'],
  },
  'technical-writer': {
    label: 'Technical Writer',
    persona: 'other',
    baseRisk: 68,
    pivots: ['Prompt UX Writer', 'Knowledge Operations Specialist', 'Product Documentation Strategist'],
  },
  'qa-tester': {
    label: 'QA Tester',
    persona: 'software-engineer',
    baseRisk: 72,
    pivots: ['AI Test Engineer', 'Reliability Analyst', 'Quality Automation Engineer'],
  },
  'business-analyst': {
    label: 'Business Analyst / Junior BA',
    persona: 'other',
    baseRisk: 66,
    pivots: ['AI Product Analyst', 'Strategy Operations Analyst', 'Human-in-the-Loop Analyst'],
  },
  'project-coordinator': {
    label: 'Junior Project Coordinator',
    persona: 'other',
    baseRisk: 64,
    pivots: ['AI Program Coordinator', 'Delivery Operations Analyst', 'Transformation Coordinator'],
  },
  'digital-marketing': {
    label: 'Digital Marketing Assistant',
    persona: 'other',
    baseRisk: 75,
    pivots: ['Growth Automation Specialist', 'AI Content Strategist', 'Lifecycle Campaign Analyst'],
  },
};

const ENTRY_QUESTION_SECTIONS = {
  demographics: [
    'I clearly understand the core tasks in my current role that are most likely to be automated in the next 1-2 years.',
    'I can map my current responsibilities to higher-value outcomes that require human judgment.',
    'I have realistic clarity about my timeline to transition into a more AI-resilient role.',
    'I understand the difference between entry-level execution tasks and strategic ownership tasks.',
    'I am aware of role pathways that combine my current background with AI-augmented skills.',
    'I can explain how my education and experience profile can be positioned for AI-era roles.',
    'I understand what employers now expect from 0-2 year professionals in my target field.',
    'I have identified one specific role direction I want to target in the next 6-12 months.',
  ],
  skill_self_rating: [
    'I can use Python or scripting tools to automate repetitive workflow tasks.',
    'I can query and validate data using SQL or equivalent tools for decision support.',
    'I can use cloud or productivity platforms to collaborate and ship work efficiently.',
    'I can write clear technical documentation or structured notes others can reuse.',
    'I can apply prompt engineering techniques to improve AI output quality.',
    'I can evaluate AI output reliability and implement quality-control checks.',
    'I can communicate analysis and recommendations to non-technical stakeholders.',
    'I can break down ambiguous problems into milestones and practical execution steps.',
    'I can collaborate effectively in teams using feedback loops and shared ownership.',
    'I can connect my work to measurable business outcomes (efficiency, quality, growth).',
  ],
  psychometrics: [
    'When AI tools appear in my workflow, I feel curious and proactive instead of avoidant.',
    'I can quickly learn new tools and integrate them into practical work outcomes.',
    'I remain confident when tasks or requirements change unexpectedly.',
    'I can switch between analytical and intuitive thinking based on problem context.',
    'I seek constructive feedback and adapt my approach without losing momentum.',
    'I can collaborate with peers and mentors while still taking ownership of my progress.',
    'I can manage uncertainty and keep a consistent learning cadence over time.',
    'I can self-correct quickly when AI-generated output is incomplete or inaccurate.',
  ],
  career_interests_values: [
    'I prefer roles where creativity and strategic thinking are as important as execution speed.',
    'I value work that blends human judgment with AI-enabled productivity.',
    'I enjoy solving cross-functional problems that impact business outcomes.',
    'I am motivated by continuous learning and practical experimentation.',
    'I prefer career pathways with visible project ownership opportunities.',
    'I want to build a portfolio that demonstrates AI-augmented professional capability.',
    'I am motivated to participate in mentor or peer learning communities.',
    'I care deeply about ethical, safe, and responsible use of AI in my work.',
    'I am willing to invest weekly time in structured upskilling over the next year.',
    'I prioritize long-term growth over short-term comfort in task selection.',
  ],
};

const ENTRY_LEVEL_QUESTION_BANK = Object.entries(ENTRY_QUESTION_SECTIONS).flatMap(([section, prompts]) =>
  prompts.map((prompt, idx) => ({
    id: `${section}-${idx + 1}`,
    section,
    prompt,
    scale: { min: 1, max: 5, labels: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'] },
  }))
);

const ENTRY_LEVEL_SKILLS = [
  {
    skill: 'Python Automation',
    category: 'technical',
    aiResilienceRating: 78,
    estimatedHours: 40,
    difficulty: 'intermediate',
    resources: [
      { title: 'Python for Everybody', provider: 'Coursera', type: 'course', cost: 'free', estimatedHours: 20, difficulty: 'beginner' },
      { title: 'Automate the Boring Stuff', provider: 'Book/Online', type: 'project-guide', cost: 'free', estimatedHours: 12, difficulty: 'beginner' },
      { title: 'Workflow Scripting Lab', provider: 'Career Mentor AI', type: 'practice-lab', cost: 'free', estimatedHours: 8, difficulty: 'intermediate' },
    ],
  },
  {
    skill: 'SQL & Data Validation',
    category: 'technical',
    aiResilienceRating: 74,
    estimatedHours: 36,
    difficulty: 'intermediate',
    resources: [
      { title: 'SQL for Data Analysis', provider: 'Mode', type: 'course', cost: 'free', estimatedHours: 14, difficulty: 'beginner' },
      { title: 'Data Quality Playbook', provider: 'Career Mentor AI', type: 'playbook', cost: 'free', estimatedHours: 8, difficulty: 'intermediate' },
      { title: 'Analytics Query Challenge', provider: 'Practice Set', type: 'challenge', cost: 'free', estimatedHours: 14, difficulty: 'intermediate' },
    ],
  },
  {
    skill: 'Cloud & Tooling Fundamentals',
    category: 'technical',
    aiResilienceRating: 70,
    estimatedHours: 30,
    difficulty: 'beginner',
    resources: [
      { title: 'Cloud Practitioner Essentials', provider: 'AWS', type: 'course', cost: 'free', estimatedHours: 12, difficulty: 'beginner' },
      { title: 'Modern Collaboration Stack', provider: 'Career Mentor AI', type: 'guide', cost: 'free', estimatedHours: 8, difficulty: 'beginner' },
      { title: 'Deploy Your First Service', provider: 'Hands-on Lab', type: 'project-guide', cost: 'free', estimatedHours: 10, difficulty: 'intermediate' },
    ],
  },
  {
    skill: 'Prompt Engineering',
    category: 'technical',
    aiResilienceRating: 82,
    estimatedHours: 26,
    difficulty: 'beginner',
    resources: [
      { title: 'Prompt Engineering Essentials', provider: 'DeepLearning.AI', type: 'course', cost: 'free', estimatedHours: 8, difficulty: 'beginner' },
      { title: 'Prompt Pattern Library', provider: 'Career Mentor AI', type: 'reference', cost: 'free', estimatedHours: 6, difficulty: 'beginner' },
      { title: 'Prompt QA Sprint', provider: 'Practice Lab', type: 'practice-lab', cost: 'free', estimatedHours: 12, difficulty: 'intermediate' },
    ],
  },
  {
    skill: 'AI Output Evaluation',
    category: 'technical',
    aiResilienceRating: 85,
    estimatedHours: 28,
    difficulty: 'intermediate',
    resources: [
      { title: 'LLM Evaluation Fundamentals', provider: 'Open Source', type: 'course', cost: 'free', estimatedHours: 10, difficulty: 'intermediate' },
      { title: 'Human-in-the-Loop Checklist', provider: 'Career Mentor AI', type: 'checklist', cost: 'free', estimatedHours: 6, difficulty: 'beginner' },
      { title: 'Red Teaming Mini Lab', provider: 'Practice Lab', type: 'challenge', cost: 'free', estimatedHours: 12, difficulty: 'intermediate' },
    ],
  },
  {
    skill: 'Communication & Storytelling',
    category: 'soft',
    aiResilienceRating: 88,
    estimatedHours: 24,
    difficulty: 'beginner',
    resources: [
      { title: 'Data Storytelling Basics', provider: 'Khan Academy', type: 'course', cost: 'free', estimatedHours: 8, difficulty: 'beginner' },
      { title: 'Executive Summary Templates', provider: 'Career Mentor AI', type: 'template', cost: 'free', estimatedHours: 6, difficulty: 'beginner' },
      { title: 'Presentation Drill Session', provider: 'Practice Lab', type: 'practice-lab', cost: 'free', estimatedHours: 10, difficulty: 'intermediate' },
    ],
  },
  {
    skill: 'Critical Thinking',
    category: 'soft',
    aiResilienceRating: 90,
    estimatedHours: 22,
    difficulty: 'beginner',
    resources: [
      { title: 'Critical Thinking Toolkit', provider: 'University MOOC', type: 'course', cost: 'free', estimatedHours: 8, difficulty: 'beginner' },
      { title: 'Decision Quality Rubric', provider: 'Career Mentor AI', type: 'rubric', cost: 'free', estimatedHours: 4, difficulty: 'beginner' },
      { title: 'Case Interview Practice', provider: 'Practice Set', type: 'challenge', cost: 'free', estimatedHours: 10, difficulty: 'intermediate' },
    ],
  },
  {
    skill: 'Collaboration & Feedback',
    category: 'soft',
    aiResilienceRating: 84,
    estimatedHours: 20,
    difficulty: 'beginner',
    resources: [
      { title: 'Team Collaboration Fundamentals', provider: 'LinkedIn Learning', type: 'course', cost: 'paid', estimatedHours: 7, difficulty: 'beginner' },
      { title: 'Feedback Loop Playbook', provider: 'Career Mentor AI', type: 'playbook', cost: 'free', estimatedHours: 5, difficulty: 'beginner' },
      { title: 'Peer Review Sprint', provider: 'Practice Lab', type: 'practice-lab', cost: 'free', estimatedHours: 8, difficulty: 'intermediate' },
    ],
  },
  {
    skill: 'Systems Thinking',
    category: 'soft',
    aiResilienceRating: 87,
    estimatedHours: 30,
    difficulty: 'intermediate',
    resources: [
      { title: 'Systems Thinking Essentials', provider: 'Open University', type: 'course', cost: 'free', estimatedHours: 10, difficulty: 'beginner' },
      { title: 'Workflow Mapping Templates', provider: 'Career Mentor AI', type: 'template', cost: 'free', estimatedHours: 8, difficulty: 'beginner' },
      { title: 'Cross-Functional Process Redesign', provider: 'Practice Lab', type: 'project-guide', cost: 'free', estimatedHours: 12, difficulty: 'intermediate' },
    ],
  },
  {
    skill: 'Ethical AI & Governance',
    category: 'soft',
    aiResilienceRating: 92,
    estimatedHours: 26,
    difficulty: 'intermediate',
    resources: [
      { title: 'Responsible AI Principles', provider: 'Google/IBM', type: 'course', cost: 'free', estimatedHours: 9, difficulty: 'beginner' },
      { title: 'Ethics Decision Matrix', provider: 'Career Mentor AI', type: 'template', cost: 'free', estimatedHours: 5, difficulty: 'beginner' },
      { title: 'Bias & Risk Audit Mini Project', provider: 'Practice Lab', type: 'project-guide', cost: 'free', estimatedHours: 12, difficulty: 'intermediate' },
    ],
  },
];

const ENTRY_LEVEL_PROJECT_BRIEFS = [
  'AI-assisted bug triage workflow',
  'Customer support escalation quality checker',
  'Weekly business KPI narrative generator with human QA',
  'Prompt library with version control and evaluation notes',
  'SQL anomaly detection and alert summary',
  'Documentation co-pilot with governance checklist',
  'AI test case generator with defect validation loop',
  'Stakeholder dashboard with confidence scoring',
  'Automated ticket categorization review panel',
  'Meeting notes to action-plan transformer',
  'Compliance-safe content review assistant',
  'Campaign analytics insight validator',
  'Portfolio project impact one-pager builder',
  'Workflow handoff quality assurance framework',
  'Model output drift watchlist',
  'Knowledge base search relevance scorer',
  'Prompt failure postmortem template',
  'Human-in-the-loop approval console prototype',
  'Cloud cost and performance tradeoff tracker',
  'Decision-log analyzer for team retrospectives',
].map((title, idx) => ({
  id: `entry-project-${idx + 1}`,
  title,
  estimatedHours: 6 + (idx % 5) * 2,
  difficulty: idx % 3 === 0 ? 'beginner' : idx % 3 === 1 ? 'intermediate' : 'advanced',
  milestone: `Ship measurable artifact #${idx + 1}`,
}));

const ENTRY_LEVEL_ROADMAP_TEMPLATES = {
  'junior-developer': {
    windows: {
      '3-month': ['AI-assisted coding discipline', 'Testing and code review guardrails', 'One portfolio-quality feature project'],
      '6-month': ['Service ownership basics', 'Reliability and observability foundations', 'Cross-team delivery project'],
      '12-month': ['Lead a scoped workflow modernization', 'Mentor a peer on AI QA practices', 'Target platform or AI integration role'],
    },
  },
  'it-support': {
    windows: {
      '3-month': ['Ticket automation with human escalation', 'Cloud fundamentals', 'Incident communication drills'],
      '6-month': ['Security operations starter labs', 'Runbook standardization', 'Portfolio incident case study'],
      '12-month': ['Transition to cloud/security associate pathway', 'Own automation health dashboard', 'Mentored transition interviews'],
    },
  },
  'data-analyst': {
    windows: {
      '3-month': ['SQL + dashboard quality checks', 'AI insight validation workflow', 'KPI storytelling project'],
      '6-month': ['Experiment design and decision hygiene', 'Analytics engineering basics', 'Business impact case deck'],
      '12-month': ['Lead analytics initiative with strategic recommendations', 'Mentor peer analysts', 'Target decision intelligence role'],
    },
  },
  default: {
    windows: {
      '3-month': ['AI literacy + workflow redesign fundamentals', 'One AI-augmented project artifact', 'Weekly reflection cadence'],
      '6-month': ['Two portfolio projects with measurable impact', 'Mentor-guided skill deepening', 'Stakeholder communication practice'],
      '12-month': ['Lead one end-to-end initiative', 'Transition into higher-value role pathway', 'Contribute to peer community'],
    },
  },
};

const ENTRY_GAMIFICATION_BADGES = [
  { key: 'ai-resilient-coder', label: 'AI-Resilient Coder', criteria: '3+ technical skills at working level or above' },
  { key: 'prompt-pro', label: 'Prompt Pro', criteria: 'Prompt Engineering rating >= 4' },
  { key: 'ethical-ai-advocate', label: 'Ethical AI Advocate', criteria: 'Ethical AI score >= 4' },
  { key: 'streak-starter', label: 'Streak Starter', criteria: '7-day activity streak' },
  { key: 'portfolio-producer', label: 'Portfolio Producer', criteria: '3 completed project milestones' },
];

const ENTRY_ACTIVITY_XP = {
  'daily-login': 15,
  'weekly-checkin': 30,
  'assessment-submit': 60,
  'project-milestone': 90,
  'mentor-session': 45,
};

const toStringArray = (rows) => (Array.isArray(rows) ? rows.map((row) => String(row || '').trim()).filter(Boolean) : []);

function summarizeEntryAssessment({ roleTrack, weeklyHours, aiAttitude, learningAgility, questionAnswers, skillRatings, problemSolvingStyle, collaborationPreference }) {
  const roleConfig = ENTRY_ROLE_TRACKS[roleTrack] || ENTRY_ROLE_TRACKS['business-analyst'];
  const answers = Array.isArray(questionAnswers) ? questionAnswers : [];
  const skills = Array.isArray(skillRatings) ? skillRatings : [];

  const technicalSkills = skills.filter((row) => row.category === 'technical');
  const softSkills = skills.filter((row) => row.category === 'soft');

  const avgTechnical = average(technicalSkills.map((row) => Number(row.rating || 0)));
  const avgSoft = average(softSkills.map((row) => Number(row.rating || 0)));
  const avgAnswerScore = average(answers.map((row) => Number(row.score || 0)));

  const attitudePct = clamp(Math.round(((Number(aiAttitude || 3) - 1) / 4) * 100), 0, 100);
  const agilityPct = clamp(Math.round(((Number(learningAgility || 3) - 1) / 4) * 100), 0, 100);
  const answerPct = clamp(Math.round((avgAnswerScore / 5) * 100), 0, 100);
  const skillPct = clamp(Math.round((((avgTechnical * 0.6) + (avgSoft * 0.4)) / 5) * 100), 0, 100);
  const cadenceBoost = Number(weeklyHours || 0) >= 8 ? 8 : Number(weeklyHours || 0) >= 5 ? 4 : 0;

  const vulnerabilityScore = clamp(
    Math.round(roleConfig.baseRisk * 0.45 + (100 - skillPct) * 0.25 + (100 - attitudePct) * 0.15 + (100 - agilityPct) * 0.15 - cadenceBoost),
    20,
    95
  );
  const readinessScore = clamp(Math.round((100 - vulnerabilityScore) * 0.55 + answerPct * 0.2 + skillPct * 0.25), 8, 96);

  const lowestSkills = [...skills]
    .sort((a, b) => Number(a.rating || 0) - Number(b.rating || 0))
    .slice(0, 3)
    .map((row) => row.skill);

  const personalityInsights = [
    Number(aiAttitude || 3) <= 2
      ? 'Fear-first AI posture detected. Prioritize low-risk guided practice to build confidence.'
      : 'Curiosity-first AI posture detected. Use rapid experimentation with review guardrails.',
    Number(learningAgility || 3) >= 4
      ? 'High learning agility. Assign faster iteration cycles and stretch projects.'
      : 'Moderate learning agility. Use structured, milestone-based weekly plans.',
    `Problem-solving style tendency: ${problemSolvingStyle || 'balanced'} with collaboration preference: ${collaborationPreference || 'balanced'}.`,
  ];

  return {
    vulnerabilityScore,
    readinessScore,
    riskBand: vulnerabilityScore >= 75 ? 'high-risk' : vulnerabilityScore >= 55 ? 'moderate-risk' : 'lower-risk',
    saferPivots: roleConfig.pivots,
    skillGapPriorities: lowestSkills,
    personalityInsights,
  };
}

function buildEntrySkillTree(skillRatings = []) {
  const ratings = new Map((Array.isArray(skillRatings) ? skillRatings : []).map((row) => [String(row.skill || '').toLowerCase(), Number(row.rating || 0)]));
  return ENTRY_LEVEL_SKILLS.map((skill) => {
    const rating = clamp(Number(ratings.get(skill.skill.toLowerCase()) || 0), 0, 5);
    const status = rating >= 4 ? 'acquired' : rating >= 3 ? 'in-progress' : 'next';
    return {
      skill: skill.skill,
      category: skill.category,
      aiResilienceRating: skill.aiResilienceRating,
      status,
      rating,
      xpTarget: skill.aiResilienceRating >= 85 ? 220 : skill.aiResilienceRating >= 75 ? 180 : 140,
    };
  });
}

function buildEntryProgress({ existingProgress = {}, questionAnswers = [], skillTree = [], readinessScore = 0, leaderboardOptIn = false }) {
  const acquiredCount = skillTree.filter((node) => node.status === 'acquired').length;
  const inProgressCount = skillTree.filter((node) => node.status === 'in-progress').length;
  const derivedXp = Math.round((questionAnswers.length * 8) + (acquiredCount * 55) + (inProgressCount * 25));
  const xp = Math.max(Number(existingProgress.xp || 0), derivedXp);
  const level = Math.max(1, Math.floor(xp / 150) + 1);

  const badges = new Map((Array.isArray(existingProgress.badges) ? existingProgress.badges : []).map((badge) => [badge.key, badge]));
  if (acquiredCount >= 3) badges.set('ai-resilient-coder', { key: 'ai-resilient-coder', label: 'AI-Resilient Coder', earnedAt: new Date() });
  const promptNode = skillTree.find((node) => node.skill === 'Prompt Engineering');
  if (promptNode?.rating >= 4) badges.set('prompt-pro', { key: 'prompt-pro', label: 'Prompt Pro', earnedAt: new Date() });
  const ethicsNode = skillTree.find((node) => node.skill === 'Ethical AI & Governance');
  if (ethicsNode?.rating >= 4) badges.set('ethical-ai-advocate', { key: 'ethical-ai-advocate', label: 'Ethical AI Advocate', earnedAt: new Date() });

  const certificates = [];
  if (readinessScore >= 70) certificates.push('AI-Augmented Professional Certificate (Foundation)');
  if (readinessScore >= 82) certificates.push('AI-Augmented Professional Certificate (Advanced)');

  return {
    xp,
    level,
    badges: Array.from(badges.values()),
    certificates,
    streakDays: Number(existingProgress.streakDays || 0),
    bestStreakDays: Number(existingProgress.bestStreakDays || 0),
    lastActiveDate: existingProgress.lastActiveDate || null,
    leaderboardOptIn: Boolean(leaderboardOptIn || existingProgress.leaderboardOptIn),
    updatedAt: new Date(),
  };
}

function applyEntryActivity(progress = {}, activityType = 'weekly-checkin', points) {
  const awarded = Number.isFinite(Number(points)) ? Number(points) : Number(ENTRY_ACTIVITY_XP[activityType] || 20);
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const lastDate = String(progress.lastActiveDate || '').slice(0, 10);

  let streakDays = Number(progress.streakDays || 0);
  if (lastDate !== today) {
    streakDays = lastDate === yesterday ? streakDays + 1 : 1;
  }

  const xp = Math.max(0, Number(progress.xp || 0) + awarded);
  const level = Math.max(1, Math.floor(xp / 150) + 1);
  const bestStreakDays = Math.max(Number(progress.bestStreakDays || 0), streakDays);

  const badges = new Map((Array.isArray(progress.badges) ? progress.badges : []).map((badge) => [badge.key, badge]));
  if (streakDays >= 7) badges.set('streak-starter', { key: 'streak-starter', label: 'Streak Starter', earnedAt: new Date() });

  return {
    ...progress,
    xp,
    level,
    streakDays,
    bestStreakDays,
    badges: Array.from(badges.values()),
    lastActiveDate: today,
    updatedAt: new Date(),
  };
}

function computeEntryProgressSummary(entryLevel = {}) {
  const progress = entryLevel.progress || {};
  const skillTree = Array.isArray(entryLevel.skillTree) ? entryLevel.skillTree : [];
  const acquired = skillTree.filter((node) => node.status === 'acquired').length;
  const inProgress = skillTree.filter((node) => node.status === 'in-progress').length;

  return {
    xp: Number(progress.xp || 0),
    level: Number(progress.level || 1),
    streakDays: Number(progress.streakDays || 0),
    bestStreakDays: Number(progress.bestStreakDays || 0),
    badges: Array.isArray(progress.badges) ? progress.badges : [],
    certificates: Array.isArray(progress.certificates) ? progress.certificates : [],
    skillTreeCompletionPct: skillTree.length ? Math.round((acquired / skillTree.length) * 100) : 0,
    acquiredSkills: acquired,
    inProgressSkills: inProgress,
    totalSkills: skillTree.length,
    answeredQuestions: Array.isArray(entryLevel.questionAnswers) ? entryLevel.questionAnswers.length : 0,
    recommendedNextActions: [
      'Complete one mini-project milestone this week for XP and portfolio growth.',
      'Target one next-level skill node from your skill tree.',
      'Maintain weekly check-in streak to unlock progression badges.',
    ],
  };
}

function normalizeLikert(answers = []) {
  return Math.round((Math.max(0, Math.min(4, average(answers))) / 4) * 100);
}

function computeDimensionScores(persona, coreAnswers = [], moduleAnswers = []) {
  const moduleBank = MODULE_QUESTIONS[persona] || MODULE_QUESTIONS.other;
  const matrix = new Map();

  const collect = (questions, answers) => {
    questions.forEach((question, idx) => {
      const value = clamp(Number(answers[idx] || 0), 0, 4);
      const score = Math.round((value / 4) * 100);
      const current = matrix.get(question.dimension) || { total: 0, count: 0 };
      current.total += score;
      current.count += 1;
      matrix.set(question.dimension, current);
    });
  };

  collect(CORE_QUESTIONS, coreAnswers);
  collect(moduleBank, moduleAnswers);

  return Array.from(matrix.entries())
    .map(([dimension, entry]) => ({
      dimension,
      score: Math.round(entry.total / Math.max(entry.count, 1)),
      label: normalizeDimension(dimension),
    }))
    .sort((a, b) => b.score - a.score);
}

function buildEvaluation({ persona, scores, coreAnswers, moduleAnswers }) {
  const dimensionScores = computeDimensionScores(persona, coreAnswers, moduleAnswers);
  const readiness = scores.futureReadiness;
  const urgency = scores.transitionUrgency;

  let readinessBand = 'progressing';
  if (readiness < 45 || urgency > 82) readinessBand = 'critical';
  else if (readiness < 62) readinessBand = 'developing';
  else if (readiness >= 82 && urgency < 45) readinessBand = 'ready-now';

  const strengths = dimensionScores
    .filter((row) => row.score >= 68)
    .slice(0, 3)
    .map((row) => row.label);

  const developmentAreas = [...dimensionScores]
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((row) => row.label);

  const cadenceMap = {
    critical: '8-10 focused hours/week + 1 mentor checkpoint',
    developing: '6-8 structured hours/week + weekly project demo',
    progressing: '4-6 applied hours/week + biweekly outcome review',
    'ready-now': '3-5 leverage hours/week + leadership/mentoring sprint',
  };

  return {
    readinessBand,
    dimensionScores: dimensionScores.map(({ dimension, score }) => ({ dimension, score })),
    strengths: strengths.length ? strengths : dimensionScores.slice(0, 2).map((row) => row.label),
    developmentAreas,
    recommendedWeeklyCadence: cadenceMap[readinessBand],
  };
}

function computeProgressSummary(profile) {
  const baselineReadiness = Number(profile?.scores?.futureReadiness || 0);
  const pulses = [...(profile?.weeklyPulse || [])]
    .map((pulse) => ({
      ...pulse,
      weekNumber: Number(pulse.weekNumber || 0),
      weekCompletionPct: clamp(Number(pulse.weekCompletionPct || 0), 0, 100),
      fearLevel: clamp(Number(pulse.fearLevel || 3), 1, 5),
      confidenceLevel: clamp(Number(pulse.confidenceLevel || 3), 1, 5),
      selfRatedReadiness: pulse.selfRatedReadiness === undefined ? null : clamp(Number(pulse.selfRatedReadiness), 0, 100),
      projectsShipped: clamp(Number(pulse.projectsShipped || 0), 0, 20),
      skillsPracticed: Array.isArray(pulse.skillsPracticed) ? pulse.skillsPracticed : [],
    }))
    .filter((pulse) => pulse.weekNumber > 0)
    .sort((a, b) => a.weekNumber - b.weekNumber);

  const maxWeek = pulses.length ? Math.max(...pulses.map((pulse) => pulse.weekNumber)) : 0;
  const baseStageProgress = STAGE_TITLES.map((title, idx) => ({
    stage: idx + 1,
    title,
    coveragePct: 0,
    completionPct: 0,
    loggedWeeks: 0,
  }));

  if (!pulses.length) {
    return {
      baselineReadiness,
      currentReadiness: baselineReadiness,
      readinessDelta: 0,
      readinessBand: baselineReadiness >= 80 ? 'ready-now' : baselineReadiness >= 62 ? 'progressing' : baselineReadiness >= 45 ? 'developing' : 'critical',
      scheduleProgressPct: 0,
      adherencePct: 0,
      avgCompletionPct: 0,
      totalProjectsShipped: 0,
      trackedWeeks: 0,
      trend: [],
      stageProgress: baseStageProgress,
      skillMomentum: [],
      recommendedActions: [
        'Submit your first weekly pulse to begin progress tracking.',
        'Log completion % and practiced skills each week for accurate readiness estimation.',
      ],
    };
  }

  const trend = pulses.map((pulse, idx) => {
    const confidencePct = Math.round(((pulse.confidenceLevel - 1) / 4) * 100);
    const fearSafetyPct = Math.round(((5 - pulse.fearLevel) / 4) * 100);
    const selfRated = pulse.selfRatedReadiness === null ? baselineReadiness : pulse.selfRatedReadiness;
    const weekSignal = Math.round(
      pulse.weekCompletionPct * 0.35
      + confidencePct * 0.25
      + fearSafetyPct * 0.2
      + selfRated * 0.2
    );
    const readinessEstimate = clamp(Math.round((baselineReadiness * 0.6) + (weekSignal * 0.4) + (idx * 0.4)), 0, 100);

    return {
      weekNumber: pulse.weekNumber,
      completionPct: pulse.weekCompletionPct,
      readinessEstimate,
      confidenceLevel: pulse.confidenceLevel,
      fearLevel: pulse.fearLevel,
    };
  });

  const currentReadiness = trend[trend.length - 1]?.readinessEstimate || baselineReadiness;
  const readinessDelta = currentReadiness - baselineReadiness;
  const adherencePct = maxWeek > 0 ? Math.round((pulses.length / maxWeek) * 100) : 0;
  const avgCompletionPct = Math.round(average(pulses.map((pulse) => pulse.weekCompletionPct)));
  const totalProjectsShipped = pulses.reduce((sum, pulse) => sum + pulse.projectsShipped, 0);

  const skillMap = new Map();
  pulses.forEach((pulse) => {
    pulse.skillsPracticed.forEach((skill) => {
      const key = String(skill || '').trim();
      if (!key) return;
      skillMap.set(key, (skillMap.get(key) || 0) + 1);
    });
  });

  const stageProgress = STAGE_TITLES.map((title, idx) => {
    const start = idx * 13 + 1;
    const end = start + 12;
    const stageRows = pulses.filter((pulse) => pulse.weekNumber >= start && pulse.weekNumber <= end);
    const plannedWeeks = maxWeek >= start ? Math.min(13, maxWeek - start + 1) : 0;
    return {
      stage: idx + 1,
      title,
      coveragePct: plannedWeeks > 0 ? Math.round((stageRows.length / plannedWeeks) * 100) : 0,
      completionPct: stageRows.length ? Math.round(average(stageRows.map((row) => row.weekCompletionPct))) : 0,
      loggedWeeks: stageRows.length,
    };
  });

  const recommendedActions = [];
  if (avgCompletionPct < 65) recommendedActions.push('Increase weekly roadmap completion toward 70%+ for stronger readiness momentum.');
  if (adherencePct < 70) recommendedActions.push('Submit pulse updates more consistently to improve coaching precision.');
  if (totalProjectsShipped < Math.max(1, Math.floor(maxWeek / 4))) recommendedActions.push('Ship one portfolio-grade artifact every 3-4 weeks.');
  if (!recommendedActions.length) recommendedActions.push('Great momentum. Continue weekly pulse logging and evidence capture.');

  return {
    baselineReadiness,
    currentReadiness,
    readinessDelta,
    readinessBand: currentReadiness >= 80 ? 'ready-now' : currentReadiness >= 62 ? 'progressing' : currentReadiness >= 45 ? 'developing' : 'critical',
    scheduleProgressPct: Math.round((maxWeek / 52) * 100),
    adherencePct,
    avgCompletionPct,
    totalProjectsShipped,
    trackedWeeks: pulses.length,
    trend,
    stageProgress,
    skillMomentum: Array.from(skillMap.entries())
      .map(([skill, mentions]) => ({ skill, mentions }))
      .sort((a, b) => b.mentions - a.mentions)
      .slice(0, 8),
    recommendedActions,
  };
}

function computeDemandDashboard(rows = []) {
  const map = new Map();
  rows.forEach((profile) => {
    const key = profile.persona || 'other';
    if (!map.has(key)) {
      map.set(key, {
        persona: key,
        members: 0,
        urgencyTotal: 0,
        readinessTotal: 0,
        completionTotal: 0,
        momentumTotal: 0,
        activeMembers: 0,
      });
    }
    const item = map.get(key);
    const progress = computeProgressSummary(profile);

    item.members += 1;
    item.urgencyTotal += Number(profile?.scores?.transitionUrgency || 0);
    item.readinessTotal += Number(profile?.scores?.futureReadiness || 0);
    item.completionTotal += Number(progress.avgCompletionPct || 0);
    item.momentumTotal += Number(progress.readinessDelta || 0);
    if ((profile.weeklyPulse || []).length > 0) item.activeMembers += 1;
  });

  const personas = Array.from(map.values()).map((item) => {
    const avgUrgency = Math.round(item.urgencyTotal / Math.max(item.members, 1));
    const avgReadiness = Math.round(item.readinessTotal / Math.max(item.members, 1));
    const avgCompletion = Math.round(item.completionTotal / Math.max(item.members, 1));
    const avgMomentum = Math.round((item.momentumTotal / Math.max(item.members, 1)) * 10) / 10;
    const activeRate = Math.round((item.activeMembers / Math.max(item.members, 1)) * 100);
    const demandScore = Math.round(
      (item.members * 25)
      + (avgUrgency * 0.45)
      + (activeRate * 0.35)
      + (Math.max(0, avgMomentum) * 0.8)
      + (avgCompletion * 0.25)
    );

    return {
      persona: item.persona,
      members: item.members,
      activeMembers: item.activeMembers,
      activeRate,
      avgUrgency,
      avgReadiness,
      avgCompletion,
      avgMomentum,
      demandScore,
    };
  }).sort((a, b) => b.demandScore - a.demandScore);

  return {
    totals: {
      profiles: rows.length,
      activeMembers: rows.filter((profile) => (profile.weeklyPulse || []).length > 0).length,
    },
    topPersonas: personas.slice(0, 3),
    personas,
  };
}

function computeAutomationExposure(tasks = []) {
  if (!tasks.length) return 50;
  let weightedRisk = 0;
  let totalWeight = 0;

  for (const task of tasks) {
    const freq = FREQ_WEIGHT[task.frequency] || 0.7;
    const criticality = CRITICALITY_WEIGHT[task.criticality] || 0.7;
    const timeShare = Math.max(1, Number(task.timeSharePct || 10)) / 100;
    const weight = freq * criticality * timeShare;
    weightedRisk += weight * Math.max(0, Math.min(100, Number(task.automationRisk || 50)));
    totalWeight += weight;
  }

  if (!totalWeight) return 50;
  return Math.round(weightedRisk / totalWeight);
}

function computeScores({ tasks, coreAnswers, moduleAnswers, fearLevel }) {
  const automationExposure = computeAutomationExposure(tasks);
  const coreScore = normalizeLikert(coreAnswers);
  const moduleScore = normalizeLikert(moduleAnswers);

  const futureReadiness = Math.round(coreScore * 0.45 + moduleScore * 0.55);
  const fearNormalized = Math.round(((Math.max(1, Math.min(5, Number(fearLevel || 3))) - 1) / 4) * 100);
  const transitionUrgency = Math.round(automationExposure * 0.45 + (100 - futureReadiness) * 0.35 + fearNormalized * 0.2);

  return { automationExposure, futureReadiness, transitionUrgency };
}

function pickAssignedStage(scores) {
  if (scores.futureReadiness >= 80 && scores.automationExposure < 45) return 'lead';
  if (scores.transitionUrgency >= 70) return 'transition';
  if (scores.futureReadiness >= 55) return 'build';
  return 'foundation';
}

function buildRoadmapWeeks(persona, assignedStage) {
  const stageOrder = ['foundation', 'build', 'transition', 'lead'];
  const stages = assignedStage === 'lead'
    ? ['lead', 'transition', 'build', 'foundation']
    : stageOrder;

  const weeks = [];

  for (let i = 0; i < 52; i += 1) {
    const stageIndex = Math.floor(i / 13);
    const stage = stages[Math.min(stageIndex, 3)];
    const plan = STAGE_PLANS[stage];
    const weekInStage = (i % 13) + 1;
    const action = plan.actions[(weekInStage - 1) % plan.actions.length];
    const deliverable = plan.deliverables[(weekInStage - 1) % plan.deliverables.length];

    weeks.push({
      week: i + 1,
      stage: stageIndex + 1,
      objective: `${plan.objective} (${persona})`,
      action,
      deliverable,
    });
  }

  return weeks;
}

async function recommendRoles(persona, transitionUrgency) {
  const slugs = PERSONA_ROLE_SLUGS[persona] || PERSONA_ROLE_SLUGS.other;
  const roles = await Role.find({ slug: { $in: slugs } }).select('slug title').lean();
  const roleMap = new Map(roles.map((role) => [role.slug, role]));

  return slugs.map((slug, idx) => {
    const role = roleMap.get(slug);
    const confidence = Math.max(55, Math.min(95, 90 - idx * 8 - Math.round(transitionUrgency * 0.1)));
    return {
      slug,
      title: role?.title || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      confidence,
    };
  });
}

router.get('/forms', async (req, res) => {
  const topRows = await CareerProfile.aggregate([
    { $group: {
      _id: '$persona',
      count: { $sum: 1 },
      avgUrgency: { $avg: '$scores.transitionUrgency' },
    } },
    { $project: {
      _id: 0,
      persona: '$_id',
      count: 1,
      avgUrgency: { $round: [{ $ifNull: ['$avgUrgency', 0] }, 1] },
      demandScore: { $round: [{ $add: [{ $multiply: ['$count', 3] }, { $ifNull: ['$avgUrgency', 0] }] }, 1] },
    } },
    { $sort: { demandScore: -1 } },
    { $limit: 3 },
  ]);

  res.json({
    personas: ['data-engineer', 'software-engineer', 'data-analyst', 'other'],
    goals: ['stay-and-evolve', 'pivot-role', 'leadership', 'freelance'],
    topPersonas: topRows,
  });
});

router.get('/quiz', (req, res) => {
  const persona = req.query.persona || 'other';
  const moduleQuestions = MODULE_QUESTIONS[persona] || MODULE_QUESTIONS.other;
  res.json({
    persona,
    scale: {
      min: 0,
      max: 4,
      labels: ['Not yet', 'Beginner', 'Working level', 'Strong', 'Expert'],
    },
    answerGuide: SCALE_GUIDE,
    mode: 'self-assessment-with-evidence',
    coreQuestions: CORE_QUESTIONS,
    moduleQuestions,
  });
});

router.get('/entry-level/content', (req, res) => {
  res.json({
    roleTracks: ENTRY_ROLE_TRACKS,
    assessment: {
      totalQuestions: ENTRY_LEVEL_QUESTION_BANK.length,
      sections: Object.entries(ENTRY_QUESTION_SECTIONS).map(([key, prompts]) => ({
        id: key,
        count: prompts.length,
      })),
      questions: ENTRY_LEVEL_QUESTION_BANK,
    },
    skillDatabase: ENTRY_LEVEL_SKILLS,
    projectBriefs: ENTRY_LEVEL_PROJECT_BRIEFS,
    roadmapTemplates: ENTRY_LEVEL_ROADMAP_TEMPLATES,
    gamification: {
      badges: ENTRY_GAMIFICATION_BADGES,
      activities: ENTRY_ACTIVITY_XP,
    },
  });
});

router.post('/entry-level/intake', async (req, res, next) => {
  try {
    const {
      sessionId,
      roleTrack = 'business-analyst',
      currentRole,
      yearsExperience = 0,
      educationLevel = 'undergraduate',
      targetRole = '',
      weeklyHours = 6,
      aiAttitude = 3,
      learningAgility = 3,
      problemSolvingStyle = 'balanced',
      collaborationPreference = 'team-oriented',
      interests = [],
      values = [],
      questionAnswers = [],
      skillRatings = [],
      roadmapWindow = '3-month',
      leaderboardOptIn = false,
      onboardingStatus,
    } = req.body || {};

    const roleConfig = ENTRY_ROLE_TRACKS[roleTrack] || ENTRY_ROLE_TRACKS['business-analyst'];
    const resolvedCurrentRole = currentRole || roleConfig.label;
    if (!resolvedCurrentRole) {
      return res.status(400).json({ error: 'currentRole or roleTrack is required' });
    }

    const resolvedSessionId = sessionId || uuidv4();
    const answerMap = new Map(ENTRY_LEVEL_QUESTION_BANK.map((question) => [question.id, question]));

    const normalizedQuestionAnswers = (Array.isArray(questionAnswers) ? questionAnswers : [])
      .map((row) => {
        const questionId = String(row?.questionId || row?.id || '').trim();
        const question = answerMap.get(questionId);
        if (!question) return null;
        return {
          questionId,
          section: question.section,
          score: clamp(Number(row?.score ?? row?.value ?? 3), 1, 5),
          answer: row?.answer ?? null,
        };
      })
      .filter(Boolean);

    const incomingRatings = Array.isArray(skillRatings) ? skillRatings : [];
    const normalizedSkillRatings = ENTRY_LEVEL_SKILLS.map((skill) => {
      const hit = incomingRatings.find((row) => String(row?.skill || '').toLowerCase() === skill.skill.toLowerCase());
      return {
        skill: skill.skill,
        category: skill.category,
        rating: clamp(Number(hit?.rating ?? 3), 0, 5),
      };
    });

    let profile = await CareerProfile.findOne({ sessionId: resolvedSessionId });
    if (!profile) {
      profile = new CareerProfile({
        userId: req.user?.userId,
        sessionId: resolvedSessionId,
        persona: roleConfig.persona || 'other',
        currentRole: resolvedCurrentRole,
        experienceYears: Number(yearsExperience || 0),
        weeklyHours: Number(weeklyHours || 6),
        goal: 'pivot-role',
        fearLevel: 3,
        confidenceLevel: 3,
        onboardingStatus: onboardingStatus || 'guest-week',
      });
    }

    profile.userId = req.user?.userId || profile.userId;
    profile.persona = roleConfig.persona || profile.persona || 'other';
    profile.currentRole = resolvedCurrentRole;
    profile.experienceYears = Number(yearsExperience || profile.experienceYears || 0);
    profile.weeklyHours = Number(weeklyHours || profile.weeklyHours || 6);
    profile.onboardingStatus = onboardingStatus || profile.onboardingStatus || 'guest-week';

    const existingEntry = profile.entryLevel && typeof profile.entryLevel === 'object' ? profile.entryLevel : {};
    const assessmentSummary = summarizeEntryAssessment({
      roleTrack,
      weeklyHours,
      aiAttitude,
      learningAgility,
      questionAnswers: normalizedQuestionAnswers,
      skillRatings: normalizedSkillRatings,
      problemSolvingStyle,
      collaborationPreference,
    });
    const skillTree = buildEntrySkillTree(normalizedSkillRatings);
    const progress = buildEntryProgress({
      existingProgress: existingEntry.progress || {},
      questionAnswers: normalizedQuestionAnswers,
      skillTree,
      readinessScore: assessmentSummary.readinessScore,
      leaderboardOptIn,
    });

    const allowedWindows = new Set(['3-month', '6-month', '12-month']);

    profile.entryLevel = {
      ...existingEntry,
      demographics: {
        roleTrack,
        currentRole: resolvedCurrentRole,
        yearsExperience: Number(yearsExperience || 0),
        educationLevel,
        targetRole: targetRole || roleConfig.pivots[0] || '',
      },
      psychometrics: {
        aiAttitude: clamp(Number(aiAttitude || 3), 1, 5),
        learningAgility: clamp(Number(learningAgility || 3), 1, 5),
        problemSolvingStyle,
        collaborationPreference,
      },
      interests: toStringArray(interests),
      values: toStringArray(values),
      weeklyHours: Number(weeklyHours || 6),
      roadmapWindow: allowedWindows.has(roadmapWindow) ? roadmapWindow : '3-month',
      questionAnswers: normalizedQuestionAnswers,
      skillRatings: normalizedSkillRatings,
      assessmentSummary,
      skillTree,
      roadmapTemplate: ENTRY_LEVEL_ROADMAP_TEMPLATES[roleTrack] || ENTRY_LEVEL_ROADMAP_TEMPLATES.default,
      progress,
      completedProjectIds: Array.isArray(existingEntry.completedProjectIds) ? existingEntry.completedProjectIds : [],
      activityLog: Array.isArray(existingEntry.activityLog) ? existingEntry.activityLog : [],
      updatedAt: new Date(),
    };

    await profile.save();

    res.json({
      sessionId: resolvedSessionId,
      entryLevel: profile.entryLevel,
      assessment: assessmentSummary,
      progress: computeEntryProgressSummary(profile.entryLevel),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/entry-level/profile/:sessionId', async (req, res, next) => {
  try {
    const profile = await CareerProfile.findOne({ sessionId: req.params.sessionId }).lean();
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    res.json({
      sessionId: req.params.sessionId,
      entryLevel: profile.entryLevel || null,
      persona: profile.persona,
      currentRole: profile.currentRole,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/entry-level/progress/:sessionId', async (req, res, next) => {
  try {
    const profile = await CareerProfile.findOne({ sessionId: req.params.sessionId }).lean();
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const entryLevel = profile.entryLevel || {};
    res.json({
      sessionId: req.params.sessionId,
      progress: computeEntryProgressSummary(entryLevel),
      assessment: entryLevel.assessmentSummary || null,
      roadmapTemplate: entryLevel.roadmapTemplate || ENTRY_LEVEL_ROADMAP_TEMPLATES.default,
      leaderboardOptIn: Boolean(entryLevel?.progress?.leaderboardOptIn),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/entry-level/activity', async (req, res, next) => {
  try {
    const {
      sessionId,
      activityType = 'weekly-checkin',
      points,
      note = '',
      projectId,
      leaderboardOptIn,
    } = req.body || {};

    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });

    const profile = await CareerProfile.findOne({ sessionId });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const entryLevel = profile.entryLevel && typeof profile.entryLevel === 'object' ? profile.entryLevel : {};
    entryLevel.progress = applyEntryActivity(entryLevel.progress || {}, activityType, points);

    if (leaderboardOptIn !== undefined) {
      entryLevel.progress.leaderboardOptIn = Boolean(leaderboardOptIn);
    }

    const pointsAwarded = Number.isFinite(Number(points)) ? Number(points) : Number(ENTRY_ACTIVITY_XP[activityType] || 20);
    const activityLog = Array.isArray(entryLevel.activityLog) ? entryLevel.activityLog : [];
    activityLog.push({
      at: new Date(),
      activityType,
      pointsAwarded,
      note,
      projectId: projectId || null,
    });
    entryLevel.activityLog = activityLog.slice(-150);

    const completedProjects = Array.isArray(entryLevel.completedProjectIds) ? entryLevel.completedProjectIds : [];
    if (projectId) {
      completedProjects.push(projectId);
      entryLevel.completedProjectIds = Array.from(new Set(completedProjects));
    }

    if ((entryLevel.completedProjectIds || []).length >= 3) {
      const badges = new Map((entryLevel.progress.badges || []).map((badge) => [badge.key, badge]));
      badges.set('portfolio-producer', { key: 'portfolio-producer', label: 'Portfolio Producer', earnedAt: new Date() });
      entryLevel.progress.badges = Array.from(badges.values());
    }

    entryLevel.updatedAt = new Date();
    profile.entryLevel = entryLevel;
    await profile.save();

    res.json({
      success: true,
      sessionId,
      progress: computeEntryProgressSummary(profile.entryLevel),
      entryLevelProgress: profile.entryLevel.progress,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/entry-level/leaderboard', async (req, res, next) => {
  try {
    const roleTrack = String(req.query.roleTrack || '').trim();
    const limit = Math.max(3, Math.min(50, Number(req.query.limit || 10)));

    const rows = await CareerProfile.find({ 'entryLevel.progress.leaderboardOptIn': true })
      .select('sessionId currentRole entryLevel')
      .lean();

    const filtered = rows.filter((row) => {
      if (!roleTrack) return true;
      return row?.entryLevel?.demographics?.roleTrack === roleTrack;
    });

    const leaderboard = filtered
      .map((row) => ({
        sessionId: row.sessionId,
        currentRole: row.currentRole,
        roleTrack: row?.entryLevel?.demographics?.roleTrack || 'unspecified',
        xp: Number(row?.entryLevel?.progress?.xp || 0),
        level: Number(row?.entryLevel?.progress?.level || 1),
        streakDays: Number(row?.entryLevel?.progress?.streakDays || 0),
        badgeCount: Array.isArray(row?.entryLevel?.progress?.badges) ? row.entryLevel.progress.badges.length : 0,
      }))
      .sort((a, b) => b.xp - a.xp || b.level - a.level || b.streakDays - a.streakDays)
      .slice(0, limit)
      .map((row, idx) => ({ ...row, rank: idx + 1 }));

    res.json({
      generatedAt: new Date(),
      roleTrack: roleTrack || 'all',
      totalOptedIn: filtered.length,
      leaderboard,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/intake', async (req, res, next) => {
  try {
    const {
      sessionId,
      persona,
      currentRole,
      experienceYears,
      weeklyHours,
      goal,
      fearLevel,
      confidenceLevel,
      expectations,
      tasks,
      onboardingStatus,
    } = req.body || {};

    if (!persona || !currentRole) {
      return res.status(400).json({ error: 'persona and currentRole are required' });
    }

    const resolvedSessionId = sessionId || uuidv4();
    const payload = {
      userId: req.user?.userId,
      sessionId: resolvedSessionId,
      persona,
      currentRole,
      experienceYears,
      weeklyHours,
      goal,
      fearLevel,
      confidenceLevel,
      expectations,
      tasks: Array.isArray(tasks) ? tasks : [],
      onboardingStatus: onboardingStatus || 'guest-week',
    };

    const profile = await CareerProfile.findOneAndUpdate(
      { sessionId: resolvedSessionId },
      { $set: payload },
      { upsert: true, new: true, runValidators: true }
    );

    res.json({ sessionId: resolvedSessionId, profile });
  } catch (err) {
    next(err);
  }
});

router.get('/progress/:sessionId', async (req, res, next) => {
  try {
    const profile = await CareerProfile.findOne({ sessionId: req.params.sessionId }).lean();
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const progress = computeProgressSummary(profile);
    res.json({
      sessionId: req.params.sessionId,
      progress,
      evaluation: profile.evaluation || null,
      assignedStage: profile.assignedStage,
      scores: profile.scores,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/admin/demand-dashboard', requireAuth, async (req, res, next) => {
  try {
    const rows = await CareerProfile.find({})
      .select('persona scores weeklyPulse')
      .lean();

    const dashboard = computeDemandDashboard(rows);
    res.json({ generatedAt: new Date(), ...dashboard });
  } catch (err) {
    next(err);
  }
});

router.post('/quiz/submit', async (req, res, next) => {
  try {
    const { sessionId, coreAnswers = [], moduleAnswers = [] } = req.body || {};
    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });

    const profile = await CareerProfile.findOne({ sessionId });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    profile.coreAnswers = coreAnswers;
    profile.moduleAnswers = moduleAnswers;

    const scores = computeScores({
      tasks: profile.tasks,
      coreAnswers,
      moduleAnswers,
      fearLevel: profile.fearLevel,
    });

    const assignedStage = pickAssignedStage(scores);
    const evaluation = buildEvaluation({
      persona: profile.persona,
      scores,
      coreAnswers,
      moduleAnswers,
    });
    const recommendedRoles = await recommendRoles(profile.persona, scores.transitionUrgency);
    const roadmapWeeks = buildRoadmapWeeks(profile.persona, assignedStage);

    profile.scores = scores;
    profile.evaluation = evaluation;
    profile.assignedStage = assignedStage;
    profile.recommendedRoles = recommendedRoles;
    profile.roadmapWeeks = roadmapWeeks;

    await profile.save();

    res.json({
      sessionId,
      scores,
      evaluation,
      assignedStage,
      recommendedRoles,
      roadmapWeeks,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/weekly-pulse', async (req, res, next) => {
  try {
    const {
      sessionId,
      weekNumber,
      fearLevel,
      confidenceLevel,
      weekCompletionPct = 0,
      selfRatedReadiness,
      projectsShipped = 0,
      skillsPracticed = [],
      evidenceLinks = [],
      blockers = [],
      wins = [],
      requestedGuidance = [],
    } = req.body || {};

    if (!sessionId || !weekNumber || !fearLevel || !confidenceLevel) {
      return res.status(400).json({ error: 'sessionId, weekNumber, fearLevel, confidenceLevel are required' });
    }

    const profile = await CareerProfile.findOne({ sessionId });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    profile.weeklyPulse = (profile.weeklyPulse || []).filter((entry) => entry.weekNumber !== Number(weekNumber));
    profile.weeklyPulse.push({
      weekNumber: Number(weekNumber),
      fearLevel: Number(fearLevel),
      confidenceLevel: Number(confidenceLevel),
      weekCompletionPct: Number(weekCompletionPct),
      selfRatedReadiness: selfRatedReadiness === undefined ? undefined : Number(selfRatedReadiness),
      projectsShipped: Number(projectsShipped),
      skillsPracticed: Array.isArray(skillsPracticed) ? skillsPracticed : [],
      evidenceLinks: Array.isArray(evidenceLinks) ? evidenceLinks : [],
      blockers,
      wins,
      requestedGuidance,
    });

    await profile.save();
    res.json({ success: true, weeklyPulse: profile.weeklyPulse });
  } catch (err) {
    next(err);
  }
});

router.get('/profile/:sessionId', async (req, res, next) => {
  try {
    const profile = await CareerProfile.findOne({ sessionId: req.params.sessionId }).lean();
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

router.get('/personas/top', async (req, res, next) => {
  try {
    const limit = Math.max(1, Math.min(10, Number(req.query.limit || 3)));
    const rows = await CareerProfile.aggregate([
      {
        $group: {
          _id: '$persona',
          userVolume: { $sum: 1 },
          urgencyAvg: { $avg: '$scores.transitionUrgency' },
          fearAvg: { $avg: '$fearLevel' },
        },
      },
      {
        $project: {
          _id: 0,
          persona: '$_id',
          userVolume: 1,
          urgencyAvg: { $round: [{ $ifNull: ['$urgencyAvg', 0] }, 2] },
          fearAvg: { $round: [{ $ifNull: ['$fearAvg', 0] }, 2] },
          demandScore: {
            $round: [
              {
                $add: [
                  { $multiply: ['$userVolume', 30] },
                  { $multiply: [{ $ifNull: ['$urgencyAvg', 0] }, 0.5] },
                  { $multiply: [{ $ifNull: ['$fearAvg', 0] }, 6] },
                ],
              },
              2,
            ],
          },
        },
      },
      { $sort: { demandScore: -1 } },
      { $limit: limit },
    ]);

    res.json({ personas: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
