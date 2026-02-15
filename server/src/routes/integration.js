const express = require('express');
const Role = require('../models/Role');
const UserRoleProgress = require('../models/UserRoleProgress');
const { authMiddleware, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// GET /api/integration/skill-gap/:roleSlug – Skill Gap Analysis integration
router.get('/skill-gap/:roleSlug', requireAuth, async (req, res, next) => {
  try {
    const role = await Role.findOne({ slug: req.params.roleSlug }).lean();
    if (!role) return res.status(404).json({ error: 'Role not found' });

    const progress = await UserRoleProgress.findOne({ userId: req.user.userId }).lean();
    const latestQuiz = progress?.quizResults
      ?.filter(q => q.roleId.toString() === role._id.toString())
      ?.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))[0];

    if (!latestQuiz) {
      return res.json({
        roleTitle: role.title,
        hasAssessment: false,
        message: 'Take the quiz first to get your skill gap analysis',
        requiredSkills: role.skills.map(s => ({
          name: s.name,
          category: s.category,
          requiredLevel: s.level,
          importance: s.importance,
        })),
      });
    }

    const gapReport = {
      roleTitle: role.title,
      hasAssessment: true,
      overallMatch: latestQuiz.overallMatch,
      assessedAt: latestQuiz.completedAt,
      skillBreakdown: latestQuiz.scores.map(s => {
        const roleSkill = role.skills.find(rs =>
          rs.name.toLowerCase() === s.skillArea.toLowerCase() ||
          rs.category.toLowerCase() === s.skillArea.toLowerCase()
        );
        return {
          skillArea: s.skillArea,
          currentScore: s.score,
          maxScore: s.maxScore,
          matchPercent: s.maxScore > 0 ? Math.round((s.score / s.maxScore) * 100) : 0,
          importance: roleSkill?.importance || 5,
          level: roleSkill?.level || 'intermediate',
        };
      }),
      gaps: latestQuiz.gaps,
      recommendations: latestQuiz.gaps.map(g => ({
        skill: g.skill,
        priority: g.gap > 6 ? 'critical' : g.gap > 4 ? 'high' : 'medium',
        suggestedResources: role.pathway
          ?.filter(p => p.skills?.some(s => s.toLowerCase().includes(g.skill.toLowerCase())))
          ?.flatMap(p => p.resources) || [],
      })),
    };

    res.json(gapReport);
  } catch (err) { next(err); }
});

// GET /api/integration/growth-plan – Personalized Growth Engine integration
router.get('/growth-plan', requireAuth, async (req, res, next) => {
  try {
    const progress = await UserRoleProgress.findOne({ userId: req.user.userId }).lean();
    if (!progress?.quizResults?.length) {
      return res.json({ hasData: false, message: 'Complete role quizzes to get personalized recommendations' });
    }

    // Aggregate across all quiz results for role recommendations
    const roleIds = [...new Set(progress.quizResults.map(q => q.roleId.toString()))];
    const roles = await Role.find({ _id: { $in: roleIds } }).lean();

    const roleRecommendations = roles.map(role => {
      const quizzes = progress.quizResults
        .filter(q => q.roleId.toString() === role._id.toString())
        .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
      const latest = quizzes[0];
      return {
        roleId: role._id,
        roleTitle: role.title,
        roleSlug: role.slug,
        domain: role.domain,
        matchScore: latest.overallMatch,
        gapCount: latest.gaps?.length || 0,
        demandLevel: role.demandLevel,
        growthOutlook: role.growthOutlook,
        priority: latest.overallMatch >= 70 ? 'good-fit' : latest.overallMatch >= 40 ? 'development-needed' : 'significant-gap',
      };
    }).sort((a, b) => b.matchScore - a.matchScore);

    // Aggregate all gaps to find common skill development areas
    const allGaps = progress.quizResults.flatMap(q => q.gaps || []);
    const gapFrequency = {};
    allGaps.forEach(g => {
      gapFrequency[g.skill] = (gapFrequency[g.skill] || 0) + 1;
    });
    const prioritySkills = Object.entries(gapFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([skill, count]) => ({ skill, frequency: count }));

    res.json({
      hasData: true,
      roleRecommendations,
      prioritySkills,
      savedRoadmapsCount: progress.savedRoadmaps?.length || 0,
      lastActivity: progress.lastActivity,
    });
  } catch (err) { next(err); }
});

// GET /api/integration/career-trends – Career Trend Forecasting integration
router.get('/career-trends', async (req, res, next) => {
  try {
    const trendData = await Role.aggregate([
      {
        $group: {
          _id: '$domain',
          roles: { $push: { title: '$title', slug: '$slug', demand: '$demandLevel', growth: '$growthOutlook', risk: '$automationRisk' } },
          avgDemand: { $sum: { $cond: [{ $eq: ['$demandLevel', 'very-high'] }, 4, { $cond: [{ $eq: ['$demandLevel', 'high'] }, 3, { $cond: [{ $eq: ['$demandLevel', 'moderate'] }, 2, 1] }] }] } },
          count: { $sum: 1 },
        },
      },
      { $sort: { avgDemand: -1 } },
    ]);

    const emergingRoles = await Role.find({ growthOutlook: 'rapid-growth', demandLevel: { $in: ['high', 'very-high'] } })
      .select('title slug domain demandLevel growthOutlook')
      .limit(10)
      .lean();

    const atRiskRoles = await Role.find({ automationRisk: 'high' })
      .select('title slug domain automationRisk')
      .lean();

    res.json({ domainTrends: trendData, emergingRoles, atRiskRoles });
  } catch (err) { next(err); }
});

// GET /api/integration/job-vulnerability – Job Vulnerability Assessment integration
router.get('/job-vulnerability', requireAuth, async (req, res, next) => {
  try {
    const { currentRole } = req.query;
    const progress = await UserRoleProgress.findOne({ userId: req.user.userId }).lean();

    let vulnerability = null;
    if (currentRole) {
      const role = await Role.findOne({ slug: currentRole }).lean();
      if (role) {
        vulnerability = {
          role: role.title,
          automationRisk: role.automationRisk,
          demandLevel: role.demandLevel,
          growthOutlook: role.growthOutlook,
          riskFactors: [],
        };
        if (role.automationRisk === 'high') vulnerability.riskFactors.push('High automation risk');
        if (role.demandLevel === 'low') vulnerability.riskFactors.push('Low market demand');
        if (role.growthOutlook === 'declining') vulnerability.riskFactors.push('Declining growth outlook');
      }
    }

    // Suggest pivot roles
    const pivotRoles = await Role.find({
      automationRisk: { $ne: 'high' },
      growthOutlook: { $in: ['growing', 'rapid-growth'] },
      demandLevel: { $in: ['high', 'very-high'] },
    })
      .select('title slug domain demandLevel growthOutlook automationRisk shortDescription')
      .sort({ viewCount: -1 })
      .limit(5)
      .lean();

    res.json({
      currentRoleAssessment: vulnerability,
      suggestedPivotRoles: pivotRoles,
      userProgressAvailable: !!progress?.quizResults?.length,
    });
  } catch (err) { next(err); }
});

module.exports = router;
