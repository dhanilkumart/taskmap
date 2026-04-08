const mongoose = require('mongoose')

const activityItemSchema = new mongoose.Schema(
  {
    user: { type: String, required: true },
    action: { type: String, required: true },
    time: { type: String, required: true },
    dot: { type: String, default: 'blue' },
  },
  { timestamps: true }
)

module.exports = mongoose.model('ActivityItem', activityItemSchema)
