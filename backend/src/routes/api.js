const express = require('express')
const mongoose = require('mongoose')
const Project = require('../models/Project')
const TeamMember = require('../models/TeamMember')
const BoardTask = require('../models/BoardTask')
const Meeting = require('../models/Meeting')
const ChecklistTask = require('../models/ChecklistTask')
const ActivityItem = require('../models/ActivityItem')
const { isConnected } = require('../config/db')
const { recalcProjectMetrics } = require('../util/metrics')
const { logActivity } = require('../util/activity')
const mock = require('../data/mock')

const router = express.Router()

router.get('/health', (_req, res) => {
  res.json({ ok: true, db: isConnected() })
})

const COLUMN_TITLES = {
  backlog: 'Backlog',
  todo: 'To Do',
  inprogress: 'In Progress',
  review: 'In Review',
}

function requireDb(req, res, next) {
  req.dbOffline = !isConnected()
  next()
}

function serializeDoc(doc) {
  if (!doc) return null
  const o = doc.toObject ? doc.toObject() : { ...doc }
  const id = String(o._id)
  delete o._id
  delete o.__v
  return { ...o, id }
}

function parseDisplayDate(s) {
  if (!s) return null
  const t = Date.parse(s)
  if (Number.isNaN(t)) return null
  return new Date(t)
}

async function buildProjectDetail(projectId) {
  const p = await Project.findById(projectId).populate('teamOnProject.member').lean()
  if (!p) return null
  const teamMembers = (p.teamOnProject || []).map((slot) => {
    const m = slot.member
    return {
      name: m?.name ?? 'Unknown',
      role: slot.role,
      badge: slot.badge,
      badgeTone: slot.badgeTone,
      avatar: m?.avatar ?? '',
    }
  })
  const ci = p.clientInfo || {}
  return {
    badges: p.badges?.length ? p.badges : [{ label: 'ACTIVE', tone: 'muted' }],
    title: p.name,
    description: p.description || '',
    startDate: p.startDate || p.start || '',
    deadline: p.deadline || p.dueDate || '',
    lead: p.lead || '',
    phaseProgress: p.phaseProgress ?? 0,
    phaseLabel: p.phaseLabel || 'PHASE 1',
    teamMembers,
    client: {
      name: ci.name || p.client || '',
      tagline: ci.tagline || '',
      contactName: ci.contactName || '',
      email: ci.email || '',
      hq: ci.hq || '',
    },
    stats: [
      {
        key: 'features',
        label: 'Total Features',
        value: p.metrics?.features ?? 0,
        tone: 'neutral',
        icon: 'list',
      },
      {
        key: 'open',
        label: 'Open Tasks',
        value: p.metrics?.openTasks ?? 0,
        tone: 'danger',
        icon: 'clipboard',
      },
      {
        key: 'done',
        label: 'Completed Tasks',
        value: p.metrics?.completedTasks ?? 0,
        tone: 'success',
        icon: 'check',
      },
      {
        key: 'meetings',
        label: 'Meetings Held',
        value: p.metrics?.meetingsHeld ?? 0,
        tone: 'info',
        icon: 'users',
      },
    ],
  }
}

async function resolveProjectId(id) {
  if (mongoose.isValidObjectId(id)) return id
  const first = await Project.findOne().sort({ createdAt: 1 }).lean()
  return first ? String(first._id) : null
}

const clone = (x) => JSON.parse(JSON.stringify(x))
const makeId = () => `m_${Math.random().toString(36).slice(2, 10)}`
const todayLabel = () =>
  new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase()

const mem = {
  projects: clone(mock.projects),
  meetings: clone(mock.meetings),
  myTasks: clone(mock.myTasks),
  recentActivity: clone(mock.recentActivity),
  members: clone(mock.teamMembers),
  scrumByProject: {},
}

for (const p of mem.projects) {
  mem.scrumByProject[p.id] = clone(mock.scrumColumns)
}

function calcDashboardStats(list) {
  const active = list.filter((p) => p.status === 'ON TRACK' || p.status === 'AT RISK').length
  const onHold = list.filter((p) => p.status === 'REVIEW').length
  const completed = list.filter((p) => (p.progress ?? 0) >= 100).length
  const now = new Date()
  const overdue = list.filter((p) => {
    if ((p.progress ?? 0) >= 100) return false
    const d = parseDisplayDate(p.deadline || p.dueDate)
    return d && d < now
  }).length
  return { totalProjects: list.length, active, onHold, completed, overdue }
}

