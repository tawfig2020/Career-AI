const mongoose = require('mongoose');

const replySchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  userAvatar: { type: String },
  content: { type: String, required: true },
  upvotes: { type: Number, default: 0 },
  upvotedBy: [String],
  isExpertAnswer: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const roleDiscussionSchema = new mongoose.Schema({
  roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true, index: true },
  userId: { type: String, required: true, index: true },
  userName: { type: String, required: true },
  userAvatar: { type: String },
  title: { type: String, required: true },
  content: { type: String, required: true },
  tags: [String],
  category: {
    type: String,
    enum: ['question', 'discussion', 'resource', 'experience', 'expert-session'],
    default: 'discussion',
  },
  replies: [replySchema],
  upvotes: { type: Number, default: 0 },
  upvotedBy: [String],
  viewCount: { type: Number, default: 0 },
  isPinned: { type: Boolean, default: false },
  isClosed: { type: Boolean, default: false },
}, { timestamps: true });

roleDiscussionSchema.index({ roleId: 1, createdAt: -1 });
roleDiscussionSchema.index({ title: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.model('RoleDiscussion', roleDiscussionSchema);
