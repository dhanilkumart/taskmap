const Project = require('./models/Project')
const TeamMember = require('./models/TeamMember')
const BoardTask = require('./models/BoardTask')
const Meeting = require('./models/Meeting')
const ChecklistTask = require('./models/ChecklistTask')
const ActivityItem = require('./models/ActivityItem')
const mock = require('./data/mock')
const { recalcProjectMetrics } = require('./util/metrics')

const avatar = (seed) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`

async function seedAll() {
  if ((await TeamMember.countDocuments()) === 0) {
    const base = mock.teamMembers.map(({ id: _i, ...rest }) => rest)
    const withLeads = [
      ...base,
      {
        name: 'Sarah Jenkins',
        role: 'Product Lead',
        roleColor: 'amber',
        department: 'Product',
        activeProjects: 5,
        workload: 70,
        accent: 'amber',
        avatar: avatar('sarahlead'),
        badge: null,
      },
      {
        name: 'Robert D. Vance',
        role: 'Client Sponsor',
        roleColor: 'sky',
        department: 'Client',
        activeProjects: 1,
        workload: 35,
        accent: 'sky',
        avatar: avatar('robertv'),
        badge: null,
      },
    ]
    await TeamMember.insertMany(withLeads)
    console.log('[seed] TeamMember:', withLeads.length)
  }

  const mSarah = await TeamMember.findOne({ name: /Sarah Jenkins/i })
  const mElena = await TeamMember.findOne({ name: /Elena Rodriguez/i })
  const mRobert = await TeamMember.findOne({ name: /Robert D\. Vance/i })

  if ((await Project.countDocuments()) === 0) {
    const card = mock.projects[0]
    const d = mock.projectDetail.p1
    const p1 = {
      name: d.title,
      client: d.client.name,
      category: card.category,
      categoryColor: card.categoryColor,
      progress: card.progress,
      status: card.status,
      statusTone: card.statusTone,
      dueDate: card.dueDate,
      phase: card.phase,
      start: card.start,
      deadline: card.deadline,
      priority: card.priority,
      priorityTone: card.priorityTone,
      heroGradient: card.heroGradient,
      team: card.team,
      badges: d.badges,
      description: d.description,
      lead: d.lead,
      startDate: d.startDate,
      phaseProgress: d.phaseProgress,
      phaseLabel: d.phaseLabel,
      clientInfo: d.client,
      metrics: {
        features: 42,
        openTasks: 18,
        completedTasks: 124,
        meetingsHeld: 12,
      },
      teamOnProject: [
        mSarah && { member: mSarah._id, role: 'Product Lead', badge: 'INTERNAL', badgeTone: 'dark' },
        mElena && { member: mElena._id, role: 'Lead UI Architect', badge: 'INTERNAL', badgeTone: 'dark' },
        mRobert && { member: mRobert._id, role: 'Client Sponsor', badge: 'CLIENT', badgeTone: 'blue' },
      ].filter(Boolean),
    }

    const p2 = { ...mock.projects[1] }
    delete p2.id
    const p3 = { ...mock.projects[2] }
    delete p3.id

    await Project.insertMany([p1, p2, p3])
    console.log('[seed] Project: 3')
  }

  const projects = await Project.find().sort({ createdAt: 1 }).lean()
  const firstProjectId = projects[0]?._id

  if (firstProjectId && (await BoardTask.countDocuments()) === 0) {
    const tasks = []
    let order = 0
    for (const col of mock.scrumColumns) {
      for (const t of col.tasks) {
        tasks.push({
          projectId: firstProjectId,
          columnId: col.id,
          order: order++,
          tag: t.tag,
          tagTone: t.tagTone,
          title: t.title,
          footer: t.footer,
          footerIcon: t.footerIcon,
          assignees: t.assignees,
          dot: t.dot,
        })
      }
    }
    if (projects[1]) {
      tasks.push({
        projectId: projects[1]._id,
        columnId: 'todo',
        order: 0,
        tag: 'DEV',
        tagTone: 'blue',
        title: 'Payment rails integration',
        footer: 'Nov 02',
        footerIcon: 'calendar',
        assignees: [mock.projects[1].team[0]],
        dot: null,
      })
    }
    if (projects[2]) {
      tasks.push({
        projectId: projects[2]._id,
        columnId: 'backlog',
        order: 0,
        tag: 'STRATEGY',
        tagTone: 'amber',
        title: 'Stakeholder alignment workshop',
        footer: 'Backlog',
        footerIcon: 'sync',
        assignees: [mock.projects[2].team[0]],
        dot: null,
      })
    }
    await BoardTask.insertMany(tasks)
    console.log('[seed] BoardTask:', tasks.length)
  }

  for (const p of await Project.find()) {
    await recalcProjectMetrics(p._id)
  }

  if ((await Meeting.countDocuments()) === 0) {
    await Meeting.insertMany(mock.meetings.map(({ id: _i, ...rest }) => rest))
    console.log('[seed] Meeting:', mock.meetings.length)
  }

  if ((await ChecklistTask.countDocuments()) === 0) {
    await ChecklistTask.insertMany(mock.myTasks.map(({ id: _i, ...rest }) => rest))
    console.log('[seed] ChecklistTask:', mock.myTasks.length)
  }

  if ((await ActivityItem.countDocuments()) === 0) {
    await ActivityItem.insertMany(mock.recentActivity.map(({ id: _i, ...rest }) => rest))
    console.log('[seed] ActivityItem:', mock.recentActivity.length)
  }
}

module.exports = { seedAll }
