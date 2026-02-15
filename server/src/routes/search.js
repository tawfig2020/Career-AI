const express = require('express');
const Role = require('../models/Role');
const AnalyticsEvent = require('../models/AnalyticsEvent');
const { authMiddleware } = require('../middleware/auth');
const { cacheGet, cacheSet } = require('../config/redis');

const router = express.Router();
router.use(authMiddleware);

// GET /api/search?q=...&domain=...&seniority=...&skill=...
router.get('/', async (req, res, next) => {
  try {
    const { q, domain, seniority, skill, page = 1, limit = 20 } = req.query;
    if (!q && !domain && !seniority && !skill) {
      return res.status(400).json({ error: 'At least one search parameter required' });
    }

    const cacheKey = `search:${JSON.stringify(req.query)}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return res.json(cached);

    const filter = {};
    const skip = (parseInt(page) - 1) * parseInt(limit);

    if (q) {
      filter.$text = { $search: q };
    }
    if (domain) filter.domain = domain;
    if (seniority) filter.seniority = seniority;
    if (skill) filter['skills.name'] = { $regex: skill, $options: 'i' };

    const projection = q ? { score: { $meta: 'textScore' } } : {};
    const sortObj = q ? { score: { $meta: 'textScore' } } : { viewCount: -1 };

    const [roles, total] = await Promise.all([
      Role.find(filter, projection)
        .select('title slug domain shortDescription seniority demandLevel growthOutlook icon tags skills.name salaryRange')
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Role.countDocuments(filter),
    ]);

    const result = { roles, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)), query: q };
    await cacheSet(cacheKey, result, 300);

    // Track search analytics
    if (req.user) {
      AnalyticsEvent.create({
        eventType: 'search',
        userId: req.user.userId,
        metadata: { query: q, domain, seniority, skill, resultCount: total },
      }).catch(() => {});
    }

    res.json(result);
  } catch (err) { next(err); }
});

// GET /api/search/suggestions?q=...
router.get('/suggestions', async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json([]);

    const roles = await Role.find(
      { title: { $regex: q, $options: 'i' } },
    ).select('title slug domain').limit(8).lean();

    const suggestions = roles.map(r => ({ title: r.title, slug: r.slug, domain: r.domain }));
    res.json(suggestions);
  } catch (err) { next(err); }
});

module.exports = router;
