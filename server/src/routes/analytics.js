const express = require('express');
const AnalyticsEvent = require('../models/AnalyticsEvent');
const { authMiddleware, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// POST /api/analytics/track – track an event
router.post('/track', async (req, res, next) => {
  try {
    const { eventType, roleId, metadata, sessionId } = req.body;
    if (!eventType) return res.status(400).json({ error: 'eventType required' });

    await AnalyticsEvent.create({
      eventType,
      userId: req.user?.userId,
      roleId,
      metadata,
      sessionId,
    });

    res.json({ success: true });
  } catch (err) { next(err); }
});

// GET /api/analytics/summary – aggregate analytics (admin)
router.get('/summary', requireAuth, async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000);

    const [eventCounts, topRoles, quizStats] = await Promise.all([
      AnalyticsEvent.aggregate([
        { $match: { timestamp: { $gte: since } } },
        { $group: { _id: '$eventType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { eventType: 'role_view', timestamp: { $gte: since }, roleId: { $ne: null } } },
        { $group: { _id: '$roleId', views: { $sum: 1 } } },
        { $sort: { views: -1 } },
        { $limit: 10 },
        { $lookup: { from: 'roles', localField: '_id', foreignField: '_id', as: 'role' } },
        { $unwind: '$role' },
        { $project: { title: '$role.title', slug: '$role.slug', views: 1 } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { eventType: 'quiz_complete', timestamp: { $gte: since } } },
        { $group: { _id: null, total: { $sum: 1 }, avgMatch: { $avg: '$metadata.overallMatch' } } },
      ]),
    ]);

    res.json({
      period: `${days} days`,
      eventCounts: eventCounts.reduce((acc, e) => ({ ...acc, [e._id]: e.count }), {}),
      topRoles,
      quizStats: quizStats[0] || { total: 0, avgMatch: 0 },
    });
  } catch (err) { next(err); }
});

// GET /api/analytics/conversion – course click conversion rate
router.get('/conversion', requireAuth, async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000);

    const [roleViews, courseClicks] = await Promise.all([
      AnalyticsEvent.countDocuments({ eventType: 'role_view', timestamp: { $gte: since } }),
      AnalyticsEvent.countDocuments({ eventType: 'course_click', timestamp: { $gte: since } }),
    ]);

    res.json({
      roleViews,
      courseClicks,
      conversionRate: roleViews > 0 ? ((courseClicks / roleViews) * 100).toFixed(2) : 0,
    });
  } catch (err) { next(err); }
});

module.exports = router;
