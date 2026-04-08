const mongoose = require('mongoose')

const teamMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    role: String,
    roleColor: String,
    department: String,
    activeProjects: { type: Number, default: 0 },
    workload: { type: Number, default: 0 },
    accent: String,
    avatar: String,
    badge: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
)

module.exports = mongoose.model('TeamMember', teamMemberSchema)
