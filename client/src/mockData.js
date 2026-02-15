const DEMAND_SCORE = { low: 1, moderate: 2, high: 3, 'very-high': 4 };

const ROLE_DEFS = [
  ['prompt-engineer', 'Prompt Engineer', 'AI Operations', 'mid', 'very-high', 'rapid-growth', 'moderate', ['Prompt Design', 'LLM Understanding', 'Testing & Evaluation']],
  ['ai-virtual-assistant-manager', 'AI Virtual Assistant Manager', 'AI Operations', 'mid', 'high', 'rapid-growth', 'low', ['AI Agent Configuration', 'Workflow Design', 'Conversational AI']],
  ['workflow-automation-architect', 'Workflow Automation Architect', 'AI Operations', 'senior', 'high', 'rapid-growth', 'low', ['Process Automation', 'Systems Architecture', 'AI Integration']],
  ['ai-data-annotator', 'AI Data Annotator/Labeler', 'AI Operations', 'entry', 'high', 'growing', 'high', ['Data Annotation', 'Quality Control', 'Attention to Detail']],
  ['ai-content-strategist', 'AI Content Strategist', 'AI Strategy', 'mid', 'high', 'rapid-growth', 'moderate', ['Content Strategy', 'Generative AI Tools', 'Brand Management']],
  ['geo-specialist', 'GEO Specialist', 'AI Strategy', 'mid', 'high', 'rapid-growth', 'moderate', ['AI Search Optimization', 'SEO/SEM', 'Content Optimization']],
  ['ai-creative-director', 'AI Creative Director', 'AI Strategy', 'senior', 'moderate', 'growing', 'moderate', ['Creative Direction', 'Generative AI Tools', 'Team Leadership']],
  ['synthetic-media-manager', 'Synthetic Media Manager', 'AI Strategy', 'mid', 'moderate', 'rapid-growth', 'moderate', ['Synthetic Media Production', 'Video/Audio AI Tools', 'Ethics & Compliance']],
  ['human-ai-interaction-designer', 'Human-AI Interaction Designer', 'AI Interaction', 'mid', 'high', 'rapid-growth', 'low', ['UX/UI Design', 'Conversational Design', 'User Research']],
  ['ai-conversation-designer', 'AI Conversation Designer', 'AI Interaction', 'mid', 'high', 'growing', 'low', ['Dialogue Design', 'NLP Understanding', 'Creative Writing']],
  ['ai-escalation-officer', 'AI Escalation Officer', 'AI Interaction', 'mid', 'high', 'growing', 'low', ['Problem Resolution', 'Customer Service', 'Critical Thinking']],
  ['ai-product-manager', 'AI Product Manager', 'AI Product Management', 'senior', 'high', 'rapid-growth', 'low', ['Product Strategy', 'Stakeholder Management', 'AI/ML Understanding']],
  ['ai-ethics-governance-specialist', 'AI Ethics & Governance Specialist', 'AI Ethics & Governance', 'mid', 'high', 'rapid-growth', 'low', ['AI Ethics Frameworks', 'Regulatory Compliance', 'Bias Detection']],
  ['ai-operations-manager', 'AI Operations Manager', 'AI Operations', 'senior', 'high', 'growing', 'low', ['MLOps', 'Cloud Infrastructure', 'Monitoring & Observability']],
  ['ai-strategy-consultant', 'AI Strategy Consultant', 'AI Strategy', 'senior', 'high', 'rapid-growth', 'low', ['Business Strategy', 'Change Management', 'Executive Communication']],
  ['data-scientist', 'Data Scientist', 'Data Science & Analytics', 'mid', 'very-high', 'growing', 'moderate', ['Statistics', 'SQL', 'Machine Learning']],
  ['ai-research-scientist', 'AI Research Scientist', 'AI Research', 'senior', 'high', 'rapid-growth', 'low', ['Research Methodology', 'Mathematics', 'Deep Learning']],
  ['ai-sales-marketing-specialist', 'AI Sales & Marketing Specialist', 'AI Sales & Marketing', 'mid', 'high', 'growing', 'moderate', ['Marketing Analytics', 'AI Marketing Tools', 'Customer Segmentation']],
  ['ai-healthcare-analyst', 'AI Healthcare Analyst', 'AI Healthcare', 'mid', 'high', 'rapid-growth', 'low', ['Healthcare Domain Knowledge', 'Medical Data Analysis', 'ML for Healthcare']],
  ['ai-financial-analyst', 'AI Financial Analyst', 'AI Finance', 'mid', 'high', 'growing', 'moderate', ['Financial Analysis', 'Quantitative Methods', 'Risk Modeling']],
  ['legal-ai-validator', 'Legal AI Validator', 'AI Governance', 'mid', 'high', 'rapid-growth', 'low', ['Legal Knowledge', 'AI Output Evaluation', 'Regulatory Compliance']],
  ['ai-financial-forensics-analyst', 'AI Financial Forensics Analyst', 'AI Governance', 'mid', 'high', 'rapid-growth', 'low', ['Forensic Accounting', 'Fraud Detection AI', 'Pattern Recognition']],
  ['algorithmic-risk-manager', 'Algorithmic Risk Manager', 'AI Governance', 'senior', 'high', 'rapid-growth', 'low', ['Risk Assessment', 'AI Systems Understanding', 'Regulatory Frameworks']],
  ['ai-implementation-specialist', 'AI Implementation Specialist', 'AI Infrastructure', 'mid', 'very-high', 'rapid-growth', 'low', ['AI Tool Integration', 'Systems Integration', 'Requirements Gathering']],
  ['forward-deployed-engineer', 'Forward-Deployed Engineer', 'AI Infrastructure', 'mid', 'high', 'rapid-growth', 'low', ['Machine Learning', 'Data Engineering', 'Client Communication']],
  ['ai-reliability-engineer', 'AI Reliability Engineer (MLOps)', 'AI Infrastructure', 'mid', 'very-high', 'rapid-growth', 'low', ['MLOps', 'Model Monitoring', 'CI/CD for ML']],
  ['health-tech-implementation-specialist', 'Health Tech Implementation Specialist', 'AI Healthcare', 'mid', 'high', 'rapid-growth', 'low', ['Healthcare IT', 'Clinical Workflows', 'AI Tool Implementation']],
  ['ai-literacy-trainer', 'AI Literacy Trainer', 'AI Education & Training', 'mid', 'high', 'rapid-growth', 'low', ['Curriculum Design', 'AI/ML Knowledge', 'Public Speaking']],
  ['ai-data-engineer', 'AI Data Engineer', 'AI Infrastructure', 'mid', 'very-high', 'rapid-growth', 'low', ['Data Engineering', 'Python', 'ETL Pipelines']],
  ['ai-customer-service-specialist', 'AI Customer Service Specialist', 'AI Interaction', 'entry', 'high', 'growing', 'moderate', ['Customer Service', 'Conversation Design', 'CRM Tools']]
];

const RELATED = {
  'prompt-engineer': ['ai-content-strategist', 'ai-conversation-designer', 'geo-specialist'],
  'ai-virtual-assistant-manager': ['ai-conversation-designer', 'ai-escalation-officer'],
  'ai-escalation-officer': ['ai-customer-service-specialist', 'ai-conversation-designer'],
  'data-scientist': ['ai-research-scientist', 'ai-financial-analyst', 'ai-data-engineer'],
  'ai-data-engineer': ['data-scientist', 'forward-deployed-engineer', 'ai-reliability-engineer'],
  'ai-implementation-specialist': ['forward-deployed-engineer', 'ai-reliability-engineer'],
};

const QK = 'career-ai-mock-quiz-results';
const RK = 'career-ai-mock-roadmaps';
const DK = 'career-ai-mock-discussions';
const CPK = 'career-ai-mock-career-path';

const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();