function memProjectDetail(id) {
  const p = mem.projects.find((x) => x.id === id) || mem.projects[0]
  const base = clone(mock.projectDetail.p1)
  base.title = p?.name || base.title
  base.deadline = p?.deadline || p?.dueDate || base.deadline
  base.startDate = p?.start || base.startDate
  base.description = p?.description || base.description
  base.client = {
    ...base.client,
    name: p?.client || base.client.name,
  }
  return base
}

function memTeamPayload() {
  const members = mem.members
  const count = members.length
  const avatarStack = members.slice(0, 4).map((m) => m.avatar)
  const extraCount = Math.max(0, count - 4)
  const avgLoad = members.reduce((s, m) => s + (m.workload || 0), 0) / Math.max(1, members.length)
  const overloaded = members.filter((m) => (m.workload || 0) >= 85).length
  const efficiency = Math.max(72, Math.min(99, Math.round(100 - avgLoad * 0.15)))
  return {
    members,
    summary: {
      activeContributors: count,
      phases: Math.max(4, new Set(mem.projects.map((p) => p.phase).filter(Boolean)).size || 4),
      avatarStack,
      extraCount,
    },
    systemHealth: { efficiency, overloaded },
  }
}

async function boardColumnsForProject(projectId) {
  const tasks = await BoardTask.find({ projectId }).sort({ columnId: 1, order: 1 }).lean()
  const byCol = { backlog: [], todo: [], inprogress: [], review: [] }
  for (const t of tasks) {
    const col = byCol[t.columnId]
    if (col) {
      col.push({
        id: String(t._id),
        tag: t.tag,
        tagTone: t.tagTone,
        title: t.title,
        footer: t.footer,
        footerIcon: t.footerIcon,
        assignees: t.assignees || [],
        dot: t.dot,
      })
    }
  }
  return Object.keys(byCol).map((id) => ({
    id,
    title: COLUMN_TITLES[id],
    tasks: byCol[id],
  }))
}

router.use(requireDb)

router.get('/dashboard', async (_req, res) => {
  if (!isConnected()) {
    return res.json({
      stats: calcDashboardStats(mem.projects),
      meetings: mem.meetings,
      myTasks: mem.myTasks,
      recentActivity: mem.recentActivity,
      projects: mem.projects,
    })
  }
  try {
    const projects = await Project.find().lean()
    const list = projects.map((p) => serializeDoc(p))
    const active = list.filter((p) => p.status === 'ON TRACK' || p.status === 'AT RISK').length
    const onHold = list.filter((p) => p.status === 'REVIEW').length
    const completed = list.filter((p) => (p.progress ?? 0) >= 100).length
    const now = new Date()
    const overdue = list.filter((p) => {
      if ((p.progress ?? 0) >= 100) return false
      const d = parseDisplayDate(p.deadline || p.dueDate)
      return d && d < now
    }).length

    const meetings = (await Meeting.find().sort({ createdAt: 1 }).lean()).map(serializeDoc)
    const myTasks = (await ChecklistTask.find().sort({ createdAt: 1 }).lean()).map(serializeDoc)
    const recentActivity = (await ActivityItem.find().sort({ createdAt: -1 }).limit(20).lean()).map(
      serializeDoc
    )

    res.json({
      stats: {
        totalProjects: list.length,
        active,
        onHold,
        completed,
        overdue,
      },
      meetings,
      myTasks,
      recentActivity,
      projects: list,
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Dashboard failed' })
  }
})

router.get('/projects', async (_req, res) => {
  if (!isConnected()) return res.json(mem.projects)
  try {
    const list = await Project.find().sort({ updatedAt: -1 }).lean()
    res.json(list.map(serializeDoc))
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'List failed' })
  }
})

