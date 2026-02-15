const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  taskName: { type: String, required: true },
  frequency: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'weekly' },
  criticality: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  automationRisk: { type: Number, min: 0, max: 100, default: 50 },
  painLevel: { type: Number, min: 0, max: 100, default: 50 },
  timeSharePct: { type: Number, min: 0, max: 100, default: 20 },
}, { _id: false });

const scoreSchema = new mongoose.Schema({
  automationExposure: { type: Number, min: 0, max: 100 },
  futureReadiness: { type: Number, min: 0, max: 100 },
  transitionUrgency: { type: Number, min: 0, max: 100 },
}, { _id: false });

const roadmapWeekSchema = new mongoose.Schema({
  week: { type: Number, required: true },
  stage: { type: Number, required: true },
  objective: { type: String, required: true },
  action: { type: String, required: true },
  deliverable: { type: String, required: true },
}, { _id: false });

const weeklyPulseSchema = new mongoose.Schema({
  weekNumber: { type: Number, min: 1, max: 52, required: true },
  fearLevel: { type: Number, min: 1, max: 5, required: true },
  confidenceLevel: { type: Number, min: 1, max: 5, required: true },
  weekCompletionPct: { type: Number, min: 0, max: 100, default: 0 },
  selfRatedReadiness: { type: Number, min: 0, max: 100 },
  projectsShipped: { type: Number, min: 0, max: 20, default: 0 },
  skillsPracticed: [String],
  evidenceLinks: [String],
  blockers: [String],
  wins: [String],
  requestedGuidance: [String],
}, { _id: false });

const dimensionScoreSchema = new mongoose.Schema({
  dimension: { type: String, required: true },
  score: { type: Number, min: 0, max: 100, required: true },
}, { _id: false });

const evaluationSchema = new mongoose.Schema({
  readinessBand: { type: String, enum: ['critical', 'developing', 'progressing', 'ready-now'], default: 'developing' },
  dimensionScores: [dimensionScoreSchema],
  strengths: [String],
  developmentAreas: [String],
  recommendedWeeklyCadence: { type: String },
}, { _id: false });

const careerProfileSchema = new mongoose.Schema({
  userId: { type: String, index: true },
  sessionId: { type: String, required: true, index: true },
  persona: {
    type: String,
    enum: ['data-engineer', 'software-engineer', 'data-analyst', 'other'],
    required: true,
    index: true,
  },
  currentRole: { type: String, required: true },
  experienceYears: { type: Number, min: 0, max: 40, default: 0 },
  weeklyHours: { type: Number, min: 1, max: 40, default: 6 },
  goal: {
    type: String,
    enum: ['stay-and-evolve', 'pivot-role', 'leadership', 'freelance'],
    default: 'stay-and-evolve',
  },
  fearLevel: { type: Number, min: 1, max: 5, default: 3 },
  confidenceLevel: { type: Number, min: 1, max: 5, default: 3 },
  expectations: { type: String, maxlength: 1000 },
  tasks: [taskSchema],
  coreAnswers: [{ type: Number, min: 0, max: 4 }],
  moduleAnswers: [{ type: Number, min: 0, max: 4 }],
  scores: scoreSchema,
  evaluation: evaluationSchema,
  recommendedRoles: [{
    slug: String,
    title: String,
    confidence: { type: Number, min: 0, max: 100 },
  }],
  assignedStage: {
    type: String,
    enum: ['foundation', 'build', 'transition', 'lead'],
    default: 'foundation',
  },
  roadmapWeeks: [roadmapWeekSchema],
  weeklyPulse: [weeklyPulseSchema],
  entryLevel: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  onboardingStatus: {
    type: String,
    enum: ['guest-week', 'member'],
    default: 'guest-week',
  },
}, { timestamps: true });

careerProfileSchema.index({ persona: 1, createdAt: -1 });

module.exports = mongoose.model('CareerProfile', careerProfileSchema);