const read = (k, fallback) => {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

const roleFromDef = (def, idx) => {
  const [slug, title, domain, seniority, demandLevel, growthOutlook, automationRisk, topSkills] = def;
  const min = 70000 + idx * 3000;
  const max = min + 70000;
  const skills = topSkills.map((s, i) => ({
    name: s,
    category: i === 0 ? 'technical' : i === 1 ? 'domain' : 'soft',
    level: i === 0 ? 'advanced' : 'intermediate',
    importance: 10 - i,
  }));
  const pathway = [
    { order: 1, title: `${topSkills[0]} Foundations`, description: `Build core proficiency in ${topSkills[0]}.`, skills: [topSkills[0]], durationWeeks: 4, resources: [{ title: `${title} Starter Course`, url: 'https://www.coursera.org', provider: 'Coursera' }] },
    { order: 2, title: `Applied ${topSkills[1]}`, description: `Apply ${topSkills[1]} in practical projects.`, skills: [topSkills[1]], durationWeeks: 5, resources: [{ title: `Applied ${title}`, url: 'https://www.deeplearning.ai', provider: 'DeepLearning.AI' }] },
    { order: 3, title: `${title} Portfolio`, description: `Create portfolio-ready work and case studies.`, skills: [topSkills[2]], durationWeeks: 6, resources: [{ title: 'Capstone Project', url: 'https://www.edx.org', provider: 'edX' }] },
  ];
  const quizQuestions = topSkills.map((skill) => ({
    question: `How would you rate your ${skill} skill?`,
    skillArea: skill,
    options: [
      { text: 'Beginner', score: 2 },
      { text: 'Basic practitioner', score: 5 },
      { text: 'Intermediate/working level', score: 7 },
      { text: 'Advanced/expert', score: 10 },
    ],
  }));

  return {
    _id: `mock-${slug}`,
    slug,
    title,
    domain,
    seniority,
    demandLevel,
    growthOutlook,
    automationRisk,
    shortDescription: `${title} role focused on ${topSkills.join(', ')}.`,
    description: `${title} helps teams deliver measurable business outcomes using AI systems and modern workflows.`,
    salaryRange: { min, max, currency: 'USD', source: 'Mock Demo Data 2026' },
    featured: idx % 5 === 0,
    tags: [domain.toLowerCase().replace(/\s+/g, '-'), 'ai', 'career'],
    skills,
    pathway,
    quizQuestions,
  };
};

const ROLES = ROLE_DEFS.map(roleFromDef);

const withRelated = (role) => ({
  ...role,
  relatedRoles: (RELATED[role.slug] || []).map((slug) => ROLES.find((r) => r.slug === slug)).filter(Boolean),
});

const searchFilter = (role, q) => {
  const term = q.toLowerCase();
  return (
    role.title.toLowerCase().includes(term) ||
    role.domain.toLowerCase().includes(term) ||
    role.description.toLowerCase().includes(term) ||
    role.skills.some((s) => s.name.toLowerCase().includes(term))
  );
};

const paginate = (items, page = 1, limit = 20) => {
  const p = Number(page) || 1;
  const l = Number(limit) || 20;
  const start = (p - 1) * l;
  const data = items.slice(start, start + l);
  return { roles: data, total: items.length, totalPages: Math.max(1, Math.ceil(items.length / l)) };
};

export const mockAuth = (name, email) => ({
  token: `mock-token-${uid()}`,
  userId: `mock-user-${uid()}`,
  name: name || 'Guest',
  ...(email ? { email } : {}),
});

export const mockGetRoles = (params = {}) => {
  let rows = [...ROLES];
  if (params.domain) rows = rows.filter((r) => r.domain === params.domain);
  if (params.seniority) rows = rows.filter((r) => r.seniority === params.seniority);
  if (params.q) rows = rows.filter((r) => searchFilter(r, params.q));
  return paginate(rows, params.page, params.limit);
};

export const mockGetDomains = () => {
  const map = {};
  ROLES.forEach((r) => { map[r.domain] = (map[r.domain] || 0) + 1; });
  return Object.entries(map).map(([domain, count]) => ({ domain, count })).sort((a, b) => a.domain.localeCompare(b.domain));
};

export const mockGetRole = (slug) => {
  const role = ROLES.find((r) => r.slug === slug);
  return role ? withRelated(role) : null;
};

export const mockGetSuggestions = (q) => {
  if (!q) return [];
  return ROLES.filter((r) => searchFilter(r, q)).slice(0, 8).map(({ slug, title, domain }) => ({ slug, title, domain }));
};

export const mockGetQuiz = (slug) => {
  const role = ROLES.find((r) => r.slug === slug);
  return role ? { roleTitle: role.title, questions: role.quizQuestions } : null;
};

export const mockSubmitQuiz = (slug, answers = []) => {
  const role = ROLES.find((r) => r.slug === slug);
  if (!role) return null;

  const scores = role.quizQuestions.map((q, i) => {
    const selected = answers.find((a) => a.questionIndex === i)?.selectedOptionIndex;
    const score = selected === undefined ? 0 : (q.options[selected]?.score || 0);
    return { skillArea: q.skillArea, score, maxScore: 10 };
  });

  const total = scores.reduce((acc, s) => acc + s.score, 0);
  const max = scores.length * 10 || 1;
  const overallMatch = Math.round((total / max) * 100);

  const gaps = scores
    .filter((s) => s.score < 7)
    .map((s) => ({ skill: s.skillArea, currentLevel: s.score, requiredLevel: 8, gap: Math.max(1, 8 - s.score) }));

  const all = read(QK, {});
  all[slug] = { overallMatch, scores, completedAt: now() };
  write(QK, all);

  return { roleTitle: role.title, overallMatch, scores, gaps };
};

export const mockGetRoadmaps = () => read(RK, []);

export const mockGenerateRoadmap = (slug) => {
  const role = ROLES.find((r) => r.slug === slug);
  if (!role) return null;
  const item = {
    roleSlug: slug,
    roleName: role.title,
    items: role.pathway.map((p) => ({
      stepId: `${slug}-${p.order}`,
      title: p.title,
      description: p.description,
      durationWeeks: p.durationWeeks,
      skills: p.skills,
      resources: p.resources,
      completed: false,
      completedAt: null,
    })),
  };
  const maps = read(RK, []);
  const next = [item, ...maps.filter((m) => m.roleSlug !== slug)];
  write(RK, next);
  return item;
};

export const mockToggleRoadmapStep = (roadmapIndex, stepId) => {
  const maps = read(RK, []);
  const map = maps[roadmapIndex];
  if (!map) return null;
  map.items = map.items.map((s) => (s.stepId === stepId ? { ...s, completed: !s.completed, completedAt: !s.completed ? now() : null } : s));
  maps[roadmapIndex] = map;
  write(RK, maps);
  return map;
};

const rankRoles = () => {
  const quiz = read(QK, {});
  return ROLES.map((r, idx) => {
    const q = quiz[r.slug];
    const quizMatch = q?.overallMatch ?? null;
    const marketBoost = DEMAND_SCORE[r.demandLevel] * 8 + (r.growthOutlook === 'rapid-growth' ? 8 : r.growthOutlook === 'growing' ? 4 : 0);
    const riskPenalty = r.automationRisk === 'high' ? 12 : r.automationRisk === 'moderate' ? 5 : 0;
    const score = Math.max(20, Math.min(99, Math.round((quizMatch ?? (55 + (idx % 20))) * 0.65 + marketBoost - riskPenalty)));
    return {
      roleId: r._id,
      roleSlug: r.slug,
      slug: r.slug,
      roleTitle: r.title,
      title: r.title,
      domain: r.domain,
      seniority: r.seniority,
      score,
      matchScore: score,
      quizTaken: quizMatch !== null,
      quizMatch: quizMatch ?? undefined,
      topSkills: r.skills.slice(0, 3).map((s) => s.name),
      gapCount: Math.max(1, 4 - Math.floor(score / 25)),
      priority: score >= 75 ? 'good-fit' : score >= 50 ? 'development-needed' : 'long-term',
      demandLevel: r.demandLevel,
      growthOutlook: r.growthOutlook,
      automationRisk: r.automationRisk,
      shortDescription: r.shortDescription,
      salaryRange: r.salaryRange,
      estimatedWeeks: r.pathway.reduce((acc, p) => acc + (p.durationWeeks || 0), 0),
      insights: [
        { type: score >= 75 ? 'strength' : 'opportunity', text: `Your projected fit for ${r.title} is ${score}%.` },
        { type: 'market', text: `Market signal: ${r.demandLevel.replace('-', ' ')} demand with ${r.growthOutlook.replace('-', ' ')} outlook.` },
        { type: r.automationRisk === 'low' ? 'safety' : 'warning', text: `Automation risk is currently ${r.automationRisk}.` },
      ],
    };
  }).sort((a, b) => b.score - a.score);
};

export const mockGetRecommendations = () => {
  const ranked = rankRoles();
  const domainMap = {};
  ranked.forEach((r) => {
    if (!domainMap[r.domain]) domainMap[r.domain] = [];
    domainMap[r.domain].push(r);
  });
  const domainInsights = Object.entries(domainMap).map(([domain, rows]) => ({
    domain,
    avgScore: Math.round(rows.reduce((acc, r) => acc + r.score, 0) / rows.length),
    topRole: rows[0].title,
    roles: rows.slice(0, 5).map((r) => r.title),
  }));
  const quizCount = Object.keys(read(QK, {})).length;
  return {
    recommendations: ranked.slice(0, 6),
    allRanked: ranked,
    domainInsights,
    meta: {
      totalRoles: ROLES.length,
      quizzesTaken: quizCount,
      hasPersonalization: quizCount > 0,
      llmReady: true,
    },
  };
};

export const mockGetRoleRecommendation = (slug) => mockGetRecommendations().allRanked.find((r) => r.slug === slug) || null;

export const mockGetGrowthPlan = () => {
  const ranked = rankRoles();
  return {
    roleRecommendations: ranked.slice(0, 6).map((r) => ({
      roleId: r.roleId,
      roleSlug: r.slug,
      roleTitle: r.title,
      domain: r.domain,
      matchScore: r.score,
      gapCount: r.gapCount,
      priority: r.priority,
      demandLevel: r.demandLevel,
      growthOutlook: r.growthOutlook,
    })),
    prioritySkills: ['Prompt Design', 'Data Engineering', 'MLOps', 'Stakeholder Management', 'Regulatory Compliance'].map((skill, i) => ({ skill, frequency: 5 - i })),
  };
};

export const mockGetSkillGap = (slug) => {
  const role = ROLES.find((r) => r.slug === slug);
  if (!role) {
    return { roleTitle: 'Unknown Role', gaps: [] };
  }

  const quiz = read(QK, {});
  const roleQuiz = quiz[slug];
  const roleMatch = roleQuiz?.overallMatch ?? 55;

  const gaps = role.skills.slice(0, 5).map((skill, idx) => {
    const currentLevel = Math.max(2, Math.min(9, Math.round(roleMatch / 12) - idx));
    const requiredLevel = Math.max(7, skill.importance - 1);
    return {
      skill: skill.name,
      currentLevel,
      requiredLevel,
      gap: Math.max(0, requiredLevel - currentLevel),
      priority: idx < 2 ? 'high' : 'medium',
    };
  });

  return {
    roleTitle: role.title,
    gaps: gaps.filter((g) => g.gap > 0),
    readinessScore: roleMatch,
  };
};

export const mockGetCareerTrends = () => ({
  emergingRoles: ROLES.filter((r) => r.growthOutlook === 'rapid-growth').slice(0, 6).map((r) => ({ title: r.title, slug: r.slug, domain: r.domain, growthOutlook: r.growthOutlook })),
  atRiskRoles: ROLES.filter((r) => r.automationRisk === 'high' || r.automationRisk === 'moderate').slice(0, 5).map((r) => ({ title: r.title, slug: r.slug, domain: r.domain })),
  domainTrends: mockGetDomains().map((d) => ({ _id: d.domain, count: d.count, avgDemand: d.count * 3 })),
});

export const mockGetJobVulnerability = (currentRole) => {
  const role = ROLES.find((r) => r.slug === currentRole) || ROLES.find((r) => r.slug === 'ai-data-annotator');
  return {
    currentRoleAssessment: {
      role: role.title,
      automationRisk: role.automationRisk,
      demandLevel: role.demandLevel,
      growthOutlook: role.growthOutlook,
      riskFactors: role.automationRisk === 'high' ? ['Routine task intensity is high.', 'Role can be partially automated.'] : ['Maintain continuous upskilling to stay ahead.'],
    },
    suggestedPivotRoles: ROLES.filter((r) => r.automationRisk === 'low').slice(0, 5).map((r) => ({ title: r.title, slug: r.slug, domain: r.domain, shortDescription: r.shortDescription, growthOutlook: r.growthOutlook, demandLevel: r.demandLevel })),
  };
};

export const mockGetRiskMitigation = () => ({
  personalRisk: {
    overallRiskScore: 3,
    riskLevel: 'low',
    recommendation: 'Great position for long-term AI career growth. Keep investing in cross-functional and governance skills.',
    breakdown: { low: 18, moderate: 10, high: 2 },
  },
  highRiskRoles: ROLES.filter((r) => r.automationRisk === 'high').slice(0, 4).map((r) => ({ title: r.title, slug: r.slug, domain: r.domain, mitigationTip: 'Upskill toward strategic and human-in-the-loop responsibilities.' })),
  safeAlternatives: ROLES.filter((r) => r.automationRisk === 'low').slice(0, 8).map((r) => ({ title: r.title, slug: r.slug, domain: r.domain, shortDescription: r.shortDescription, salaryRange: r.salaryRange, growthOutlook: r.growthOutlook, demandLevel: r.demandLevel })),
  mitigationStrategies: [
    { id: 'upskill', title: 'Deepen Technical Moat Skills', description: 'Invest in hard-to-automate technical strengths.', priority: 'high', actions: ['Complete one advanced AI specialization in 60 days', 'Build two portfolio projects with measurable outcomes'] },
    { id: 'diversify', title: 'Cross-Domain Diversification', description: 'Develop adjacent expertise to increase resilience.', priority: 'medium', actions: ['Add one governance/compliance skill track', 'Pair technical skills with business communication'] },
    { id: 'network', title: 'Professional Positioning', description: 'Increase visibility in AI communities and opportunities.', priority: 'medium', actions: ['Join two AI communities', 'Share monthly learning updates and case studies'] },
  ],
});

export const mockGetPlatformKPIs = () => ({ totalUsers: 12480, activeUsers30d: 5210, quizCompletions: 19120, roadmapCreated: 8360, roleViews: 102300 });

export const mockGetUserMetrics = () => ({
  quizzesTaken: Object.keys(read(QK, {})).length,
  roadmapsCreated: read(RK, []).length,
  averageMatchScore: Math.round((rankRoles().slice(0, 5).reduce((acc, r) => acc + r.score, 0)) / 5),
  strengths: ['Problem Solving', 'AI Literacy', 'Communication'],
  focusAreas: ['Model Monitoring', 'Data Engineering', 'AI Governance'],
});

const seedDiscussions = () => ({
  'data-scientist': [{ _id: `d-${uid()}`, title: 'Best roadmap for becoming a Data Scientist in 2026?', content: 'I have Python basics and want a practical roadmap with portfolio milestones.', category: 'question', tags: ['career', 'portfolio'], upvotes: 9, userName: 'Maya', createdAt: now(), replies: [] }],
  'ai-customer-service-specialist': [{ _id: `d-${uid()}`, title: 'How to handle edge-case customer escalations with AI bots?', content: 'Looking for playbooks to combine automation and empathy.', category: 'discussion', tags: ['customer-service', 'chatbot'], upvotes: 6, userName: 'Alex', createdAt: now(), replies: [] }],
});

const getDiscussionStore = () => {
  const existing = read(DK, null);
  if (existing) return existing;
  const seeded = seedDiscussions();
  write(DK, seeded);
  return seeded;
};

export const mockGetDiscussions = (slug, params = {}) => {
  let items = getDiscussionStore()[slug] || [];
  if (params.category) items = items.filter((d) => d.category === params.category);
  if (params.sort === 'popular') items = [...items].sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
  else items = [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return { discussions: items };
};

export const mockCreateDiscussion = (slug, data) => {
  const store = getDiscussionStore();
  const post = { _id: `d-${uid()}`, userName: 'You', upvotes: 0, replies: [], createdAt: now(), ...data };
  if (!store[slug]) store[slug] = [];
  store[slug].unshift(post);
  write(DK, store);
  return post;
};

export const mockReplyDiscussion = (id, content) => {
  const store = getDiscussionStore();
  for (const slug of Object.keys(store)) {
    const idx = store[slug].findIndex((d) => d._id === id);
    if (idx >= 0) {
      const discussion = store[slug][idx];
      discussion.replies = discussion.replies || [];
      discussion.replies.push({ userName: 'You', content, createdAt: now(), isExpertAnswer: false });
      store[slug][idx] = discussion;
      write(DK, store);
      return discussion;
    }
  }
  return null;
};

export const mockUpvoteDiscussion = (id) => {
  const store = getDiscussionStore();
  for (const slug of Object.keys(store)) {
    const idx = store[slug].findIndex((d) => d._id === id);
    if (idx >= 0) {
      store[slug][idx].upvotes = (store[slug][idx].upvotes || 0) + 1;
      write(DK, store);
      return { upvotes: store[slug][idx].upvotes };
    }
  }
  return { upvotes: 0 };
};

const CAREER_CORE_QUESTIONS = [
  {
    id: 'core-ai-automation',
    prompt: 'I can explain where AI agents can automate parts of my role and where human judgment must remain.',
    dimension: 'ai-literacy',
    depth: 'advanced',
    evidenceHint: 'Share one workflow where you separated automation from human-in-the-loop decisions.',
  },
  {
    id: 'core-workflow-design',
    prompt: 'I can decompose ambiguous business goals into repeatable technical workflows with checkpoints.',
    dimension: 'workflow-design',
    depth: 'advanced',
    evidenceHint: 'Mention one project where you translated unclear requirements into an implementation plan.',
  },
  {
    id: 'core-reliability',
    prompt: 'I can design systems with observability, rollback, and incident response readiness.',
    dimension: 'reliability-engineering',
    depth: 'advanced',
    evidenceHint: 'Describe one reliability incident and recurrence mitigation.',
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
    evidenceHint: 'Reference a decision matrix or pilot process used.',
  },
  {
    id: 'core-governance',
    prompt: 'I can operationalize governance requirements (privacy, auditability, compliance) in delivery.',
    dimension: 'governance',
    depth: 'advanced',
    evidenceHint: 'Explain one guardrail integrated into your workflow.',
  },
  {
    id: 'core-outcome-mapping',
    prompt: 'I can define success metrics for technical initiatives and track outcomes to business KPIs.',
    dimension: 'outcome-mapping',
    depth: 'advanced',
    evidenceHint: 'List one KPI your work moved and how measured.',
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
    evidenceHint: 'Provide one example of driving alignment across teams.',
  },
  {
    id: 'core-learning',
    prompt: 'I maintain a structured weekly learning loop that turns knowledge into shippable outcomes.',
    dimension: 'learning-velocity',
    depth: 'advanced',
    evidenceHint: 'Describe your weekly review loop and one produced outcome.',
  },
];

const CAREER_MODULE_QUESTIONS = {
  'data-engineer': [
    { id: 'de-streaming', prompt: 'I can design resilient batch and streaming pipelines with predictable SLAs.', dimension: 'platform-architecture', depth: 'advanced', evidenceHint: 'Include throughput/latency target ownership.' },
    { id: 'de-contracts', prompt: 'I can enforce data contracts and schema evolution without downstream breakage.', dimension: 'data-governance', depth: 'advanced', evidenceHint: 'Reference contract versioning and change-management practice.' },
    { id: 'de-quality', prompt: 'I can implement proactive data quality monitoring and escalation playbooks.', dimension: 'data-reliability', depth: 'advanced', evidenceHint: 'Describe quality dimensions and alert thresholds.' },
    { id: 'de-cost', prompt: 'I can optimize query/storage cost while preserving reliability and performance.', dimension: 'cost-optimization', depth: 'advanced', evidenceHint: 'Mention one optimization with quantified impact.' },
    { id: 'de-orchestration', prompt: 'I can orchestrate multi-system pipelines with dependable dependency management.', dimension: 'delivery-operations', depth: 'advanced', evidenceHint: 'Reference one orchestrator workflow pattern.' },
    { id: 'de-observability', prompt: 'I can instrument lineage, metadata, and observability for cross-team trust.', dimension: 'observability', depth: 'advanced', evidenceHint: 'Name one lineage/catalog initiative you built.' },
    { id: 'de-agentic', prompt: 'I can safely automate repetitive data engineering tasks using AI agents and guardrails.', dimension: 'agentic-automation', depth: 'advanced', evidenceHint: 'Explain one AI-assisted automation and safeguards.' },
    { id: 'de-security', prompt: 'I can apply role-based access, masking, and auditing controls on data platforms.', dimension: 'platform-security', depth: 'advanced', evidenceHint: 'Mention a concrete privacy/security control implemented.' },
    { id: 'de-incident', prompt: 'I can run incident response and postmortems for pipeline failures.', dimension: 'incident-management', depth: 'advanced', evidenceHint: 'Include MTTR reduction or recurrence prevention actions.' },
    { id: 'de-reusability', prompt: 'I can define reusable platform standards/templates for engineering teams.', dimension: 'platform-standardization', depth: 'advanced', evidenceHint: 'Provide one reusable blueprint adopted by others.' },
    { id: 'de-data-modeling', prompt: 'I can design durable data models for analytics and product use cases.', dimension: 'data-modeling', depth: 'advanced', evidenceHint: 'Reference one modeling tradeoff and why chosen.' },
    { id: 'de-business-impact', prompt: 'I can map data platform improvements to business KPIs and decision quality.', dimension: 'business-impact', depth: 'advanced', evidenceHint: 'Mention one KPI improved by platform work.' },
  ],
  'software-engineer': [
    { id: 'se-architecture', prompt: 'I can design secure, scalable service boundaries and API contracts.', dimension: 'system-architecture', depth: 'advanced', evidenceHint: 'Include one architecture tradeoff you made.' },
    { id: 'se-testing', prompt: 'I can build robust tests for happy path, edge cases, and failure recovery.', dimension: 'quality-engineering', depth: 'advanced', evidenceHint: 'Reference one strategy beyond unit tests.' },
    { id: 'se-ai-coding', prompt: 'I can use AI-assisted coding while preserving maintainability and review quality.', dimension: 'ai-assisted-delivery', depth: 'advanced', evidenceHint: 'Explain your review + validation workflow.' },
    { id: 'se-cicd', prompt: 'I can operate CI/CD with observability, rollback, and release risk controls.', dimension: 'delivery-operations', depth: 'advanced', evidenceHint: 'Mention one release safety mechanism managed.' },
    { id: 'se-decomposition', prompt: 'I can decompose legacy systems into maintainable and observable components.', dimension: 'modernization', depth: 'advanced', evidenceHint: 'Share one migration path executed.' },
    { id: 'se-agentic', prompt: 'I can orchestrate tool-using AI agents in production with guardrails.', dimension: 'agentic-automation', depth: 'advanced', evidenceHint: 'Provide one agent orchestration scenario built.' },
    { id: 'se-performance', prompt: 'I can identify and remove bottlenecks using profiling data.', dimension: 'performance-optimization', depth: 'advanced', evidenceHint: 'Include one optimization with measurable impact.' },
    { id: 'se-security', prompt: 'I can embed secure defaults (authn/authz, secrets, validation) into services.', dimension: 'application-security', depth: 'advanced', evidenceHint: 'Name one security control pattern championed.' },
    { id: 'se-reliability', prompt: 'I can define and hit SLOs with practical error budgets and alerts.', dimension: 'reliability-engineering', depth: 'advanced', evidenceHint: 'Reference one SLO/alert policy in active use.' },
    { id: 'se-product', prompt: 'I can translate product goals into phased technical delivery plans.', dimension: 'product-execution', depth: 'advanced', evidenceHint: 'Share one roadmap breakdown you drove.' },
    { id: 'se-collaboration', prompt: 'I can align backend, frontend, and platform teams for end-to-end quality.', dimension: 'cross-functional-delivery', depth: 'advanced', evidenceHint: 'Describe one cross-team integration challenge resolved.' },
    { id: 'se-business-impact', prompt: 'I can link engineering output to user and business outcomes.', dimension: 'business-impact', depth: 'advanced', evidenceHint: 'Name a metric moved by engineering delivery.' },
  ],
  'data-analyst': [
    { id: 'da-metrics', prompt: 'I can define high-trust business metrics with clear ownership and guardrails.', dimension: 'metric-strategy', depth: 'advanced', evidenceHint: 'Include metric definitions and business consumers.' },
    { id: 'da-sql', prompt: 'I can write and optimize complex SQL for decision-critical questions.', dimension: 'analytical-engineering', depth: 'advanced', evidenceHint: 'Mention one optimization/query redesign outcome.' },
    { id: 'da-experiment', prompt: 'I can design experiments and interpret causality with methodological rigor.', dimension: 'experimentation', depth: 'advanced', evidenceHint: 'Provide one experiment with clear hypothesis/outcome.' },
    { id: 'da-validation', prompt: 'I can validate AI-generated insights before they influence decisions.', dimension: 'ai-insight-validation', depth: 'advanced', evidenceHint: 'Explain one validation checklist or QA protocol.' },
    { id: 'da-dashboard', prompt: 'I can build decision-grade dashboards that drive action, not vanity reporting.', dimension: 'decision-storytelling', depth: 'advanced', evidenceHint: 'Reference one dashboard tied to decisions.' },
    { id: 'da-quality', prompt: 'I can identify data quality risks and communicate confidence levels clearly.', dimension: 'data-quality', depth: 'advanced', evidenceHint: 'Provide one quality incident and mitigation approach.' },
    { id: 'da-influence', prompt: 'I can influence cross-functional roadmaps with analytical evidence.', dimension: 'stakeholder-influence', depth: 'advanced', evidenceHint: 'Share one decision changed by your analysis.' },
    { id: 'da-ambiguity', prompt: 'I can transform ambiguous asks into structured analysis plans and milestones.', dimension: 'problem-framing', depth: 'advanced', evidenceHint: 'Describe one ambiguous ask you clarified.' },
    { id: 'da-segmentation', prompt: 'I can design robust segmentation and cohort analysis with practical implications.', dimension: 'customer-analytics', depth: 'advanced', evidenceHint: 'Include one segmentation that changed strategy.' },
    { id: 'da-forecast', prompt: 'I can build forecasting models and communicate confidence/assumptions responsibly.', dimension: 'forecasting', depth: 'advanced', evidenceHint: 'Name one forecast consumed by leadership.' },
    { id: 'da-governance', prompt: 'I can align analytics outputs with governance, privacy, and compliance requirements.', dimension: 'analytics-governance', depth: 'advanced', evidenceHint: 'Mention one privacy-by-design practice.' },
    { id: 'da-business-impact', prompt: 'I can map analytics initiatives to concrete growth, retention, or efficiency outcomes.', dimension: 'business-impact', depth: 'advanced', evidenceHint: 'Share one KPI changed by your analysis.' },
  ],
  other: [
    { id: 'other-systems', prompt: 'I can build repeatable AI-enabled workflows for my core responsibilities.', dimension: 'workflow-design', depth: 'advanced', evidenceHint: 'Provide one workflow example.' },
    { id: 'other-governance', prompt: 'I can apply governance and quality controls in my AI-driven work.', dimension: 'governance', depth: 'advanced', evidenceHint: 'Mention one quality/governance checkpoint.' },
    { id: 'other-impact', prompt: 'I can connect my work to measurable business outcomes.', dimension: 'business-impact', depth: 'advanced', evidenceHint: 'State one metric influenced by your work.' },
    { id: 'other-adapt', prompt: 'I can quickly adapt to tooling and market shifts while staying productive.', dimension: 'adaptability', depth: 'advanced', evidenceHint: 'Cite one recent adaptation.' },
    { id: 'other-collab', prompt: 'I can communicate technical context effectively across non-technical teams.', dimension: 'stakeholder-communication', depth: 'advanced', evidenceHint: 'Reference one cross-team alignment effort.' },
    { id: 'other-automation', prompt: 'I can safely automate repetitive tasks using AI-assisted workflows.', dimension: 'agentic-automation', depth: 'advanced', evidenceHint: 'Include one automation use case and safeguard.' },
  ],
};

const CAREER_SCALE_GUIDE = [
  { score: 0, label: 'Not yet', description: 'No hands-on evidence yet.' },
  { score: 1, label: 'Beginner', description: 'Understand basics, need support to execute.' },
  { score: 2, label: 'Working level', description: 'Can deliver independently on scoped tasks.' },
  { score: 3, label: 'Advanced', description: 'Can lead delivery and improve team practices.' },
  { score: 4, label: 'Expert', description: 'Defines standards and mentors others.' },
];

const CAREER_ROLE_SLUGS = {
  'data-engineer': ['ai-data-engineer', 'ai-reliability-engineer', 'forward-deployed-engineer'],
  'software-engineer': ['forward-deployed-engineer', 'ai-implementation-specialist', 'ai-product-manager'],
  'data-analyst': ['data-scientist', 'ai-financial-analyst', 'ai-healthcare-analyst'],
  other: ['prompt-engineer', 'ai-product-manager', 'ai-implementation-specialist'],
};

const readCareerStore = () => read(CPK, { profiles: {} });
const writeCareerStore = (store) => write(CPK, store);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const normalizeDimension = (dimension = '') => dimension
  .split('-')
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join(' ');

const stageFromScores = (scores) => {
  if (scores.futureReadiness >= 80 && scores.automationExposure < 45) return 'lead';
  if (scores.transitionUrgency >= 70) return 'transition';
  if (scores.futureReadiness >= 55) return 'build';
  return 'foundation';
};

const generateRoadmapWeeks = (persona) => {
  const stageObjectives = {
    1: `Foundation for ${persona}: baseline, risk mapping, and learning rhythm`,
    2: `Build for ${persona}: portfolio, applied tooling, and execution`,
    3: `Transition for ${persona}: role shift and visible impact`,
    4: `Lead for ${persona}: standards, mentoring, and strategy`,
  };

  const actionTemplates = {
    1: ['Map automatable tasks', 'Study AI/agentic foundations', 'Document baseline skill gaps'],
    2: ['Build one practical project increment', 'Apply governance and quality checks', 'Share a progress summary'],
    3: ['Lead one transition initiative', 'Measure business outcomes', 'Update profile and role strategy'],
    4: ['Define standards/playbooks', 'Mentor peers', 'Align roadmap with KPI outcomes'],
  };

  const deliverableTemplates = {
    1: ['Task risk map', 'Skill baseline report', 'Weekly learning schedule'],
    2: ['Portfolio increment', 'Validation checklist', 'Stakeholder update'],
    3: ['Impact case study', 'Transition readiness score', 'Role opportunity map'],
    4: ['Team standard artifact', 'Mentoring evidence', 'Strategic roadmap brief'],
  };

  const rows = [];
  for (let week = 1; week <= 52; week += 1) {
    const stage = Math.ceil(week / 13);
    const idx = (week - 1) % 3;
    rows.push({
      week,
      stage,
      objective: stageObjectives[stage],
      action: actionTemplates[stage][idx],
      deliverable: deliverableTemplates[stage][idx],
    });
  }
  return rows;
};

const average = (values = []) => {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + Number(value || 0), 0) / values.length;
};

const computeDimensionScores = (persona, coreAnswers = [], moduleAnswers = []) => {
  const moduleBank = CAREER_MODULE_QUESTIONS[persona] || CAREER_MODULE_QUESTIONS.other;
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

  collect(CAREER_CORE_QUESTIONS, coreAnswers);
  collect(moduleBank, moduleAnswers);

  return Array.from(matrix.entries())
    .map(([dimension, row]) => ({
      dimension,
      score: Math.round(row.total / Math.max(row.count, 1)),
      label: normalizeDimension(dimension),
    }))
    .sort((a, b) => b.score - a.score);
};

const buildEvaluation = (persona, scores, coreAnswers = [], moduleAnswers = []) => {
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
};

const computeProgressSummary = (profile) => {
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

  const stageTitles = ['Foundation', 'Build', 'Transition', 'Lead'];
  const maxWeek = pulses.length ? Math.max(...pulses.map((pulse) => pulse.weekNumber)) : 0;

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
      stageProgress: stageTitles.map((title, idx) => ({ stage: idx + 1, title, coveragePct: 0, completionPct: 0, loggedWeeks: 0 })),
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

    return {
      weekNumber: pulse.weekNumber,
      completionPct: pulse.weekCompletionPct,
      readinessEstimate: clamp(Math.round((baselineReadiness * 0.6) + (weekSignal * 0.4) + (idx * 0.4)), 0, 100),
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

  const stageProgress = stageTitles.map((title, idx) => {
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
};

const computeDemandDashboard = (profiles = []) => {
  const map = new Map();
  profiles.forEach((profile) => {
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
    const row = map.get(key);
    const progress = computeProgressSummary(profile);

    row.members += 1;
    row.urgencyTotal += Number(profile?.scores?.transitionUrgency || 0);
    row.readinessTotal += Number(profile?.scores?.futureReadiness || 0);
    row.completionTotal += Number(progress.avgCompletionPct || 0);
    row.momentumTotal += Number(progress.readinessDelta || 0);
    if ((profile.weeklyPulse || []).length > 0) row.activeMembers += 1;
  });

  const personas = Array.from(map.values()).map((row) => {
    const avgUrgency = Math.round(row.urgencyTotal / Math.max(row.members, 1));
    const avgReadiness = Math.round(row.readinessTotal / Math.max(row.members, 1));
    const avgCompletion = Math.round(row.completionTotal / Math.max(row.members, 1));
    const avgMomentum = Math.round((row.momentumTotal / Math.max(row.members, 1)) * 10) / 10;
    const activeRate = Math.round((row.activeMembers / Math.max(row.members, 1)) * 100);
    const demandScore = Math.round(
      (row.members * 25)
      + (avgUrgency * 0.45)
      + (activeRate * 0.35)
      + (Math.max(0, avgMomentum) * 0.8)
      + (avgCompletion * 0.25)
    );

    return {
      persona: row.persona,
      members: row.members,
      activeMembers: row.activeMembers,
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
      profiles: profiles.length,
      activeMembers: profiles.filter((profile) => (profile.weeklyPulse || []).length > 0).length,
    },
    topPersonas: personas.slice(0, 3),
    personas,
  };
};

const normalizeLikert = (answers = []) => Math.round((Math.max(0, Math.min(4, average(answers))) / 4) * 100);

const computeAutomationExposure = (tasks = []) => {
  if (!tasks.length) return 50;
  const freq = { daily: 1.0, weekly: 0.7, monthly: 0.4 };
  const criticality = { high: 1.0, medium: 0.7, low: 0.4 };

  let totalWeight = 0;
  let weightedRisk = 0;

  tasks.forEach((task) => {
    const weight = (freq[task.frequency] || 0.7) * (criticality[task.criticality] || 0.7) * (Math.max(1, Number(task.timeSharePct || 10)) / 100);
    totalWeight += weight;
    weightedRisk += weight * Math.max(0, Math.min(100, Number(task.automationRisk || 50)));
  });

  if (!totalWeight) return 50;
  return Math.round(weightedRisk / totalWeight);
};

const recommendCareerRoles = (persona, urgency) => {
  const slugs = CAREER_ROLE_SLUGS[persona] || CAREER_ROLE_SLUGS.other;
  return slugs.map((slug, idx) => {
    const role = ROLES.find((r) => r.slug === slug);
    return {
      slug,
      title: role?.title || slug,
      confidence: Math.max(55, Math.min(95, 90 - idx * 8 - Math.round(urgency * 0.1))),
    };
  });
};

export const mockGetCareerPathForms = () => {
  const store = readCareerStore();
  const rows = Object.values(store.profiles || {});
  const byPersona = {};

  rows.forEach((profile) => {
    if (!byPersona[profile.persona]) {
      byPersona[profile.persona] = { persona: profile.persona, count: 0, urgency: 0 };
    }
    byPersona[profile.persona].count += 1;
    byPersona[profile.persona].urgency += Number(profile.scores?.transitionUrgency || 0);
  });

  const topPersonas = Object.values(byPersona)
    .map((row) => ({
      persona: row.persona,
      count: row.count,
      avgUrgency: row.count ? Math.round((row.urgency / row.count) * 10) / 10 : 0,
      demandScore: Math.round((row.count * 30 + (row.count ? row.urgency / row.count : 0)) * 10) / 10,
    }))
    .sort((a, b) => b.demandScore - a.demandScore)
    .slice(0, 3);

  return {
    personas: ['data-engineer', 'software-engineer', 'data-analyst', 'other'],
    goals: ['stay-and-evolve', 'pivot-role', 'leadership', 'freelance'],
    topPersonas,
  };
};

export const mockGetCareerPathQuiz = (persona) => ({
  persona: persona || 'other',
  mode: 'self-assessment-with-evidence',
  scale: {
    min: 0,
    max: 4,
    labels: ['Not yet', 'Beginner', 'Working level', 'Strong', 'Expert'],
  },
  answerGuide: CAREER_SCALE_GUIDE,
  coreQuestions: CAREER_CORE_QUESTIONS,
  moduleQuestions: CAREER_MODULE_QUESTIONS[persona] || CAREER_MODULE_QUESTIONS.other,
});

export const mockSubmitCareerPathIntake = (payload = {}) => {
  const store = readCareerStore();
  const sessionId = payload.sessionId || `cp-${uid()}`;
  const existing = store.profiles[sessionId] || {};

  const profile = {
    ...existing,
    sessionId,
    persona: payload.persona || existing.persona || 'other',
    currentRole: payload.currentRole || existing.currentRole || 'Professional',
    experienceYears: Number(payload.experienceYears ?? existing.experienceYears ?? 0),
    weeklyHours: Number(payload.weeklyHours ?? existing.weeklyHours ?? 6),
    goal: payload.goal || existing.goal || 'stay-and-evolve',
    fearLevel: Number(payload.fearLevel ?? existing.fearLevel ?? 3),
    confidenceLevel: Number(payload.confidenceLevel ?? existing.confidenceLevel ?? 3),
    expectations: payload.expectations || existing.expectations || '',
    tasks: Array.isArray(payload.tasks) ? payload.tasks : (existing.tasks || []),
    onboardingStatus: payload.onboardingStatus || existing.onboardingStatus || 'guest-week',
  };

  store.profiles[sessionId] = profile;
  writeCareerStore(store);
  return { sessionId, profile };
};

export const mockSubmitCareerPathQuiz = ({ sessionId, coreAnswers = [], moduleAnswers = [] } = {}) => {
  const store = readCareerStore();
  const profile = store.profiles[sessionId];
  if (!profile) return null;

  const automationExposure = computeAutomationExposure(profile.tasks || []);
  const coreScore = normalizeLikert(coreAnswers);
  const moduleScore = normalizeLikert(moduleAnswers);
  const futureReadiness = Math.round(coreScore * 0.45 + moduleScore * 0.55);
  const fearNormalized = Math.round(((Math.max(1, Math.min(5, Number(profile.fearLevel || 3))) - 1) / 4) * 100);
  const transitionUrgency = Math.round(automationExposure * 0.45 + (100 - futureReadiness) * 0.35 + fearNormalized * 0.2);
  const scores = { automationExposure, futureReadiness, transitionUrgency };

  const assignedStage = stageFromScores(scores);
  const evaluation = buildEvaluation(profile.persona, scores, coreAnswers, moduleAnswers);
  const recommendedRoles = recommendCareerRoles(profile.persona, transitionUrgency);
  const roadmapWeeks = generateRoadmapWeeks(profile.persona);

  store.profiles[sessionId] = {
    ...profile,
    coreAnswers,
    moduleAnswers,
    scores,
    evaluation,
    assignedStage,
    recommendedRoles,
    roadmapWeeks,
  };
  writeCareerStore(store);

  return {
    sessionId,
    scores,
    evaluation,
    assignedStage,
    recommendedRoles,
    roadmapWeeks,
  };
};

export const mockGetCareerPathProfile = (sessionId) => {
  const store = readCareerStore();
  return store.profiles[sessionId] || null;
};

export const mockSubmitCareerPathWeeklyPulse = ({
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
} = {}) => {
  const store = readCareerStore();
  const profile = store.profiles[sessionId];
  if (!profile) return null;

  const pulse = Array.isArray(profile.weeklyPulse) ? profile.weeklyPulse.filter((entry) => entry.weekNumber !== Number(weekNumber)) : [];
  pulse.push({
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

  store.profiles[sessionId] = {
    ...profile,
    weeklyPulse: pulse,
  };
  writeCareerStore(store);

  return { success: true, weeklyPulse: pulse };
};

export const mockGetTopCareerPersonas = (limit = 3) => {
  const dashboard = computeDemandDashboard(Object.values(readCareerStore().profiles || {}));
  return { personas: dashboard.topPersonas.slice(0, Math.max(1, Number(limit) || 3)) };
};

export const mockGetCareerPathProgress = (sessionId) => {
  const profile = mockGetCareerPathProfile(sessionId);
  if (!profile) return null;

  return {
    sessionId,
    progress: computeProgressSummary(profile),
    evaluation: profile.evaluation || null,
    assignedStage: profile.assignedStage,
    scores: profile.scores,
  };
};

export const mockGetCareerPathAdminDemand = () => {
  const profiles = Object.values(readCareerStore().profiles || {});
  return {
    generatedAt: now(),
    ...computeDemandDashboard(profiles),
  };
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
  'business-analyst': {
    label: 'Business Analyst / Junior BA',
    persona: 'other',
    baseRisk: 66,
    pivots: ['AI Product Analyst', 'Strategy Operations Analyst', 'Human-in-the-Loop Analyst'],
  },
};

const ENTRY_QUESTION_SECTIONS = {
  demographics: [
    'I understand which tasks in my current role are most likely to be automated within 1-2 years.',
    'I can map current tasks to higher-value outcomes requiring human judgment.',
    'I understand employer expectations for entry-level professionals in AI-enabled teams.',
    'I have clarity on my 6-12 month role transition objective.',
    'I can position my education/experience for AI-era roles.',
    'I can distinguish execution tasks from strategic ownership tasks.',
    'I understand AI-enabled career paths linked to my background.',
    'I know which role pathway I should prioritize first.',
  ],
  skill_self_rating: [
    'I can automate repetitive workflow steps with scripting tools.',
    'I can query and validate data for reliable decision support.',
    'I can collaborate using modern cloud/work tooling.',
    'I can write clear reusable technical documentation.',
    'I can design useful prompts and improve output quality.',
    'I can evaluate AI output and apply QA checks.',
    'I can communicate findings to non-technical stakeholders.',
    'I can structure ambiguous problems into milestones.',
    'I can collaborate with peers using feedback loops.',
    'I can connect work outcomes to measurable business impact.',
  ],
  psychometrics: [
    'I respond to AI change with curiosity rather than avoidance.',
    'I can quickly learn and apply new tools in real work.',
    'I stay resilient when priorities change unexpectedly.',
    'I switch between analytical and intuitive thinking as needed.',
    'I absorb feedback and adapt without losing momentum.',
    'I collaborate while maintaining ownership of outcomes.',
    'I can sustain a consistent learning rhythm under uncertainty.',
    'I self-correct quickly when AI output is incomplete.',
  ],
  career_interests_values: [
    'I want roles blending human judgment with AI productivity.',
    'I value creativity and strategic thinking in my role.',
    'I enjoy solving cross-functional business problems.',
    'I prefer practical project ownership over passive learning.',
    'I am motivated to build portfolio evidence regularly.',
    'I prioritize long-term growth over short-term comfort.',
    'I want to join mentor or peer learning communities.',
    'I care about ethical and responsible AI use.',
    'I am willing to commit weekly upskilling time for a year.',
    'I want to become a human-in-the-loop decision contributor.',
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
}));

const ENTRY_LEVEL_ROADMAP_TEMPLATES = {
  'junior-developer': {
    windows: {
      '3-month': ['AI-assisted coding discipline', 'Testing and review guardrails', 'Portfolio feature milestone'],
      '6-month': ['Service ownership foundations', 'Observability basics', 'Cross-team delivery artifact'],
      '12-month': ['Lead scoped modernization initiative', 'Mentor peer on QA guardrails', 'Target platform-focused role'],
    },
  },
  'it-support': {
    windows: {
      '3-month': ['Ticket automation + escalation quality', 'Cloud fundamentals', 'Incident comms drills'],
      '6-month': ['Security operations starter labs', 'Runbook standardization', 'Incident case portfolio'],
      '12-month': ['Transition into cloud/security associate track', 'Own automation dashboard', 'Mentored interviews'],
    },
  },
  default: {
    windows: {
      '3-month': ['AI literacy + workflow redesign', 'One AI-augmented project artifact', 'Weekly reflection cadence'],
      '6-month': ['Two measurable portfolio projects', 'Mentor-guided skill deepening', 'Stakeholder communication drills'],
      '12-month': ['Lead one end-to-end initiative', 'Transition to higher-value role', 'Contribute to peer learning community'],
    },
  },
};

const ENTRY_ACTIVITY_XP = {
  'daily-login': 15,
  'weekly-checkin': 30,
  'assessment-submit': 60,
  'project-milestone': 90,
  'mentor-session': 45,
};

const textArray = (rows) => (Array.isArray(rows) ? rows.map((row) => String(row || '').trim()).filter(Boolean) : []);

const computeEntryAssessment = ({ roleTrack, weeklyHours, aiAttitude, learningAgility, questionAnswers, skillRatings }) => {
  const role = ENTRY_ROLE_TRACKS[roleTrack] || ENTRY_ROLE_TRACKS['business-analyst'];
  const answers = Array.isArray(questionAnswers) ? questionAnswers : [];
  const skills = Array.isArray(skillRatings) ? skillRatings : [];

  const technical = skills.filter((row) => row.category === 'technical').map((row) => Number(row.rating || 0));
  const soft = skills.filter((row) => row.category === 'soft').map((row) => Number(row.rating || 0));
  const answerAvg = average(answers.map((row) => Number(row.score || 0)));

  const attitudePct = clamp(Math.round(((Number(aiAttitude || 3) - 1) / 4) * 100), 0, 100);
  const agilityPct = clamp(Math.round(((Number(learningAgility || 3) - 1) / 4) * 100), 0, 100);
  const skillPct = clamp(Math.round((((average(technical) * 0.6) + (average(soft) * 0.4)) / 5) * 100), 0, 100);
  const answerPct = clamp(Math.round((answerAvg / 5) * 100), 0, 100);
  const cadenceBoost = Number(weeklyHours || 0) >= 8 ? 8 : Number(weeklyHours || 0) >= 5 ? 4 : 0;

  const vulnerabilityScore = clamp(
    Math.round(role.baseRisk * 0.45 + (100 - skillPct) * 0.25 + (100 - attitudePct) * 0.15 + (100 - agilityPct) * 0.15 - cadenceBoost),
    20,
    95
  );
  const readinessScore = clamp(Math.round((100 - vulnerabilityScore) * 0.55 + answerPct * 0.2 + skillPct * 0.25), 8, 96);

  const gapSkills = [...skills]
    .sort((a, b) => Number(a.rating || 0) - Number(b.rating || 0))
    .slice(0, 3)
    .map((row) => row.skill);

  return {
    vulnerabilityScore,
    readinessScore,
    riskBand: vulnerabilityScore >= 75 ? 'high-risk' : vulnerabilityScore >= 55 ? 'moderate-risk' : 'lower-risk',
    saferPivots: role.pivots,
    skillGapPriorities: gapSkills,
  };
};

const buildEntrySkillTree = (skillRatings = []) => {
  const ratingMap = new Map((Array.isArray(skillRatings) ? skillRatings : []).map((row) => [String(row.skill || '').toLowerCase(), Number(row.rating || 0)]));
  return ENTRY_LEVEL_SKILLS.map((skill) => {
    const rating = clamp(Number(ratingMap.get(skill.skill.toLowerCase()) || 0), 0, 5);
    return {
      skill: skill.skill,
      category: skill.category,
      aiResilienceRating: skill.aiResilienceRating,
      rating,
      status: rating >= 4 ? 'acquired' : rating >= 3 ? 'in-progress' : 'next',
      xpTarget: skill.aiResilienceRating >= 85 ? 220 : skill.aiResilienceRating >= 75 ? 180 : 140,
    };
  });
};

const buildEntryProgress = ({ existingProgress = {}, questionAnswers = [], skillTree = [], readinessScore = 0, leaderboardOptIn = false }) => {
  const acquired = skillTree.filter((node) => node.status === 'acquired').length;
  const inProgress = skillTree.filter((node) => node.status === 'in-progress').length;
  const baselineXp = Math.round(questionAnswers.length * 8 + acquired * 55 + inProgress * 25);
  const xp = Math.max(Number(existingProgress.xp || 0), baselineXp);
  const level = Math.max(1, Math.floor(xp / 150) + 1);

  const badges = new Map((Array.isArray(existingProgress.badges) ? existingProgress.badges : []).map((badge) => [badge.key, badge]));
  if (acquired >= 3) badges.set('ai-resilient-coder', { key: 'ai-resilient-coder', label: 'AI-Resilient Coder', earnedAt: now() });
  if ((skillTree.find((node) => node.skill === 'Prompt Engineering')?.rating || 0) >= 4) {
    badges.set('prompt-pro', { key: 'prompt-pro', label: 'Prompt Pro', earnedAt: now() });
  }
  if ((skillTree.find((node) => node.skill === 'Ethical AI & Governance')?.rating || 0) >= 4) {
    badges.set('ethical-ai-advocate', { key: 'ethical-ai-advocate', label: 'Ethical AI Advocate', earnedAt: now() });
  }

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
    updatedAt: now(),
  };
};

const computeEntryProgressSummary = (entryLevel = {}) => {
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
};

const applyEntryActivity = (progress = {}, activityType = 'weekly-checkin', points) => {
  const awarded = Number.isFinite(Number(points)) ? Number(points) : Number(ENTRY_ACTIVITY_XP[activityType] || 20);
  const today = now().slice(0, 10);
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
  if (streakDays >= 7) badges.set('streak-starter', { key: 'streak-starter', label: 'Streak Starter', earnedAt: now() });

  return {
    ...progress,
    xp,
    level,
    streakDays,
    bestStreakDays,
    badges: Array.from(badges.values()),
    lastActiveDate: today,
    updatedAt: now(),
  };
};

export const mockGetEntryLevelContent = () => ({
  roleTracks: ENTRY_ROLE_TRACKS,
  assessment: {
    totalQuestions: ENTRY_LEVEL_QUESTION_BANK.length,
    sections: Object.entries(ENTRY_QUESTION_SECTIONS).map(([id, prompts]) => ({ id, count: prompts.length })),
    questions: ENTRY_LEVEL_QUESTION_BANK,
  },
  skillDatabase: ENTRY_LEVEL_SKILLS,
  projectBriefs: ENTRY_LEVEL_PROJECT_BRIEFS,
  roadmapTemplates: ENTRY_LEVEL_ROADMAP_TEMPLATES,
  gamification: {
    badges: [
      { key: 'ai-resilient-coder', label: 'AI-Resilient Coder' },
      { key: 'prompt-pro', label: 'Prompt Pro' },
      { key: 'ethical-ai-advocate', label: 'Ethical AI Advocate' },
      { key: 'streak-starter', label: 'Streak Starter' },
      { key: 'portfolio-producer', label: 'Portfolio Producer' },
    ],
    activities: ENTRY_ACTIVITY_XP,
  },
});

export const mockSubmitEntryLevelIntake = (payload = {}) => {
  const store = readCareerStore();
  const sessionId = payload.sessionId || `entry-${uid()}`;
  const existing = store.profiles[sessionId] || {};

  const roleTrack = payload.roleTrack || 'business-analyst';
  const roleConfig = ENTRY_ROLE_TRACKS[roleTrack] || ENTRY_ROLE_TRACKS['business-analyst'];
  const currentRole = payload.currentRole || roleConfig.label;

  const answersById = new Map(ENTRY_LEVEL_QUESTION_BANK.map((question) => [question.id, question]));
  const questionAnswers = (Array.isArray(payload.questionAnswers) ? payload.questionAnswers : [])
    .map((row) => {
      const question = answersById.get(String(row?.questionId || row?.id || '').trim());
      if (!question) return null;
      return {
        questionId: question.id,
        section: question.section,
        score: clamp(Number(row?.score ?? row?.value ?? 3), 1, 5),
        answer: row?.answer ?? null,
      };
    })
    .filter(Boolean);

  const incomingRatings = Array.isArray(payload.skillRatings) ? payload.skillRatings : [];
  const skillRatings = ENTRY_LEVEL_SKILLS.map((skill) => {
    const hit = incomingRatings.find((row) => String(row?.skill || '').toLowerCase() === skill.skill.toLowerCase());
    return {
      skill: skill.skill,
      category: skill.category,
      rating: clamp(Number(hit?.rating ?? 3), 0, 5),
    };
  });

  const assessment = computeEntryAssessment({
    roleTrack,
    weeklyHours: Number(payload.weeklyHours || 6),
    aiAttitude: Number(payload.aiAttitude || 3),
    learningAgility: Number(payload.learningAgility || 3),
    questionAnswers,
    skillRatings,
  });

  const skillTree = buildEntrySkillTree(skillRatings);
  const progress = buildEntryProgress({
    existingProgress: existing.entryLevel?.progress || {},
    questionAnswers,
    skillTree,
    readinessScore: assessment.readinessScore,
    leaderboardOptIn: Boolean(payload.leaderboardOptIn),
  });

  const entryLevel = {
    ...(existing.entryLevel || {}),
    demographics: {
      roleTrack,
      currentRole,
      yearsExperience: Number(payload.yearsExperience || 0),
      educationLevel: payload.educationLevel || 'undergraduate',
      targetRole: payload.targetRole || roleConfig.pivots[0] || '',
    },
    psychometrics: {
      aiAttitude: clamp(Number(payload.aiAttitude || 3), 1, 5),
      learningAgility: clamp(Number(payload.learningAgility || 3), 1, 5),
      problemSolvingStyle: payload.problemSolvingStyle || 'balanced',
      collaborationPreference: payload.collaborationPreference || 'team-oriented',
    },
    interests: textArray(payload.interests),
    values: textArray(payload.values),
    weeklyHours: Number(payload.weeklyHours || 6),
    roadmapWindow: ['3-month', '6-month', '12-month'].includes(payload.roadmapWindow) ? payload.roadmapWindow : '3-month',
    questionAnswers,
    skillRatings,
    assessmentSummary: assessment,
    skillTree,
    roadmapTemplate: ENTRY_LEVEL_ROADMAP_TEMPLATES[roleTrack] || ENTRY_LEVEL_ROADMAP_TEMPLATES.default,
    progress,
    completedProjectIds: Array.isArray(existing.entryLevel?.completedProjectIds) ? existing.entryLevel.completedProjectIds : [],
    activityLog: Array.isArray(existing.entryLevel?.activityLog) ? existing.entryLevel.activityLog : [],
    updatedAt: now(),
  };

  store.profiles[sessionId] = {
    ...existing,
    sessionId,
    persona: roleConfig.persona || existing.persona || 'other',
    currentRole,
    experienceYears: Number(payload.yearsExperience ?? existing.experienceYears ?? 0),
    weeklyHours: Number(payload.weeklyHours ?? existing.weeklyHours ?? 6),
    goal: existing.goal || 'pivot-role',
    fearLevel: Number(existing.fearLevel ?? 3),
    confidenceLevel: Number(existing.confidenceLevel ?? 3),
    onboardingStatus: payload.onboardingStatus || existing.onboardingStatus || 'guest-week',
    entryLevel,
  };

  writeCareerStore(store);
  return {
    sessionId,
    entryLevel,
    assessment,
    progress: computeEntryProgressSummary(entryLevel),
  };
};

export const mockGetEntryLevelProfile = (sessionId) => {
  const profile = readCareerStore().profiles?.[sessionId];
  if (!profile) return null;
  return {
    sessionId,
    entryLevel: profile.entryLevel || null,
    persona: profile.persona,
    currentRole: profile.currentRole,
  };
};

export const mockGetEntryLevelProgress = (sessionId) => {
  const profile = readCareerStore().profiles?.[sessionId];
  if (!profile) return null;
  const entryLevel = profile.entryLevel || {};
  return {
    sessionId,
    progress: computeEntryProgressSummary(entryLevel),
    assessment: entryLevel.assessmentSummary || null,
    roadmapTemplate: entryLevel.roadmapTemplate || ENTRY_LEVEL_ROADMAP_TEMPLATES.default,
    leaderboardOptIn: Boolean(entryLevel?.progress?.leaderboardOptIn),
  };
};

export const mockSubmitEntryLevelActivity = ({ sessionId, activityType = 'weekly-checkin', points, note = '', projectId, leaderboardOptIn } = {}) => {
  const store = readCareerStore();
  const profile = store.profiles?.[sessionId];
  if (!profile) return null;

  const entryLevel = profile.entryLevel || {};
  entryLevel.progress = applyEntryActivity(entryLevel.progress || {}, activityType, points);
  if (leaderboardOptIn !== undefined) {
    entryLevel.progress.leaderboardOptIn = Boolean(leaderboardOptIn);
  }

  const awarded = Number.isFinite(Number(points)) ? Number(points) : Number(ENTRY_ACTIVITY_XP[activityType] || 20);
  const activityLog = Array.isArray(entryLevel.activityLog) ? entryLevel.activityLog : [];
  activityLog.push({ at: now(), activityType, pointsAwarded: awarded, note, projectId: projectId || null });
  entryLevel.activityLog = activityLog.slice(-150);

  const completedProjects = Array.isArray(entryLevel.completedProjectIds) ? entryLevel.completedProjectIds : [];
  if (projectId) {
    completedProjects.push(projectId);
    entryLevel.completedProjectIds = Array.from(new Set(completedProjects));
  }

  if ((entryLevel.completedProjectIds || []).length >= 3) {
    const badges = new Map((entryLevel.progress.badges || []).map((badge) => [badge.key, badge]));
    badges.set('portfolio-producer', { key: 'portfolio-producer', label: 'Portfolio Producer', earnedAt: now() });
    entryLevel.progress.badges = Array.from(badges.values());
  }

  entryLevel.updatedAt = now();
  store.profiles[sessionId] = {
    ...profile,
    entryLevel,
  };
  writeCareerStore(store);

  return {
    success: true,
    sessionId,
    progress: computeEntryProgressSummary(entryLevel),
    entryLevelProgress: entryLevel.progress,
  };
};

export const mockGetEntryLevelLeaderboard = ({ roleTrack = '', limit = 10 } = {}) => {
  const rows = Object.values(readCareerStore().profiles || {})
    .filter((profile) => Boolean(profile?.entryLevel?.progress?.leaderboardOptIn));

  const filtered = rows.filter((profile) => {
    if (!roleTrack) return true;
    return profile?.entryLevel?.demographics?.roleTrack === roleTrack;
  });

  const leaderboard = filtered
    .map((profile) => ({
      sessionId: profile.sessionId,
      currentRole: profile.currentRole,
      roleTrack: profile?.entryLevel?.demographics?.roleTrack || 'unspecified',
      xp: Number(profile?.entryLevel?.progress?.xp || 0),
      level: Number(profile?.entryLevel?.progress?.level || 1),
      streakDays: Number(profile?.entryLevel?.progress?.streakDays || 0),
      badgeCount: Array.isArray(profile?.entryLevel?.progress?.badges) ? profile.entryLevel.progress.badges.length : 0,
    }))
    .sort((a, b) => b.xp - a.xp || b.level - a.level || b.streakDays - a.streakDays)
    .slice(0, Math.max(3, Math.min(50, Number(limit) || 10)))
    .map((row, idx) => ({ ...row, rank: idx + 1 }));

  return {
    generatedAt: now(),
    roleTrack: roleTrack || 'all',
    totalOptedIn: filtered.length,
    leaderboard,
  };
};