router.post('/projects', async (req, res) => {
  if (!isConnected()) {
    const body = req.body || {}
    const doc = {
      id: makeId(),
      name: body.name || 'Untitled project',
      client: body.client || '',
      category: body.category || 'DESIGN',
      categoryColor: body.categoryColor || 'blue',
      progress: body.progress ?? 0,
      status: body.status || 'ON TRACK',
      statusTone: body.statusTone || 'success',
      dueDate: body.dueDate || '',
      phase: body.phase || 'Discovery',
      start: body.start || '',
      deadline: body.deadline || '',
      priority: body.priority || 'Med',
      priorityTone: body.priorityTone || 'info',
      heroGradient: body.heroGradient || 'from-violet-200 to-fuchsia-100',
      team: body.team || [],
    }
    mem.projects.unshift(doc)
    mem.scrumByProject[doc.id] = clone(mock.scrumColumns).map((c) => ({ ...c, tasks: [] }))
    mem.recentActivity.unshift({
      id: makeId(),
      user: 'You',
      action: `created project "${doc.name}"`,
      time: 'Now',
      dot: 'blue',
    })
    return res.status(201).json(doc)
  }
  try {
    const body = req.body || {}
    const doc = await Project.create({
      name: body.name || 'Untitled project',
      client: body.client || '',
      category: body.category || 'DESIGN',
      categoryColor: body.categoryColor || 'blue',
      progress: body.progress ?? 0,
      status: body.status || 'ON TRACK',
      statusTone: body.statusTone || 'success',
      dueDate: body.dueDate || '',
      phase: body.phase || 'Discovery',
      start: body.start || '',
      deadline: body.deadline || '',
      priority: body.priority || 'Med',
      priorityTone: body.priorityTone || 'info',
      heroGradient: body.heroGradient || 'from-violet-200 to-fuchsia-100',
      team: body.team || [],
      badges: body.badges || [{ label: 'ACTIVE', tone: 'muted' }],
      description: body.description || '',
      lead: body.lead || '',
      startDate: body.startDate || '',
      phaseProgress: body.phaseProgress ?? 0,
      phaseLabel: body.phaseLabel || 'PHASE 1',
      clientInfo: body.clientInfo || {},
      teamOnProject: body.teamOnProject || [],
      metrics: body.metrics || { features: 8, openTasks: 0, completedTasks: 0, meetingsHeld: 0 },
    })
    await logActivity('You', `created project "${doc.name}"`, 'blue')
    res.status(201).json(serializeDoc(doc))
  } catch (e) {
    console.error(e)
    res.status(400).json({ error: String(e.message) })
  }
})

router.patch('/projects/:id', async (req, res) => {
  if (!isConnected()) {
    const i = mem.projects.findIndex((p) => p.id === req.params.id)
    if (i < 0) return res.status(404).json({ error: 'Not found' })
    mem.projects[i] = { ...mem.projects[i], ...(req.body || {}) }
    return res.json(mem.projects[i])
  }
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' })
    const body = req.body || {}
    const doc = await Project.findByIdAndUpdate(id, { $set: body }, { new: true }).lean()
    if (!doc) return res.status(404).json({ error: 'Not found' })
    await logActivity('You', `updated project "${doc.name}"`, 'sky')
    res.json(serializeDoc(doc))
  } catch (e) {
    console.error(e)
    res.status(400).json({ error: String(e.message) })
  }
})

router.delete('/projects/:id', async (req, res) => {
  if (!isConnected()) {
    const i = mem.projects.findIndex((p) => p.id === req.params.id)
    if (i < 0) return res.status(404).json({ error: 'Not found' })
    mem.projects.splice(i, 1)
    delete mem.scrumByProject[req.params.id]
    return res.json({ ok: true })
  }
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' })
    await BoardTask.deleteMany({ projectId: id })
    const p = await Project.findByIdAndDelete(id).lean()
    if (!p) return res.status(404).json({ error: 'Not found' })
    await logActivity('You', `deleted project "${p.name}"`, 'red')
    res.json({ ok: true })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: String(e.message) })
  }
})

router.get('/projects/:id/detail', async (req, res) => {
  if (!isConnected()) {
    return res.json(memProjectDetail(req.params.id))
  }
  try {
    const rawId = req.params.id
    const id = await resolveProjectId(rawId)
    if (!id) return res.status(404).json({ error: 'Not found' })
    const detail = await buildProjectDetail(id)
    if (!detail) return res.status(404).json({ error: 'Not found' })
    res.json(detail)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: String(e.message) })
  }
})

