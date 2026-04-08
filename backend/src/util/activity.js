const ActivityItem = require('../models/ActivityItem')

function timeLabel() {
  return new Date().toLocaleString('en-US', {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

async function logActivity(user, action, dot = 'blue') {
  await ActivityItem.create({
    user,
    action,
    time: timeLabel(),
    dot,
  })
}

module.exports = { logActivity }
