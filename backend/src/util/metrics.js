const BoardTask = require('../models/BoardTask')
const Project = require('../models/Project')

async function recalcProjectMetrics(projectId) {
  const pid = projectId
  const activeCols = await BoardTask.countDocuments({
    projectId: pid,
    columnId: { $in: ['todo', 'inprogress', 'review'] },
  })
  const totalBoard = await BoardTask.countDocuments({ projectId: pid })
  const p = await Project.findById(pid).lean()
  const completedTasks = p?.metrics?.completedTasks ?? 0
  const meetingsHeld = p?.metrics?.meetingsHeld ?? 0
  const features = Math.max(p?.metrics?.features ?? 0, totalBoard + 18, 8)
  await Project.findByIdAndUpdate(pid, {
    $set: {
      'metrics.openTasks': activeCols,
      'metrics.features': features,
      'metrics.completedTasks': completedTasks,
      'metrics.meetingsHeld': meetingsHeld,
    },
  })
}

module.exports = { recalcProjectMetrics }
