const mongoose = require('mongoose')

const checklistTaskSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    done: { type: Boolean, default: false },
  },
  { timestamps: true }
)

module.exports = mongoose.model('ChecklistTask', checklistTaskSchema)
