const mongoose = require('mongoose')

const badgeSchema = new mongoose.Schema(
  {
    label: String,
    tone: String,
  },
  { _id: false }
)

const teamSlotSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'TeamMember' },
    role: String,
    badge: String,
    badgeTone: String,
  },
  { _id: false }
)

const clientInfoSchema = new mongoose.Schema(
  {
    name: String,
    tagline: String,
    contactName: String,
    email: String,
    hq: String,
  },
  { _id: false }
)

const metricsSchema = new mongoose.Schema(
  {
    features: { type: Number, default: 0 },
    openTasks: { type: Number, default: 0 },
    completedTasks: { type: Number, default: 0 },
    meetingsHeld: { type: Number, default: 0 },
  },
  { _id: false }
)

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    client: String,
    category: String,
    categoryColor: { type: String, default: 'blue' },
    progress: { type: Number, default: 0 },
    status: { type: String, default: 'ON TRACK' },
    statusTone: { type: String, default: 'success' },
    dueDate: String,
    phase: String,
    start: String,
    deadline: String,
    priority: { type: String, default: 'Med' },
    priorityTone: { type: String, default: 'info' },
    heroGradient: { type: String, default: 'from-violet-200 to-fuchsia-100' },
    team: [String],
    badges: [badgeSchema],
    description: String,
    lead: String,
    startDate: String,
    phaseProgress: { type: Number, default: 0 },
    phaseLabel: { type: String, default: 'PHASE 1' },
    clientInfo: clientInfoSchema,
    teamOnProject: [teamSlotSchema],
    metrics: { type: metricsSchema, default: () => ({}) },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Project', projectSchema)