router.get('/projects/:id/scrum', async (req, res) => {
  if (!isConnected()) {
    const id = req.params.id
    const p = mem.projects.find((x) => x.id === id) || mem.projects[0]
    if (!p) return res.status(404).json({ error: 'Not found' })
    if (!mem.scrumByProject[p.id]) mem.scrumByProject[p.id] = clone(mock.scrumColumns)
    return res.json({
      project: { id: p.id, name: p.name, client: p.client, subtitle: p.phase || '' },
      columns: mem.scrumByProject[p.id],
    })
  }
  try {
    const rawId = req.params.id
    const id = await resolveProjectId(rawId)
    if (!id) return res.status(404).json({ error: 'Not found' })
    const p = await Project.findById(id).lean()
    if (!p) return res.status(404).json({ error: 'Not found' })
    const columns = await boardColumnsForProject(id)
    res.json({
      project: { id: String(p._id), name: p.name, client: p.client, subtitle: p.phase || '' },
      columns,
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: String(e.message) })
  }
})

router.post('/projects/:id/tasks', async (req, res) => {
  if (!isConnected()) {
    const id = req.params.id
    const p = mem.projects.find((x) => x.id === id) || mem.projects[0]
    if (!p) return res.status(404).json({ error: 'Project not found' })
    if (!mem.scrumByProject[p.id]) mem.scrumByProject[p.id] = clone(mock.scrumColumns)
    const body = req.body || {}
    const columnId = body.columnId || 'backlog'
    const cols = mem.scrumByProject[p.id]
    const col = cols.find((c) => c.id === columnId) || cols[0]
    const task = {
      id: makeId(),
      tag: body.tag || 'TASK',
      tagTone: body.tagTone || 'blue',
      title: body.title || 'New task',
      footer: body.footer || todayLabel(),
      footerIcon: body.footerIcon === 'sync' ? 'sync' : 'calendar',
      assignees: Array.isArray(body.assignees) ? body.assignees : [],
      dot: body.dot ?? null,
      columnId: col.id,
    }
    col.tasks.push(task)
    mem.recentActivity.unshift({
      id: makeId(),
      user: 'You',
      action: `added task "${task.title}"`,
      time: 'Now',
      dot: 'blue',
    })
    return res.status(201).json(task)
  }
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' })
    const p = await Project.findById(id)
    if (!p) return res.status(404).json({ error: 'Project not found' })
    const body = req.body || {}
    const columnId = body.columnId || 'backlog'
    const maxOrder = await BoardTask.findOne({ projectId: id, columnId }).sort({ order: -1 }).lean()
    const order = (maxOrder?.order ?? -1) + 1
    const task = await BoardTask.create({
      projectId: id,
      columnId,
      order,
      tag: body.tag || 'TASK',
      tagTone: body.tagTone || 'blue',
      title: body.title || 'New task',
      footer: body.footer || '',
      footerIcon: body.footerIcon === 'sync' ? 'sync' : 'calendar',
      assignees: Array.isArray(body.assignees) ? body.assignees : [],
      dot: body.dot ?? null,
    })
    await recalcProjectMetrics(id)
    await logActivity('You', `added task "${task.title}" to ${p.name}`, 'blue')
    res.status(201).json(serializeDoc(task.toObject()))
  } catch (e) {
    console.error(e)
    res.status(400).json({ error: String(e.message) })
  }
})

router.patch('/tasks/:taskId', async (req, res) => {
  if (!isConnected()) {
    const body = req.body || {}
    for (const pid of Object.keys(mem.scrumByProject)) {
      const cols = mem.scrumByProject[pid]
      for (const c of cols) {
        const idx = c.tasks.findIndex((t) => t.id === req.params.taskId)
        if (idx >= 0) {
          const t = { ...c.tasks[idx], ...body }
          c.tasks.splice(idx, 1)
          const toCol = cols.find((x) => x.id === (body.columnId || c.id)) || c
          delete t.columnId
          toCol.tasks.push(t)
          return res.json({ ...t, columnId: toCol.id })
        }
      }
    }
    return res.status(404).json({ error: 'Not found' })
  }
  try {
    const { taskId } = req.params
    if (!mongoose.isValidObjectId(taskId)) return res.status(400).json({ error: 'Invalid id' })
    const body = req.body || {}
    const task = await BoardTask.findById(taskId)
    if (!task) return res.status(404).json({ error: 'Not found' })
    const prevCol = task.columnId
    if (body.title != null) task.title = body.title
    if (body.tag != null) task.tag = body.tag
    if (body.tagTone != null) task.tagTone = body.tagTone
    if (body.footer != null) task.footer = body.footer
    if (body.footerIcon != null) task.footerIcon = body.footerIcon
    if (body.assignees != null) task.assignees = body.assignees
    if (body.dot !== undefined) task.dot = body.dot
    if (body.columnId && body.columnId !== task.columnId) {
      task.columnId = body.columnId
      const maxOrder = await BoardTask.findOne({
        projectId: task.projectId,
        columnId: task.columnId,
        _id: { $ne: task._id },
      })
        .sort({ order: -1 })
        .lean()
      task.order = (maxOrder?.order ?? -1) + 1
    }
    if (body.order != null) task.order = body.order
    await task.save()
    await recalcProjectMetrics(task.projectId)
    const p = await Project.findById(task.projectId).lean()
    await logActivity(
      'You',
      body.columnId && body.columnId !== prevCol
        ? `moved a task to ${COLUMN_TITLES[body.columnId] || body.columnId}`
        : `updated task on ${p?.name || 'project'}`,
      'sky'
    )
    res.json(serializeDoc(task.toObject()))
  } catch (e) {
    console.error(e)
    res.status(400).json({ error: String(e.message) })
  }
})

