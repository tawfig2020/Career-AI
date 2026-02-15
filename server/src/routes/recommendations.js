const express = require('express');
const Role = require('../models/Role');
const UserRoleProgress = require('../models/UserRoleProgress');
const { authMiddleware, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// ============================================================
// LLM-Ready AI Recommendation Engine
// ============================================================
// This engine uses a scoring algorithm that mirrors how an LLM
// would evaluate career fit. When an LLM API (e.g. OpenAI) is
// configured, it can be used to enhance recommendations with
// natural language explanations and personalized advice.
// ============================================================

const WEIGHTS = {
  quizMatch: 0.35,
  skillOverlap: 0.25,
  demandLevel: 0.15,
  growthOutlook: 0.15,
  automationSafety: 0.10,
};

const DEMAND_SCORES = { 'very-high': 10, 'high': 8, 'moderate': 5, 'low': 2 };
const GROWTH_SCORES = { 'rapid-growth': 10, 'growing': 7, 'stable': 4, 'declining': 1 };
const RISK_SCORES = { 'low': 10, 'moderate': 5, 'high': 1 };

function computeRoleScore(role, userSkills, quizMatch) {
  // Quiz match component
  const quizScore = (quizMatch || 50) / 10;

  // Skill overlap component
  const userSkillNames = (userSkills || []).map(s => s.toLowerCase());
  const roleSkillNames = role.skills.map(s => s.name.toLowerCase());
  const overlap = roleSkillNames.filter(s => userSkillNames.some(us => s.includes(us) || us.includes(s)));
  const skillScore = roleSkillNames.length > 0 ? (overlap.length / roleSkillNames.length) * 10 : 5;

  // Market signals
  const demandScore = DEMAND_SCORES[role.demandLevel] || 5;
  const growthScore = GROWTH_SCORES[role.growthOutlook] || 5;
  const safetyScore = RISK_SCORES[role.automationRisk] || 5;

  const weighted =
    quizScore * WEIGHTS.quizMatch +
    skillScore * WEIGHTS.skillOverlap +
    demandScore * WEIGHTS.demandLevel +
    growthScore * WEIGHTS.growthOutlook +
    safetyScore * WEIGHTS.automationSafety;

  return Math.round(weighted * 10); // 0-100
}

function generateInsights(role, score, gaps) {
  const insights = [];

  if (score >= 75) {
    insights.push({ type: 'strength', text: `Strong match for ${role.title} – your skills align well with requirements.` });
  } else if (score >= 50) {
    insights.push({ type: 'opportunity', text: `Good potential for ${role.title} with some skill development needed.` });
  } else {
    insights.push({ type: 'growth', text: `${role.title} requires significant upskilling but offers strong career potential.` });
  }

  if (role.demandLevel === 'very-high') {
    insights.push({ type: 'market', text: 'Very high market demand – employers are actively hiring for this role.' });
  }
  if (role.growthOutlook === 'rapid-growth') {
    insights.push({ type: 'trend', text: 'Rapid growth expected – this role is projected to expand significantly.' });
  }
  if (role.automationRisk === 'low') {
    insights.push({ type: 'safety', text: 'Low automation risk – this role is resilient to AI displacement.' });
  }
  if (role.automationRisk === 'high') {
    insights.push({ type: 'warning', text: 'High automation risk – consider upskilling toward adjacent roles.' });
  }
  if (gaps && gaps.length > 0) {
    const topGaps = gaps.slice(0, 3).map(g => g.skill).join(', ');
    insights.push({ type: 'action', text: `Priority skills to develop: ${topGaps}` });
  }

  return insights;
}

function buildLLMPrompt(user, roles, quizResults) {
  // This generates a prompt that can be sent to an LLM API for enhanced recommendations
  const quizSummary = quizResults.map(q => {
    const role = roles.find(r => r._id.toString() === q.roleId.toString());
    return `- ${role?.title || 'Unknown'}: ${q.overallMatch}% match, gaps: ${(q.gaps || []).map(g => g.skill).join(', ')}`;
  }).join('\n');

  return {
    system: `You are an AI career advisor for the CareerAI platform. You help professionals navigate AI career transitions. Be specific, actionable, and encouraging. Reference actual role data and learning resources.`,
    user: `Based on the following assessment results for user "${user.name}", provide personalized career recommendations:

Assessment Results:
${quizSummary}

Available AI Roles: ${roles.map(r => `${r.title} (${r.domain}, demand: ${r.demandLevel}, growth: ${r.growthOutlook})`).join('; ')}

Please provide:
1. Top 3 recommended roles with reasoning
2. Priority skills to develop (top 5)
3. Suggested 90-day action plan
4. Risk factors to consider
5. Long-term career trajectory advice`,
    model: 'gpt-4',
    temperature: 0.7,
    max_tokens: 1500,
  };
}

// GET /api/recommendations – Get personalized AI role recommendations
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const progress = await UserRoleProgress.findOne({ userId: req.user.userId }).lean();
    const allRoles = await Role.find({}).lean();

    // Extract user skills from quiz results
    const userSkills = [];
    const quizMatchMap = {};

    if (progress?.quizResults?.length) {
      progress.quizResults.forEach(q => {
        quizMatchMap[q.roleId.toString()] = q.overallMatch;
        (q.scores || []).forEach(s => {
          if (s.score > 5) userSkills.push(s.skillArea);
        });
      });
    }

    // Score and rank all roles
    const recommendations = allRoles.map(role => {
      const quizMatch = quizMatchMap[role._id.toString()];
      const score = computeRoleScore(role, userSkills, quizMatch);

      const quizResult = progress?.quizResults?.find(q => q.roleId.toString() === role._id.toString());
      const gaps = quizResult?.gaps || [];
      const insights = generateInsights(role, score, gaps);

      return {
        roleId: role._id,
        title: role.title,
        slug: role.slug,
        domain: role.domain,
        seniority: role.seniority,
        shortDescription: role.shortDescription,
        score,
        quizTaken: !!quizMatch,
        quizMatch: quizMatch || null,
        demandLevel: role.demandLevel,
        growthOutlook: role.growthOutlook,
        automationRisk: role.automationRisk,
        salaryRange: role.salaryRange,
        topSkills: role.skills.slice(0, 4).map(s => s.name),
        gapCount: gaps.length,
        insights,
        pathwaySteps: role.pathway?.length || 0,
        estimatedWeeks: role.pathway?.reduce((sum, p) => sum + (p.durationWeeks || 0), 0) || 0,
      };
    }).sort((a, b) => b.score - a.score);

    // Build LLM prompt (ready for API call when configured)
    const llmPrompt = progress?.quizResults?.length
      ? buildLLMPrompt(req.user, allRoles, progress.quizResults)
      : null;

    // Aggregate domain-level insights
    const domainInsights = {};
    recommendations.forEach(r => {
      if (!domainInsights[r.domain]) {
        domainInsights[r.domain] = { domain: r.domain, roles: [], avgScore: 0, topRole: null };
      }
      domainInsights[r.domain].roles.push(r.title);
      domainInsights[r.domain].avgScore += r.score;
    });
    Object.values(domainInsights).forEach(d => {
      d.avgScore = Math.round(d.avgScore / d.roles.length);
      d.topRole = recommendations.find(r => r.domain === d.domain)?.title;
    });

    res.json({
      recommendations: recommendations.slice(0, 10),
      allRanked: recommendations,
      domainInsights: Object.values(domainInsights).sort((a, b) => b.avgScore - a.avgScore),
      meta: {
        totalRoles: allRoles.length,
        quizzesTaken: progress?.quizResults?.length || 0,
        hasPersonalization: !!progress?.quizResults?.length,
        llmReady: !!llmPrompt,
        llmPrompt: llmPrompt,
      },
    });
  } catch (err) { next(err); }
});

