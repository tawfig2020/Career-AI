const express = require('express');
const RoleDiscussion = require('../models/RoleDiscussion');
const AnalyticsEvent = require('../models/AnalyticsEvent');
const { authMiddleware, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// GET /api/discussions/:roleSlug – get discussions for a role
router.get('/:roleSlug', async (req, res, next) => {
  try {
    const { category, sort = 'newest', page = 1, limit = 20 } = req.query;
    const Role = require('../models/Role');
    const role = await Role.findOne({ slug: req.params.roleSlug }).select('_id').lean();
    if (!role) return res.status(404).json({ error: 'Role not found' });

    const filter = { roleId: role._id };
    if (category) filter.category = category;

    const sortObj = sort === 'popular' ? { upvotes: -1 } : sort === 'active' ? { updatedAt: -1 } : { createdAt: -1 };
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [discussions, total] = await Promise.all([
      RoleDiscussion.find(filter)
        .sort({ isPinned: -1, ...sortObj })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      RoleDiscussion.countDocuments(filter),
    ]);

    res.json({ discussions, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
});

// POST /api/discussions/:roleSlug – create a discussion
router.post('/:roleSlug', requireAuth, async (req, res, next) => {
  try {
    const Role = require('../models/Role');
    const role = await Role.findOne({ slug: req.params.roleSlug }).select('_id').lean();
    if (!role) return res.status(404).json({ error: 'Role not found' });

    const { title, content, tags, category } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'Title and content required' });

    const discussion = await RoleDiscussion.create({
      roleId: role._id,
      userId: req.user.userId,
      userName: req.user.name || 'User',
      title,
      content,
      tags: tags || [],
      category: category || 'discussion',
    });

    await AnalyticsEvent.create({
      eventType: 'discussion_create',
      userId: req.user.userId,
      roleId: role._id,
    });

    res.status(201).json(discussion);
  } catch (err) { next(err); }
});

// POST /api/discussions/:id/reply – add a reply
router.post('/:id/reply', requireAuth, async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'Content required' });

    const discussion = await RoleDiscussion.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          replies: {
            userId: req.user.userId,
            userName: req.user.name || 'User',
            content,
          },
        },
      },
      { new: true }
    );

    if (!discussion) return res.status(404).json({ error: 'Discussion not found' });
    res.json(discussion);
  } catch (err) { next(err); }
});

// POST /api/discussions/:id/upvote – toggle upvote
router.post('/:id/upvote', requireAuth, async (req, res, next) => {
  try {
    const discussion = await RoleDiscussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ error: 'Discussion not found' });

    const idx = discussion.upvotedBy.indexOf(req.user.userId);
    if (idx > -1) {
      discussion.upvotedBy.splice(idx, 1);
      discussion.upvotes = Math.max(0, discussion.upvotes - 1);
    } else {
      discussion.upvotedBy.push(req.user.userId);
      discussion.upvotes += 1;
    }
    await discussion.save();
    res.json({ upvotes: discussion.upvotes, upvoted: idx === -1 });
  } catch (err) { next(err); }
});

module.exports = router;
