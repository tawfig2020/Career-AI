const mongoose = require('mongoose');

const analyticsEventSchema = new mongoose.Schema({
  eventType: {
    type: String,
    required: true,
    enum: [
      'page_view', 'role_view', 'quiz_start', 'quiz_complete',
      'roadmap_generate', 'roadmap_step_complete', 'course_click',
      'search', 'discussion_view', 'discussion_create',
    ],
    index: true,
  },
  userId: { type: String, index: true },
  roleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Role' },
  metadata: { type: mongoose.Schema.Types.Mixed },
  sessionId: { type: String },
  timestamp: { type: Date, default: Date.now, index: true },
}, { timestamps: true });

analyticsEventSchema.index({ eventType: 1, timestamp: -1 });

module.exports = mongoose.model('AnalyticsEvent', analyticsEventSchema);
