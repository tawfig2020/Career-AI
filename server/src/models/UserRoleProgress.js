const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
  scores: [{
    skillArea: { type: String, required: true },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
  }],
  overallMatch: { type: Number, required: true, min: 0, max: 100 },
  gaps: [{
    skill: { type: String },
    currentLevel: { type: Number },
    requiredLevel: { type: Number },
    gap: { type: Number },
  }],
  completedAt: { type: Date, default: Date.now },
});

const roadmapResourceSchema = new mongoose.Schema({
  title: { type: String },
  url: { type: String },
  type: { type: String },
}, { _id: false });

const roadmapItemSchema = new mongoose.Schema({
  stepId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  skills: [String],
  resources: [roadmapResourceSchema],
  durationWeeks: { type: Number },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
  order: { type: Number },
});

const savedRoadmapSchema = new mongoose.Schema({
  roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
  roleName: { type: String },
  items: [roadmapItemSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const userRoleProgressSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  quizResults: [quizResultSchema],
  savedRoadmaps: [savedRoadmapSchema],
  bookmarkedRoles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Role' }],
  lastActivity: { type: Date, default: Date.now },
}, { timestamps: true });

userRoleProgressSchema.index({ userId: 1, 'quizResults.roleId': 1 });
userRoleProgressSchema.index({ userId: 1, 'savedRoadmaps.roleId': 1 });

module.exports = mongoose.model('UserRoleProgress', userRoleProgressSchema);