router.delete('/tasks/:taskId', async (req, res) => {
  if (!isConnected()) {
    for (const pid of Object.keys(mem.scrumByProject)) {
      const cols = mem.scrumByProject[pid]
      for (const c of cols) {
        const idx = c.tasks.findIndex((t) => t.id === req.params.taskId)
        if (idx >= 0) {
          c.tasks.splice(idx, 1)
          return res.json({ ok: true })
        }
      }
    }
    return res.status(404).json({ error: 'Not found' })
  }
  try {
    const { taskId } = req.params
    if (!mongoose.isValidObjectId(taskId)) return res.status(400).json({ error: 'Invalid id' })
    const task = await BoardTask.findByIdAndDelete(taskId).lean()
    if (!task) return res.status(404).json({ error: 'Not found' })
    await recalcProjectMetrics(task.projectId)
    await logActivity('You', 'removed a board task', 'red')
    res.json({ ok: true })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: String(e.message) })
  }
})

router.get('/team', async (_req, res) => {
  if (!isConnected()) return res.json(memTeamPayload())
  try {
    const members = (await TeamMember.find().sort({ name: 1 }).lean()).map(serializeDoc)
    const count = members.length
    const phases = await Project.distinct('phase').then((a) => a.filter(Boolean).length || 6)
    const avatarStack = members.slice(0, 4).map((m) => m.avatar)
    const extraCount = Math.max(0, count - 4)
    const avgLoad =
      members.reduce((s, m) => s + (m.workload || 0), 0) / Math.max(1, members.length)
    const overloaded = members.filter((m) => (m.workload || 0) >= 85).length
    const efficiency = Math.max(72, Math.min(99, Math.round(100 - avgLoad * 0.15)))
    res.json({
      members,
      summary: {
        activeContributors: count,
        phases: Math.max(phases, 4),
        avatarStack,
        extraCount,
      },
      systemHealth: { efficiency, overloaded },
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: String(e.message) })
  }
})

router.post('/team', async (req, res) => {
  if (!isConnected()) {
    const body = req.body || {}
    const doc = {
      id: makeId(),
      name: body.name || 'New member',
      role: body.role || 'Contributor',
      roleColor: body.roleColor || 'blue',
      department: body.department || 'General',
      activeProjects: body.activeProjects ?? 0,
      workload: body.workload ?? 40,
      accent: body.accent || 'blue',
      avatar:
        body.avatar ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(body.name || 'user')}`,
      badge: body.badge ?? null,
    }
    mem.members.push(doc)
    return res.status(201).json(doc)
  }
  try {
    const body = req.body || {}
    const doc = await TeamMember.create({
      name: body.name || 'New member',
      role: body.role || 'Contributor',
      roleColor: body.roleColor || 'blue',
      department: body.department || 'General',
      activeProjects: body.activeProjects ?? 0,
      workload: body.workload ?? 40,
      accent: body.accent || 'blue',
      avatar:
        body.avatar ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(body.name || 'user')}`,
      badge: body.badge ?? null,
    })
    await logActivity('You', `added team member ${doc.name}`, 'blue')
    res.status(201).json(serializeDoc(doc.toObject()))
  } catch (e) {
    console.error(e)
    res.status(400).json({ error: String(e.message) })
  }
})

