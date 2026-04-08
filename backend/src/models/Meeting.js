const mongoose = require('mongoose')

const meetingSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    title: { type: String, required: true },
    time: { type: String, required: true },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Meeting', meetingSchema)
