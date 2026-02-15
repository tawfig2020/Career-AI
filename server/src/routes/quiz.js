const express = require('express');
const Role = require('../models/Role');
const UserRoleProgress = require('../models/UserRoleProgress');
const AnalyticsEvent = require('../models/AnalyticsEvent');
const { authMiddleware, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// GET /api/quiz/:roleSlug – get quiz questions for a role
router.get('/:roleSlug', async (req, res, next) => {
  try {
    const role = await Role.findOne({ slug: req.params.roleSlug })
      .select('title slug quizQuestions skills')
      .lean();
    if (!role) return res.status(404).json({ error: 'Role not found' });
    if (!role.quizQuestions?.length) {
      return res.status(404).json({ error: 'No quiz available for this role yet' });
    }
    res.json({ roleTitle: role.title, roleSlug: role.slug, questions: role.quizQuestions });
  } catch (err) { next(err); }
});

// POST /api/quiz/:roleSlug/submit – submit quiz answers and get results
router.post('/:roleSlug/submit', requireAuth, async (req, res, next) => {
  try {
    const { answers } = req.body; // [{ questionIndex, selectedOptionIndex }]
    if (!answers?.length) return res.status(400).json({ error: 'Answers required' });

    const role = await Role.findOne({ slug: req.params.roleSlug }).lean();
    if (!role) return res.status(404).json({ error: 'Role not found' });

    // Score calculation
    const skillScores = {};
    const skillMaxScores = {};

    for (const answer of answers) {
      const question = role.quizQuestions[answer.questionIndex];
      if (!question) continue;
      const option = question.options[answer.selectedOptionIndex];
      if (!option) continue;

      const area = question.skillArea;
      skillScores[area] = (skillScores[area] || 0) + option.score;
      const maxForQ = Math.max(...question.options.map(o => o.score));
      skillMaxScores[area] = (skillMaxScores[area] || 0) + maxForQ;
    }

    const scores = Object.keys(skillScores).map(area => ({
      skillArea: area,
      score: skillScores[area],
      maxScore: skillMaxScores[area],
    }));

    const totalScore = Object.values(skillScores).reduce((a, b) => a + b, 0);
    const totalMax = Object.values(skillMaxScores).reduce((a, b) => a + b, 0);
    const overallMatch = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;

    // Compute gaps
    const gaps = scores.map(s => ({
      skill: s.skillArea,
      currentLevel: Math.round((s.score / s.maxScore) * 10),
      requiredLevel: 10,
      gap: Math.round(((s.maxScore - s.score) / s.maxScore) * 10),
    })).filter(g => g.gap > 2);

    const quizResult = {
      roleId: role._id,
      scores,
      overallMatch,
      gaps,
      completedAt: new Date(),
    };

    // Save to user progress
    await UserRoleProgress.findOneAndUpdate(
      { userId: req.user.userId },
      {
        $push: { quizResults: quizResult },
        $set: { lastActivity: new Date() },
      },
      { upsert: true, new: true }
    );

    // Track analytics
    await AnalyticsEvent.create({
      eventType: 'quiz_complete',
      userId: req.user.userId,
      roleId: role._id,
      metadata: { overallMatch, gapCount: gaps.length },
    });

    res.json({ overallMatch, scores, gaps, roleTitle: role.title });
  } catch (err) { next(err); }
});

module.exports = router;