// GET /api/recommendations/role/:slug – Detailed recommendation for a specific role
router.get('/role/:slug', requireAuth, async (req, res, next) => {
  try {
    const role = await Role.findOne({ slug: req.params.slug }).lean();
    if (!role) return res.status(404).json({ error: 'Role not found' });

    const progress = await UserRoleProgress.findOne({ userId: req.user.userId }).lean();
    const quizResult = progress?.quizResults?.find(q => q.roleId.toString() === role._id.toString());

    const userSkills = [];
    if (progress?.quizResults?.length) {
      progress.quizResults.forEach(q => {
        (q.scores || []).forEach(s => { if (s.score > 5) userSkills.push(s.skillArea); });
      });
    }

    const score = computeRoleScore(role, userSkills, quizResult?.overallMatch);
    const gaps = quizResult?.gaps || [];
    const insights = generateInsights(role, score, gaps);

    // Find recommended learning resources based on gaps
    const priorityResources = [];
    if (gaps.length > 0) {
      gaps.forEach(gap => {
        const step = role.pathway?.find(p => p.skills?.some(s =>
          s.toLowerCase().includes(gap.skill.toLowerCase())
        ));
        if (step) {
          priorityResources.push({
            skill: gap.skill,
            gap: gap.gap,
            resources: step.resources,
            durationWeeks: step.durationWeeks,
          });
        }
      });
    }

    // Find related roles with their scores
    let relatedRecommendations = [];
    if (role.relatedRoles?.length) {
      const relatedRoles = await Role.find({ _id: { $in: role.relatedRoles } }).lean();
      relatedRecommendations = relatedRoles.map(r => ({
        title: r.title,
        slug: r.slug,
        domain: r.domain,
        score: computeRoleScore(r, userSkills, null),
        demandLevel: r.demandLevel,
      })).sort((a, b) => b.score - a.score);
    }

    res.json({
      role: {
        title: role.title,
        slug: role.slug,
        domain: role.domain,
        description: role.description,
        seniority: role.seniority,
        salaryRange: role.salaryRange,
        demandLevel: role.demandLevel,
        growthOutlook: role.growthOutlook,
        automationRisk: role.automationRisk,
      },
      recommendation: {
        score,
        quizTaken: !!quizResult,
        quizMatch: quizResult?.overallMatch || null,
        insights,
        priorityResources,
        estimatedWeeks: role.pathway?.reduce((sum, p) => sum + (p.durationWeeks || 0), 0) || 0,
      },
      relatedRecommendations,
    });
  } catch (err) { next(err); }
});

module.exports = router;
