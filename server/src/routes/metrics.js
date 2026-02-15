const express = require('express');
const Role = require('../models/Role');
const UserRoleProgress = require('../models/UserRoleProgress');
const AnalyticsEvent = require('../models/AnalyticsEvent');
const { authMiddleware, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// ============================================================
// Success Metrics & KPI Tracking
// ============================================================

// GET /api/metrics/kpi – Platform-wide KPIs
router.get('/kpi', async (req, res, next) => {
  try {
    const [totalRoles, totalUsers, totalEvents] = await Promise.all([
      Role.countDocuments(),
      UserRoleProgress.countDocuments(),
      AnalyticsEvent.countDocuments(),
    ]);

    const quizCompletions = await UserRoleProgress.aggregate([
      { $project: { quizCount: { $size: { $ifNull: ['$quizResults', []] } } } },
      { $group: { _id: null, total: { $sum: '$quizCount' }, avg: { $avg: '$quizCount' } } },
    ]);

    const roadmapStats = await UserRoleProgress.aggregate([
      { $project: { roadmapCount: { $size: { $ifNull: ['$savedRoadmaps', []] } } } },
      { $group: { _id: null, total: { $sum: '$roadmapCount' }, avg: { $avg: '$roadmapCount' } } },
    ]);

    // Average quiz match score across all users
    const matchScores = await UserRoleProgress.aggregate([
      { $unwind: '$quizResults' },
      { $group: { _id: null, avgMatch: { $avg: '$quizResults.overallMatch' }, count: { $sum: 1 } } },
    ]);

    // Most popular roles (by quiz completions)
    const popularRoles = await UserRoleProgress.aggregate([
      { $unwind: '$quizResults' },
      { $group: { _id: '$quizResults.roleId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'roles',
          localField: '_id',
          foreignField: '_id',
          as: 'role',
        },
      },
      { $unwind: '$role' },
      { $project: { title: '$role.title', slug: '$role.slug', domain: '$role.domain', count: 1 } },
    ]);

    // Engagement funnel
    const totalVisitors = await AnalyticsEvent.distinct('userId');
    const quizStarters = await AnalyticsEvent.distinct('userId', { event: 'quiz_start' });
    const quizCompleters = await AnalyticsEvent.distinct('userId', { event: 'quiz_complete' });
    const roadmapGenerators = await AnalyticsEvent.distinct('userId', { event: 'roadmap_generate' });

    res.json({
      platform: {
        totalRoles,
        totalUsers,
        totalEvents,
        totalQuizCompletions: quizCompletions[0]?.total || 0,
        totalRoadmaps: roadmapStats[0]?.total || 0,
        avgQuizzesPerUser: Math.round((quizCompletions[0]?.avg || 0) * 10) / 10,
        avgRoadmapsPerUser: Math.round((roadmapStats[0]?.avg || 0) * 10) / 10,
        avgMatchScore: Math.round(matchScores[0]?.avgMatch || 0),
      },
      popularRoles,
      engagementFunnel: {
        visitors: totalVisitors.length,
        quizStarters: quizStarters.length,
        quizCompleters: quizCompleters.length,
        roadmapGenerators: roadmapGenerators.length,
        quizStartRate: totalVisitors.length > 0
          ? Math.round((quizStarters.length / totalVisitors.length) * 100) : 0,
        quizCompleteRate: quizStarters.length > 0
          ? Math.round((quizCompleters.length / quizStarters.length) * 100) : 0,
        roadmapConversionRate: quizCompleters.length > 0
          ? Math.round((roadmapGenerators.length / quizCompleters.length) * 100) : 0,
      },
    });
  } catch (err) { next(err); }
});

// GET /api/metrics/user – Individual user metrics
router.get('/user', requireAuth, async (req, res, next) => {
  try {
    const progress = await UserRoleProgress.findOne({ userId: req.user.userId }).lean();

    if (!progress) {
      return res.json({
        hasData: false,
        message: 'Start exploring roles and taking quizzes to see your metrics.',
        metrics: {
          rolesExplored: 0,
          quizzesCompleted: 0,
          averageMatch: 0,
          roadmapsGenerated: 0,
          stepsCompleted: 0,
          totalSteps: 0,
          completionRate: 0,
          topDomain: null,
          streakDays: 0,
          skillsAssessed: 0,
          strongSkills: [],
          gapSkills: [],
        },
      });
    }

    const quizResults = progress.quizResults || [];
    const savedRoadmaps = progress.savedRoadmaps || [];

    // Calculate metrics
    const avgMatch = quizResults.length > 0
      ? Math.round(quizResults.reduce((sum, q) => sum + q.overallMatch, 0) / quizResults.length)
      : 0;

    // Count completed roadmap steps
    let totalSteps = 0;
    let completedSteps = 0;
    savedRoadmaps.forEach(rm => {
      const steps = rm.steps || [];
      totalSteps += steps.length;
      completedSteps += steps.filter(s => s.completed).length;
    });

    // Identify strong skills and gaps
    const skillScores = {};
    quizResults.forEach(q => {
      (q.scores || []).forEach(s => {
        if (!skillScores[s.skillArea]) {
          skillScores[s.skillArea] = { total: 0, max: 0, count: 0 };
        }
        skillScores[s.skillArea].total += s.score;
        skillScores[s.skillArea].max += s.maxScore;
        skillScores[s.skillArea].count += 1;
      });
    });

    const skillEntries = Object.entries(skillScores).map(([skill, data]) => ({
      skill,
      avgPercent: data.max > 0 ? Math.round((data.total / data.max) * 100) : 0,
    })).sort((a, b) => b.avgPercent - a.avgPercent);

    const strongSkills = skillEntries.filter(s => s.avgPercent >= 70).slice(0, 5);
    const gapSkills = skillEntries.filter(s => s.avgPercent < 50).slice(0, 5);

    // Domain distribution
    const domainCounts = {};
    for (const q of quizResults) {
      const role = await Role.findById(q.roleId).select('domain').lean();
      if (role) domainCounts[role.domain] = (domainCounts[role.domain] || 0) + 1;
    }
    const topDomain = Object.entries(domainCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

    res.json({
      hasData: true,
      metrics: {
        rolesExplored: quizResults.length,
        quizzesCompleted: quizResults.length,
        averageMatch: avgMatch,
        roadmapsGenerated: savedRoadmaps.length,
        stepsCompleted: completedSteps,
        totalSteps,
        completionRate: totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0,
        topDomain,
        skillsAssessed: Object.keys(skillScores).length,
        strongSkills,
        gapSkills,
        lastActivity: progress.lastActivity,
      },
      quizHistory: quizResults.map(q => ({
        roleId: q.roleId,
        overallMatch: q.overallMatch,
        completedAt: q.completedAt,
        gapCount: q.gaps?.length || 0,
      })),
    });
  } catch (err) { next(err); }
});

// GET /api/metrics/risk-mitigation – Risk mitigation recommendations
router.get('/risk-mitigation', requireAuth, async (req, res, next) => {
  try {
    const progress = await UserRoleProgress.findOne({ userId: req.user.userId }).lean();

    // Get high-risk roles and safe alternatives
    const highRiskRoles = await Role.find({ automationRisk: 'high' })
      .select('title slug domain automationRisk demandLevel growthOutlook')
      .lean();

    const safeRoles = await Role.find({
      automationRisk: 'low',
      growthOutlook: { $in: ['growing', 'rapid-growth'] },
      demandLevel: { $in: ['high', 'very-high'] },
    })
      .select('title slug domain automationRisk demandLevel growthOutlook salaryRange shortDescription')
      .sort({ demandLevel: -1 })
      .lean();

    // Personalized risk assessment
    let personalRisk = null;
    if (progress?.quizResults?.length) {
      const roleIds = progress.quizResults.map(q => q.roleId);
      const assessedRoles = await Role.find({ _id: { $in: roleIds } }).lean();

      const riskBreakdown = {
        low: assessedRoles.filter(r => r.automationRisk === 'low').length,
        moderate: assessedRoles.filter(r => r.automationRisk === 'moderate').length,
        high: assessedRoles.filter(r => r.automationRisk === 'high').length,
      };

      const totalAssessed = assessedRoles.length;
      const riskScore = totalAssessed > 0
        ? Math.round(((riskBreakdown.low * 1 + riskBreakdown.moderate * 5 + riskBreakdown.high * 9) / totalAssessed))
        : 5;

      personalRisk = {
        overallRiskScore: riskScore,
        riskLevel: riskScore <= 3 ? 'low' : riskScore <= 6 ? 'moderate' : 'high',
        breakdown: riskBreakdown,
        totalAssessed,
        recommendation: riskScore > 6
          ? 'Consider pivoting toward roles with lower automation risk and higher growth outlook.'
          : riskScore > 3
          ? 'Your career interests have moderate risk. Diversify by exploring adjacent low-risk roles.'
          : 'Your career interests are well-positioned against automation. Keep building skills.',
      };
    }

    // Mitigation strategies
    const mitigationStrategies = [
      {
        id: 'upskill',
        title: 'Continuous Upskilling',
        description: 'Stay ahead by continuously learning emerging AI tools and frameworks.',
        priority: 'high',
        actions: ['Take 1 new certification per quarter', 'Follow AI research papers monthly', 'Join AI community discussions'],
      },
      {
        id: 'diversify',
        title: 'Skill Diversification',
        description: 'Build skills across multiple domains to increase career resilience.',
        priority: 'high',
        actions: ['Explore roles in 2-3 different AI domains', 'Develop both technical and soft skills', 'Build domain expertise in a vertical (healthcare, finance, etc.)'],
      },
      {
        id: 'network',
        title: 'Professional Network',
        description: 'Build connections in the AI industry for opportunities and insights.',
        priority: 'medium',
        actions: ['Attend AI conferences or meetups', 'Contribute to open-source AI projects', 'Engage on LinkedIn with AI thought leaders'],
      },
      {
        id: 'pivot',
        title: 'Strategic Pivoting',
        description: 'Be ready to transition to adjacent roles as the market evolves.',
        priority: 'medium',
        actions: ['Identify 2-3 pivot roles for your skill set', 'Build bridge skills toward those roles', 'Monitor job market trends quarterly'],
      },
    ];

    res.json({
      personalRisk,
      highRiskRoles: highRiskRoles.map(r => ({
        ...r,
        mitigationTip: `Consider transitioning to related roles in ${r.domain} with lower automation risk.`,
      })),
      safeAlternatives: safeRoles.slice(0, 8),
      mitigationStrategies,
    });
  } catch (err) { next(err); }
});

module.exports = router;
