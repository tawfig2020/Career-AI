const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, enum: ['technical', 'soft', 'domain'], default: 'technical' },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced', 'expert'], default: 'intermediate' },
  importance: { type: Number, min: 1, max: 10, default: 5 },
});

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  url: { type: String },
  type: { type: String, enum: ['course', 'article', 'video', 'book', 'certification', 'tool', 'guide'], default: 'course' },
  provider: { type: String },
  duration: { type: String },
  cost: { type: String, enum: ['free', 'paid', 'freemium'], default: 'free' },
});

const pathwayStepSchema = new mongoose.Schema({
  order: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String },
  skills: [String],
  resources: [resourceSchema],
  durationWeeks: { type: Number, default: 4 },
});

const roleSchema = new mongoose.Schema({
  title: { type: String, required: true, index: true },
  slug: { type: String, required: true, unique: true, index: true },
  domain: {
    type: String,
    required: true,
    enum: [
      'AI Operations',
      'AI Strategy',
      'AI Engineering',
      'AI Research',
      'AI Ethics & Governance',
      'AI Product Management',
      'Data Science & Analytics',
      'AI Sales & Marketing',
      'AI Education & Training',
      'AI Healthcare',
      'AI Finance',
      'AI Creative',
      'AI Interaction',
      'AI Governance',
      'AI Infrastructure',
    ],
    index: true,
  },
  description: { type: String, required: true },
  shortDescription: { type: String, required: true },
  seniority: {
    type: String,
    enum: ['entry', 'mid', 'senior', 'lead', 'executive'],
    default: 'mid',
    index: true,
  },
  skills: [skillSchema],
  pathway: [pathwayStepSchema],
  salaryRange: {
    min: { type: Number },
    max: { type: Number },
    currency: { type: String, default: 'USD' },
    source: { type: String },
  },
  demandLevel: { type: String, enum: ['low', 'moderate', 'high', 'very-high'], default: 'moderate' },
  growthOutlook: { type: String, enum: ['declining', 'stable', 'growing', 'rapid-growth'], default: 'growing' },
  automationRisk: { type: String, enum: ['low', 'moderate', 'high'], default: 'low' },
  relatedRoles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Role' }],
  quizQuestions: [{
    question: { type: String, required: true },
    skillArea: { type: String, required: true },
    options: [{
      text: { type: String, required: true },
      score: { type: Number, required: true },
    }],
  }],
  tags: [{ type: String, index: true }],
  icon: { type: String, default: 'briefcase' },
  featured: { type: Boolean, default: false },
  viewCount: { type: Number, default: 0 },
}, { timestamps: true });

roleSchema.index({ title: 'text', description: 'text', tags: 'text', 'skills.name': 'text' });

module.exports = mongoose.model('Role', roleSchema);