router.patch('/team/:id', async (req, res) => {
  if (!isConnected()) {
    const i = mem.members.findIndex((m) => m.id === req.params.id)
    if (i < 0) return res.status(404).json({ error: 'Not found' })
    mem.members[i] = { ...mem.members[i], ...(req.body || {}) }
    return res.json(mem.members[i])
  }
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' })
    const doc = await TeamMember.findByIdAndUpdate(id, { $set: req.body || {} }, { new: true }).lean()
    if (!doc) return res.status(404).json({ error: 'Not found' })
    res.json(serializeDoc(doc))
  } catch (e) {
    console.error(e)
    res.status(400).json({ error: String(e.message) })
  }
})

router.delete('/team/:id', async (req, res) => {
  if (!isConnected()) {
    const i = mem.members.findIndex((m) => m.id === req.params.id)
    if (i < 0) return res.status(404).json({ error: 'Not found' })
    mem.members.splice(i, 1)
    return res.json({ ok: true })
  }
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' })
    const doc = await TeamMember.findByIdAndDelete(id).lean()
    if (!doc) return res.status(404).json({ error: 'Not found' })
    await Project.updateMany(
      {},
      { $pull: { teamOnProject: { member: new mongoose.Types.ObjectId(id) } } }
    )
    await logActivity('You', `removed ${doc.name} from the team roster`, 'red')
    res.json({ ok: true })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: String(e.message) })
  }
})

router.post('/meetings', async (req, res) => {
  if (!isConnected()) {
    const body = req.body || {}
    const doc = {
      id: makeId(),
      day: body.day || 'TBD',
      title: body.title || 'Meeting',
      time: body.time || 'TBD',
    }
    mem.meetings.push(doc)
    return res.status(201).json(doc)
  }
  try {
    const body = req.body || {}
    const doc = await Meeting.create({
      day: body.day || 'TBD',
      title: body.title || 'Meeting',
      time: body.time || 'TBD',
    })
    res.status(201).json(serializeDoc(doc.toObject()))
  } catch (e) {
    console.error(e)
    res.status(400).json({ error: String(e.message) })
  }
})

router.delete('/meetings/:id', async (req, res) => {
  if (!isConnected()) {
    const i = mem.meetings.findIndex((m) => m.id === req.params.id)
    if (i >= 0) mem.meetings.splice(i, 1)
    return res.json({ ok: true })
  }
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' })
    await Meeting.findByIdAndDelete(id)
    res.json({ ok: true })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: String(e.message) })
  }
})

router.post('/my-tasks', async (req, res) => {
  if (!isConnected()) {
    const body = req.body || {}
    const doc = { id: makeId(), label: body.label || 'New task', done: !!body.done }
    mem.myTasks.push(doc)
    return res.status(201).json(doc)
  }
  try {
    const body = req.body || {}
    const doc = await ChecklistTask.create({
      label: body.label || 'New task',
      done: !!body.done,
    })
    res.status(201).json(serializeDoc(doc.toObject()))
  } catch (e) {
    console.error(e)
    res.status(400).json({ error: String(e.message) })
  }
})

router.patch('/my-tasks/:id', async (req, res) => {
  if (!isConnected()) {
    const i = mem.myTasks.findIndex((t) => t.id === req.params.id)
    if (i < 0) return res.status(404).json({ error: 'Not found' })
    mem.myTasks[i] = { ...mem.myTasks[i], ...(req.body || {}) }
    return res.json(mem.myTasks[i])
  }
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' })
    const doc = await ChecklistTask.findByIdAndUpdate(id, { $set: req.body || {} }, { new: true }).lean()
    if (!doc) return res.status(404).json({ error: 'Not found' })
    res.json(serializeDoc(doc))
  } catch (e) {
    console.error(e)
    res.status(400).json({ error: String(e.message) })
  }
})

router.delete('/my-tasks/:id', async (req, res) => {
  if (!isConnected()) {
    const i = mem.myTasks.findIndex((t) => t.id === req.params.id)
    if (i >= 0) mem.myTasks.splice(i, 1)
    return res.json({ ok: true })
  }
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' })
    await ChecklistTask.findByIdAndDelete(id)
    res.json({ ok: true })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: String(e.message) })
  }
})

module.exports = router
