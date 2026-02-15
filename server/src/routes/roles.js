const express = require('express');
const Role = require('../models/Role');
const { authMiddleware } = require('../middleware/auth');
const { cacheGet, cacheSet, cacheDel } = require('../config/redis');

const router = express.Router();
router.use(authMiddleware);

// GET /api/roles – list roles with filters
router.get('/', async (req, res, next) => {
  try {
    const { domain, seniority, skill, featured, page = 1, limit = 20 } = req.query;
    const cacheKey = `roles:list:${JSON.stringify(req.query)}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return res.json(cached);

    const filter = {};
    if (domain) filter.domain = domain;
    if (seniority) filter.seniority = seniority;
    if (skill) filter['skills.name'] = { $regex: skill, $options: 'i' };
    if (featured === 'true') filter.featured = true;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [roles, total] = await Promise.all([
      Role.find(filter)
        .select('title slug domain shortDescription seniority demandLevel growthOutlook icon tags skills salaryRange featured')
        .sort({ featured: -1, viewCount: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Role.countDocuments(filter),
    ]);

    const result = { roles, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) };
    await cacheSet(cacheKey, result, 600);
    res.json(result);
  } catch (err) { next(err); }
});

// GET /api/roles/domains – list all domains with counts
router.get('/domains', async (req, res, next) => {
  try {
    const cached = await cacheGet('roles:domains');
    if (cached) return res.json(cached);

    const domains = await Role.aggregate([
      { $group: { _id: '$domain', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const result = domains.map(d => ({ domain: d._id, count: d.count }));
    await cacheSet('roles:domains', result, 1800);
    res.json(result);
  } catch (err) { next(err); }
});

// GET /api/roles/:slug – single role detail
router.get('/:slug', async (req, res, next) => {
  try {
    const cacheKey = `roles:detail:${req.params.slug}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return res.json(cached);

    const role = await Role.findOneAndUpdate(
      { slug: req.params.slug },
      { $inc: { viewCount: 1 } },
      { new: true }
    ).populate('relatedRoles', 'title slug domain shortDescription icon').lean();

    if (!role) return res.status(404).json({ error: 'Role not found' });

    await cacheSet(cacheKey, role, 300);
    res.json(role);
  } catch (err) { next(err); }
});

module.exports = router;
