const express = require('express');
const Role = require('../models/Role');
const UserRoleProgress = require('../models/UserRoleProgress');
const AnalyticsEvent = require('../models/AnalyticsEvent');
const { authMiddleware, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// POST /api/roadmap/generate/:roleSlug – generate personalized roadmap
router.post('/generate/:roleSlug', requireAuth, async (req, res, next) => {
  try {
    const role = await Role.findOne({ slug: req.params.roleSlug }).lean();
    if (!role) return res.status(404).json({ error: 'Role not found' });

    const progress = await UserRoleProgress.findOne({ userId: req.user.userId }).lean();
    const latestQuiz = progress?.quizResults
      ?.filter(q => q.roleId.toString() === role._id.toString())
      ?.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))[0];

    // Build roadmap from role pathway, prioritizing gap areas
    const gapSkills = new Set((latestQuiz?.gaps || []).map(g => g.skill.toLowerCase()));

    const items = (role.pathway || []).map((step, idx) => {
      const isGapArea = step.skills?.some(s => gapSkills.has(s.toLowerCase()));
      return {
        stepId: `step-${idx + 1}`,
        title: step.title,
        description: step.description,
        skills: step.skills || [],
        resources: (step.resources || []).map(r => ({ title: r.title, url: r.url, type: r.type })),
        durationWeeks: step.durationWeeks || 4,
        completed: false,
        order: isGapArea ? idx : idx + 100, // prioritize gap areas
      };
    }).sort((a, b) => a.order - b.order)
      .map((item, idx) => ({ ...item, order: idx + 1 }));

    const roadmap = {
      roleId: role._id.toString(),
      roleName: role.title,
      items,
    };

    await UserRoleProgress.findOneAndUpdate(
      { userId: req.user.userId },
      {
        $push: { savedRoadmaps: roadmap },
        $set: { lastActivity: new Date() },
      },
      { upsert: true, new: true }
    );

    await AnalyticsEvent.create({
      eventType: 'roadmap_generate',
      userId: req.user.userId,
      roleId: role._id,
      metadata: { stepsCount: items.length },
    });

    res.json(roadmap);
  } catch (err) { next(err); }
});

// GET /api/roadmap – get user's saved roadmaps
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const progress = await UserRoleProgress.findOne({ userId: req.user.userId }).lean();
    res.json(progress?.savedRoadmaps || []);
  } catch (err) { next(err); }
});

// PATCH /api/roadmap/:roadmapIndex/step/:stepId – toggle step completion
router.patch('/:roadmapIndex/step/:stepId', requireAuth, async (req, res, next) => {
  try {
    const { roadmapIndex, stepId } = req.params;
    const progress = await UserRoleProgress.findOne({ userId: req.user.userId });
    if (!progress) return res.status(404).json({ error: 'No progress found' });

    const roadmap = progress.savedRoadmaps[parseInt(roadmapIndex)];
    if (!roadmap) return res.status(404).json({ error: 'Roadmap not found' });

    const step = roadmap.items.find(i => i.stepId === stepId);
    if (!step) return res.status(404).json({ error: 'Step not found' });

    step.completed = !step.completed;
    step.completedAt = step.completed ? new Date() : null;
    roadmap.updatedAt = new Date();
    progress.lastActivity = new Date();
    await progress.save();

    if (step.completed) {
      await AnalyticsEvent.create({
        eventType: 'roadmap_step_complete',
        userId: req.user.userId,
        roleId: roadmap.roleId,
        metadata: { stepId },
      });
    }

    res.json(roadmap);
  } catch (err) { next(err); }
});

module.exports = router;
