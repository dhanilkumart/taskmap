const mongoose = require('mongoose')

const COLS = ['backlog', 'todo', 'inprogress', 'review']

const boardTaskSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    columnId: { type: String, required: true, enum: COLS },
    order: { type: Number, default: 0 },
    tag: { type: String, default: 'TASK' },
    tagTone: { type: String, default: 'blue' },
    title: { type: String, required: true },
    footer: { type: String, default: '' },
    footerIcon: { type: String, enum: ['calendar', 'sync'], default: 'calendar' },
    assignees: { type: [String], default: [] },
    dot: { type: String, default: null },
  },
  { timestamps: true }
)

boardTaskSchema.index({ projectId: 1, columnId: 1, order: 1 })

module.exports = mongoose.model('BoardTask', boardTaskSchema)
module.exports.COLUMN_IDS = COLS
