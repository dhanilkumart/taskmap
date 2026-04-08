export const DEFAULT_PROJECT_ID = 'atlas-checkout'

const STORAGE_KEY = 'taskmap-workspace-v3'
const MAX_ACTIVITY = 12
const BOARD_ORDER = ['backlog', 'todo', 'inprogress', 'review', 'done'] as const

const COLUMN_TITLES = {
  backlog: 'Backlog',
  todo: 'Ready',
  inprogress: 'In Progress',
  review: 'Review',
  done: 'Done',
} as const

const STATUS_TONE = {
  'ON TRACK': 'success',
  'AT RISK': 'danger',
  PAUSED: 'info',
  DONE: 'dark',
} as const

const CATEGORY_STYLE: Record<string, { color: string; gradient: string }> = {
  PRODUCT: {
    color: 'blue',
    gradient: 'linear-gradient(135deg, #dbeafe 0%, #e0f2fe 55%, #fae8ff 100%)',
  },
  PLATFORM: {
    color: 'violet',
    gradient: 'linear-gradient(135deg, #ede9fe 0%, #ddd6fe 48%, #e0f2fe 100%)',
  },
  MOBILE: {
    color: 'sky',
    gradient: 'linear-gradient(135deg, #cffafe 0%, #e0f2fe 52%, #dbeafe 100%)',
  },
  CONTENT: {
    color: 'amber',
    gradient: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 45%, #ffedd5 100%)',
  },
}

type ProjectStatus = keyof typeof STATUS_TONE
type ColumnId = (typeof BOARD_ORDER)[number]
type DotTone = 'blue' | 'sky' | 'red'

export type DashboardStats = {
  totalProjects: number
  activeProjects: number
  atRiskProjects: number
  completedProjects: number
  openTasks: number
  dueSoon: number
}

export type ProjectCard = {
  id: string
  name: string
  client: string
  category: string
  categoryColor: string
  progress: number
  status: string
  statusTone: string
  dueDate: string
  phase?: string
  start?: string
  deadline?: string
  priority?: string
  priorityTone?: string
  heroGradient?: string
  team: string[]
}

export type Meeting = { id: string; day: string; title: string; time: string }
export type MyTask = { id: string; label: string; done: boolean }

export type Activity = {
  id: string
  user: string
  action: string
  time: string
  dot: DotTone
}

export type TaskAssignee = {
  id: string
  name: string
  avatar: string
}

export type TaskListItem = {
  id: string
  projectId: string
  projectName: string
  client: string
  columnId: string
  columnTitle: string
  tag: string
  tagTone: string
  title: string
  footer: string
  footerIcon: string
  assignees: TaskAssignee[]
  dot: string | null
}

export type ProjectMeeting = Meeting & {
  projectId: string
  projectName: string
  client: string
}

export type DashboardPayload = {
  stats: DashboardStats
  projects: ProjectCard[]
  focusTasks: TaskListItem[]
  meetings: ProjectMeeting[]
  myTasks: MyTask[]
  recentActivity: Activity[]
}

export type ProjectDetail = {
  project: ProjectCard
  badges: { label: string; tone: string }[]
  title: string
  description: string
  sprintGoal: string
  startDate: string
  deadline: string
  lead: string
  phaseProgress: number
  phaseLabel: string
  teamMembers: {
    id: string
    name: string
    role: string
    badge: string
    badgeTone: string
    avatar: string
  }[]
  availableMembers: {
    id: string
    name: string
  }[]
  client: {
    name: string
    tagline: string
    contactName: string
    email: string
    hq: string
  }
  stats: { key: string; label: string; value: number; tone: string; icon: string }[]
  meetings: Meeting[]
}

export type ScrumTask = {
  id: string
  tag: string
  tagTone: string
  title: string
  footer: string
  footerIcon: string
  assignees: string[]
  dot: string | null
}

export type ScrumColumn = { id: string; title: string; tasks: ScrumTask[] }

export type ScrumPayload = {
  project: { id: string; name: string; client: string; subtitle: string; team: string[] }
  summary: {
    total: number
    backlog: number
    ready: number
    inProgress: number
    review: number
    done: number
  }
  columns: ScrumColumn[]
}

export type TeamMember = {
  id: string
  name: string
  role: string
  roleColor: string
  department: string
  activeProjects: number
  projectNames: string[]
  workload: number
  accent: string
  avatar: string
  badge: number | null
}

export type TeamPayload = {
  members: TeamMember[]
  summary: {
    activeContributors: number
    phases: number
    avatarStack: string[]
    extraCount: number
  }
  systemHealth: { efficiency: number; overloaded: number }
}

export type TaskIndexPayload = {
  tasks: TaskListItem[]
  projects: ProjectCard[]
  summary: {
    total: number
    backlog: number
    ready: number
    inProgress: number
    review: number
    done: number
  }
}

export type ProjectCreatePayload = {
  name: string
  client: string
  category: string
  priority: string
  deadline: string
  description?: string
}

export type ProjectUpdatePayload = Partial<{
  name: string
  client: string
  category: string
  progress: number
  status: ProjectStatus
  dueDate: string
  phase: string
  start: string
  deadline: string
  priority: string
  description: string
  sprintGoal: string
  startDate: string
  leadMemberId: string
  phaseLabel: string
  clientTagline: string
  clientContactName: string
  clientEmail: string
  clientHq: string
}>

type StoredTeamMember = Omit<TeamMember, 'activeProjects' | 'projectNames'>
type StoredScrumTask = Omit<ScrumTask, 'assignees'> & { assigneeIds: string[] }
type StoredScrumColumn = { id: ColumnId; title: string; tasks: StoredScrumTask[] }
type ProjectTeamSlot = { memberId: string; role: string; badge: string; badgeTone: string }

type StoredProject = {
  id: string
  name: string
  client: string
  category: string
  categoryColor: string
  progress: number
  status: ProjectStatus
  dueDate: string
  phase: string
  start: string
  deadline: string
  priority: string
  priorityTone: string
  heroGradient: string
  description: string
  sprintGoal: string
  startDate: string
  leadMemberId: string
  phaseLabel: string
  clientInfo: {
    name: string
    tagline: string
    contactName: string
    email: string
    hq: string
  }
  teamSlots: ProjectTeamSlot[]
  featureCount: number
  meetings: Meeting[]
  board: StoredScrumColumn[]
}

type WorkspaceState = {
  projects: StoredProject[]
  teamMembers: StoredTeamMember[]
  myTasks: MyTask[]
  recentActivity: Activity[]
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function makeId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function makeAvatar(name: string, from: string, to: string) {
  const initials = getInitials(name)
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img" aria-label="${name}">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${from}" />
          <stop offset="100%" stop-color="${to}" />
        </linearGradient>
      </defs>
      <rect width="96" height="96" rx="28" fill="url(#g)" />
      <text
        x="50%"
        y="54%"
        text-anchor="middle"
        dominant-baseline="middle"
        font-family="Plus Jakarta Sans, Arial, sans-serif"
        font-size="34"
        font-weight="700"
        fill="#ffffff"
      >
        ${initials}
      </text>
    </svg>
  `.trim()
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function todayDisplay() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function shortDayLabel(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value)
  if (Number.isNaN(date.getTime())) return 'TBD'
  return date
    .toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
    })
    .toUpperCase()
}

function parseDisplayDate(value: string) {
  const ms = Date.parse(value)
  return Number.isNaN(ms) ? null : new Date(ms)
}

function normalizeCategory(value: string) {
  const key = value.trim().toUpperCase() || 'PRODUCT'
  return CATEGORY_STYLE[key] ? key : 'PRODUCT'
}

function categoryColor(category: string) {
  return CATEGORY_STYLE[normalizeCategory(category)]?.color ?? 'blue'
}

function categoryGradient(category: string) {
  return CATEGORY_STYLE[normalizeCategory(category)]?.gradient ?? CATEGORY_STYLE.PRODUCT.gradient
}

function priorityTone(priority: string) {
  const normalized = priority.trim().toUpperCase()
  if (normalized === 'CRITICAL' || normalized === 'HIGH') return 'danger'
  if (normalized === 'LOW') return 'muted'
  return 'info'
}

function createEmptyBoard(tasks: Partial<Record<ColumnId, StoredScrumTask[]>> = {}) {
  return BOARD_ORDER.map((columnId) => ({
    id: columnId,
    title: COLUMN_TITLES[columnId],
    tasks: clone(tasks[columnId] ?? []),
  })) satisfies StoredScrumColumn[]
}

function createSeedState(): WorkspaceState {
  const teamMembers: StoredTeamMember[] = [
    {
      id: 'm_aisha',
      name: 'Aisha Khan',
      role: 'Product Lead',
      roleColor: 'blue',
      department: 'Product',
      workload: 76,
      accent: 'blue',
      avatar: makeAvatar('Aisha Khan', '#2563eb', '#1d4ed8'),
      badge: 2,
    },
    {
      id: 'm_neel',
      name: 'Neel Shah',
      role: 'Design Lead',
      roleColor: 'rose',
      department: 'Design',
      workload: 71,
      accent: 'rose',
      avatar: makeAvatar('Neel Shah', '#f97316', '#ef4444'),
      badge: null,
    },
    {
      id: 'm_rhea',
      name: 'Rhea Patel',
      role: 'Frontend Engineer',
      roleColor: 'sky',
      department: 'Engineering',
      workload: 83,
      accent: 'sky',
      avatar: makeAvatar('Rhea Patel', '#0ea5e9', '#2563eb'),
      badge: 1,
    },
    {
      id: 'm_omar',
      name: 'Omar Hassan',
      role: 'Backend Engineer',
      roleColor: 'violet',
      department: 'Engineering',
      workload: 67,
      accent: 'violet',
      avatar: makeAvatar('Omar Hassan', '#8b5cf6', '#6366f1'),
      badge: null,
    },
    {
      id: 'm_sofia',
      name: 'Sofia Mendes',
      role: 'QA Lead',
      roleColor: 'emerald',
      department: 'Quality',
      workload: 64,
      accent: 'emerald',
      avatar: makeAvatar('Sofia Mendes', '#10b981', '#14b8a6'),
      badge: null,
    },
    {
      id: 'm_mason',
      name: 'Mason Brooks',
      role: 'Technical Writer',
      roleColor: 'amber',
      department: 'Content',
      workload: 42,
      accent: 'amber',
      avatar: makeAvatar('Mason Brooks', '#f59e0b', '#fb7185'),
      badge: null,
    },
  ]

  const projects: StoredProject[] = [
    {
      id: DEFAULT_PROJECT_ID,
      name: 'Atlas Checkout Revamp',
      client: 'Northstar Retail',
      category: 'PRODUCT',
      categoryColor: categoryColor('PRODUCT'),
      progress: 68,
      status: 'ON TRACK',
      dueDate: 'Apr 30, 2026',
      phase: 'Sprint 3',
      start: 'Mar 04, 2026',
      deadline: 'Apr 30, 2026',
      priority: 'High',
      priorityTone: priorityTone('High'),
      heroGradient: categoryGradient('PRODUCT'),
      description:
        'Refresh checkout from cart to confirmation so the flow is faster on mobile and clearer under failure.',
      sprintGoal: 'Ship the new shipping, payment, and error recovery flow this month.',
      startDate: 'Mar 04, 2026',
      leadMemberId: 'm_aisha',
      phaseLabel: 'Build sprint',
      clientInfo: {
        name: 'Northstar Retail',
        tagline: 'Omnichannel commerce platform',
        contactName: 'Jordan Lee',
        email: 'jordan.lee@northstar.example',
        hq: 'Bengaluru, India',
      },
      teamSlots: [
        { memberId: 'm_aisha', role: 'Sprint lead', badge: 'LEAD', badgeTone: 'dark' },
        { memberId: 'm_neel', role: 'Checkout UX', badge: 'CORE', badgeTone: 'blue' },
        { memberId: 'm_rhea', role: 'Web app', badge: 'CORE', badgeTone: 'blue' },
        { memberId: 'm_omar', role: 'Payments API', badge: 'CORE', badgeTone: 'blue' },
        { memberId: 'm_sofia', role: 'Release QA', badge: 'QA', badgeTone: 'blue' },
      ],
      featureCount: 12,
      meetings: [
        { id: 'meet_atlas_1', day: 'APR 08', title: 'Sprint planning and dependency review', time: '10:00 AM - 10:45 AM' },
        { id: 'meet_atlas_2', day: 'APR 10', title: 'Stakeholder review of checkout prototype', time: '4:00 PM - 4:30 PM' },
      ],
      board: createEmptyBoard({
        backlog: [
          {
            id: 'atlas_b1',
            tag: 'RESEARCH',
            tagTone: 'blue',
            title: 'Validate guest checkout analytics tags',
            footer: 'Due Apr 11',
            footerIcon: 'calendar',
            assigneeIds: ['m_aisha'],
            dot: null,
          },
        ],
        todo: [
          {
            id: 'atlas_t1',
            tag: 'UX',
            tagTone: 'pink',
            title: 'Finalize payment failure and retry states',
            footer: 'Ready for handoff',
            footerIcon: 'sync',
            assigneeIds: ['m_neel'],
            dot: null,
          },
        ],
        inprogress: [
          {
            id: 'atlas_p1',
            tag: 'FRONTEND',
            tagTone: 'dark',
            title: 'Implement shipping step responsive layout',
            footer: 'In progress',
            footerIcon: 'sync',
            assigneeIds: ['m_rhea'],
            dot: null,
          },
        ],
        review: [
          {
            id: 'atlas_r1',
            tag: 'QA',
            tagTone: 'blue',
            title: 'Regression pass for promo code rules',
            footer: 'Needs QA signoff',
            footerIcon: 'sync',
            assigneeIds: ['m_sofia'],
            dot: 'red',
          },
        ],
        done: [
          {
            id: 'atlas_d1',
            tag: 'FLOW',
            tagTone: 'blue',
            title: 'Streamline guest checkout entry point',
            footer: 'Shipped this sprint',
            footerIcon: 'sync',
            assigneeIds: ['m_rhea', 'm_aisha'],
            dot: null,
          },
        ],
      }),
    },
    {
      id: 'helio-bi',
      name: 'Helio BI Migration',
      client: 'Helio Health',
      category: 'PLATFORM',
      categoryColor: categoryColor('PLATFORM'),
      progress: 42,
      status: 'AT RISK',
      dueDate: 'May 14, 2026',
      phase: 'Migration wave 2',
      start: 'Feb 20, 2026',
      deadline: 'May 14, 2026',
      priority: 'Critical',
      priorityTone: priorityTone('Critical'),
      heroGradient: categoryGradient('PLATFORM'),
      description:
        'Move executive reporting from legacy dashboards to the new warehouse model without breaking KPI visibility.',
      sprintGoal: 'Finish semantic layer validation and unblock the executive rollout before May reporting.',
      startDate: 'Feb 20, 2026',
      leadMemberId: 'm_omar',
      phaseLabel: 'Migration wave',
      clientInfo: {
        name: 'Helio Health',
        tagline: 'Healthcare analytics provider',
        contactName: 'Marta Silva',
        email: 'marta.silva@helio.example',
        hq: 'London, UK',
      },
      teamSlots: [
        { memberId: 'm_omar', role: 'Technical lead', badge: 'LEAD', badgeTone: 'dark' },
        { memberId: 'm_sofia', role: 'Validation and QA', badge: 'QA', badgeTone: 'blue' },
        { memberId: 'm_aisha', role: 'Delivery planning', badge: 'CORE', badgeTone: 'blue' },
      ],
      featureCount: 9,
      meetings: [
        { id: 'meet_helio_1', day: 'APR 09', title: 'Warehouse cutover checkpoint', time: '6:00 PM - 6:30 PM' },
      ],
      board: createEmptyBoard({
        backlog: [
          {
            id: 'helio_b1',
            tag: 'DATA',
            tagTone: 'blue',
            title: 'Audit row-level permission gaps',
            footer: 'Pending security signoff',
            footerIcon: 'sync',
            assigneeIds: ['m_omar'],
            dot: 'red',
          },
        ],
        todo: [
          {
            id: 'helio_t1',
            tag: 'DOCS',
            tagTone: 'muted',
            title: 'Update KPI mapping sheet for finance',
            footer: 'Ready for review',
            footerIcon: 'sync',
            assigneeIds: ['m_aisha'],
            dot: null,
          },
        ],
        inprogress: [
          {
            id: 'helio_p1',
            tag: 'PIPELINE',
            tagTone: 'dark',
            title: 'Backfill historical appointments table',
            footer: 'Due Apr 12',
            footerIcon: 'calendar',
            assigneeIds: ['m_omar'],
            dot: 'red',
          },
        ],
        review: [
          {
            id: 'helio_r1',
            tag: 'QA',
            tagTone: 'blue',
            title: 'Verify parity on executive revenue widgets',
            footer: 'Needs finance validation',
            footerIcon: 'sync',
            assigneeIds: ['m_sofia'],
            dot: null,
          },
        ],
        done: [],
      }),
    },
    {
      id: 'docs-hub',
      name: 'Support Knowledge Hub Refresh',
      client: 'Northstar Retail',
      category: 'CONTENT',
      categoryColor: categoryColor('CONTENT'),
      progress: 100,
      status: 'DONE',
      dueDate: 'Apr 02, 2026',
      phase: 'Closed',
      start: 'Jan 16, 2026',
      deadline: 'Apr 02, 2026',
      priority: 'Low',
      priorityTone: priorityTone('Low'),
      heroGradient: categoryGradient('CONTENT'),
      description:
        'Rewrite and reorganize help content so support and operations teams can answer common order queries faster.',
      sprintGoal: 'Archive duplicate content and ship the new self-serve help structure.',
      startDate: 'Jan 16, 2026',
      leadMemberId: 'm_mason',
      phaseLabel: 'Delivered',
      clientInfo: {
        name: 'Northstar Retail',
        tagline: 'Omnichannel commerce platform',
        contactName: 'Jordan Lee',
        email: 'jordan.lee@northstar.example',
        hq: 'Bengaluru, India',
      },
      teamSlots: [
        { memberId: 'm_mason', role: 'Content lead', badge: 'LEAD', badgeTone: 'dark' },
        { memberId: 'm_neel', role: 'Information design', badge: 'CORE', badgeTone: 'blue' },
      ],
      featureCount: 5,
      meetings: [
        { id: 'meet_docs_1', day: 'APR 03', title: 'Retrospective and handoff', time: '1:00 PM - 1:30 PM' },
      ],
      board: createEmptyBoard({
        done: [
          {
            id: 'docs_d1',
            tag: 'CONTENT',
            tagTone: 'blue',
            title: 'Rewrite failed payment support article',
            footer: 'Published',
            footerIcon: 'sync',
            assigneeIds: ['m_mason'],
            dot: null,
          },
          {
            id: 'docs_d2',
            tag: 'DESIGN',
            tagTone: 'pink',
            title: 'Ship updated help navigation and page templates',
            footer: 'Published',
            footerIcon: 'sync',
            assigneeIds: ['m_neel'],
            dot: null,
          },
        ],
      }),
    },
  ]

  return {
    projects,
    teamMembers,
    myTasks: [
      { id: 'my_1', label: 'Review next sprint scope with Aisha', done: false },
      { id: 'my_2', label: 'Update risk note for Helio migration', done: false },
      { id: 'my_3', label: 'Prepare Friday status summary', done: true },
      { id: 'my_4', label: 'Check overdue tasks in review columns', done: false },
    ],
    recentActivity: [
      {
        id: 'activity_1',
        user: 'Aisha Khan',
        action: 'locked sprint scope for Atlas Checkout Revamp',
        time: 'Today, 9:20 AM',
        dot: 'blue',
      },
      {
        id: 'activity_2',
        user: 'Omar Hassan',
        action: 'flagged Helio BI Migration as at risk',
        time: 'Today, 8:10 AM',
        dot: 'red',
      },
      {
        id: 'activity_3',
        user: 'Sofia Mendes',
        action: 'moved a validation task into review',
        time: 'Yesterday, 6:05 PM',
        dot: 'sky',
      },
      {
        id: 'activity_4',
        user: 'Mason Brooks',
        action: 'closed the Support Knowledge Hub Refresh project',
        time: 'Yesterday, 2:45 PM',
        dot: 'blue',
      },
    ],
  }
}

function readState(): WorkspaceState {
  if (typeof window === 'undefined') return createSeedState()
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    const seeded = createSeedState()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
    return seeded
  }

  try {
    return JSON.parse(raw) as WorkspaceState
  } catch {
    const seeded = createSeedState()
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
    return seeded
  }
}

function writeState(state: WorkspaceState) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function getProjectOrFallback(state: WorkspaceState, projectId?: string) {
  if (projectId) {
    const exact = state.projects.find((project) => project.id === projectId)
    if (exact) return exact
  }
  return state.projects[0] ?? null
}

function resolveMember(state: WorkspaceState, memberId: string) {
  return state.teamMembers.find((member) => member.id === memberId) ?? null
}

function resolveProjectMembers(state: WorkspaceState, project: StoredProject) {
  return project.teamSlots
    .map((slot) => {
      const member = resolveMember(state, slot.memberId)
      if (!member) return null
      return { slot, member }
    })
    .filter((value): value is { slot: ProjectTeamSlot; member: StoredTeamMember } => Boolean(value))
}

function countColumnTasks(project: StoredProject, columnId: ColumnId) {
  return project.board.find((column) => column.id === columnId)?.tasks.length ?? 0
}

function countTotalTasks(project: StoredProject) {
  return project.board.reduce((total, column) => total + column.tasks.length, 0)
}

function countOpenTasks(project: StoredProject) {
  return countTotalTasks(project) - countColumnTasks(project, 'done')
}

function memberProjectNames(state: WorkspaceState, memberId: string) {
  return state.projects
    .filter((project) => project.teamSlots.some((slot) => slot.memberId === memberId))
    .map((project) => project.name)
}

function buildProjectBadges(project: StoredProject) {
  return [
    { label: project.phaseLabel.toUpperCase(), tone: 'blue' },
    {
      label: project.status === 'DONE' ? 'DELIVERED' : project.status,
      tone: project.status === 'AT RISK' ? 'red' : project.status === 'DONE' ? 'dark' : 'muted',
    },
  ]
}

function projectLeadName(state: WorkspaceState, project: StoredProject) {
  return resolveMember(state, project.leadMemberId)?.name ?? 'Unassigned'
}

function serializeProjectCard(state: WorkspaceState, project: StoredProject): ProjectCard {
  return {
    id: project.id,
    name: project.name,
    client: project.client,
    category: project.category,
    categoryColor: project.categoryColor,
    progress: project.progress,
    status: project.status,
    statusTone: STATUS_TONE[project.status],
    dueDate: project.dueDate,
    phase: project.phase,
    start: project.start,
    deadline: project.deadline,
    priority: project.priority,
    priorityTone: project.priorityTone,
    heroGradient: project.heroGradient,
    team: resolveProjectMembers(state, project).map(({ member }) => member.avatar),
  }
}

function serializeTaskItem(
  state: WorkspaceState,
  project: StoredProject,
  column: StoredScrumColumn,
  task: StoredScrumTask
): TaskListItem {
  return {
    id: task.id,
    projectId: project.id,
    projectName: project.name,
    client: project.client,
    columnId: column.id,
    columnTitle: column.title,
    tag: task.tag,
    tagTone: task.tagTone,
    title: task.title,
    footer: task.footer,
    footerIcon: task.footerIcon,
    assignees: task.assigneeIds
      .map((memberId) => resolveMember(state, memberId))
      .filter((member): member is StoredTeamMember => Boolean(member))
      .map((member) => ({
        id: member.id,
        name: member.name,
        avatar: member.avatar,
      })),
    dot: task.dot,
  }
}

function flattenedTasks(state: WorkspaceState) {
  return state.projects.flatMap((project) =>
    project.board.flatMap((column) => column.tasks.map((task) => serializeTaskItem(state, project, column, task)))
  )
}

function flattenedMeetings(state: WorkspaceState) {
  return state.projects.flatMap((project) =>
    project.meetings.map((meeting) => ({
      ...meeting,
      projectId: project.id,
      projectName: project.name,
      client: project.client,
    }))
  )
}

function pushActivity(state: WorkspaceState, action: string, user = 'You', dot: DotTone = 'blue') {
  state.recentActivity.unshift({
    id: makeId('activity'),
    user,
    action,
    time: 'Just now',
    dot,
  })
  state.recentActivity = state.recentActivity.slice(0, MAX_ACTIVITY)
}

function serializeDashboard(state: WorkspaceState): DashboardPayload {
  const projects = state.projects.map((project) => serializeProjectCard(state, project))
  const tasks = flattenedTasks(state)
  const meetings = flattenedMeetings(state)

  return {
    stats: {
      totalProjects: projects.length,
      activeProjects: state.projects.filter((project) => project.status === 'ON TRACK' || project.status === 'PAUSED').length,
      atRiskProjects: state.projects.filter((project) => project.status === 'AT RISK').length,
      completedProjects: state.projects.filter((project) => project.status === 'DONE').length,
      openTasks: state.projects.reduce((sum, project) => sum + countOpenTasks(project), 0),
      dueSoon: state.projects.filter((project) => {
        if (project.status === 'DONE') return false
        const date = parseDisplayDate(project.deadline)
        if (!date) return false
        const diff = (date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        return diff <= 14
      }).length,
    },
    projects,
    focusTasks: tasks
      .filter((task) => task.columnId !== 'done')
      .sort(
        (left, right) =>
          BOARD_ORDER.indexOf(left.columnId as ColumnId) - BOARD_ORDER.indexOf(right.columnId as ColumnId)
      )
      .slice(0, 8),
    meetings: meetings.slice(0, 6),
    myTasks: clone(state.myTasks),
    recentActivity: clone(state.recentActivity),
  }
}

function serializeProjectDetail(state: WorkspaceState, project: StoredProject): ProjectDetail {
  const teamMembers = resolveProjectMembers(state, project)

  return {
    project: serializeProjectCard(state, project),
    badges: buildProjectBadges(project),
    title: project.name,
    description: project.description,
    sprintGoal: project.sprintGoal,
    startDate: project.startDate,
    deadline: project.deadline,
    lead: projectLeadName(state, project),
    phaseProgress: project.progress,
    phaseLabel: project.phaseLabel,
    teamMembers: teamMembers.map(({ slot, member }) => ({
      id: member.id,
      name: member.name,
      role: slot.role,
      badge: slot.badge,
      badgeTone: slot.badgeTone,
      avatar: member.avatar,
    })),
    availableMembers: state.teamMembers.map((member) => ({
      id: member.id,
      name: member.name,
    })),
    client: clone(project.clientInfo),
    stats: [
      { key: 'scope', label: 'Scope items', value: project.featureCount, tone: 'neutral', icon: 'list' },
      { key: 'open', label: 'Open tasks', value: countOpenTasks(project), tone: 'danger', icon: 'clipboard' },
      { key: 'review', label: 'In review', value: countColumnTasks(project, 'review'), tone: 'info', icon: 'users' },
      { key: 'done', label: 'Done', value: countColumnTasks(project, 'done'), tone: 'success', icon: 'check' },
    ],
    meetings: clone(project.meetings),
  }
}

function serializeScrumTask(state: WorkspaceState, task: StoredScrumTask): ScrumTask {
  return {
    id: task.id,
    tag: task.tag,
    tagTone: task.tagTone,
    title: task.title,
    footer: task.footer,
    footerIcon: task.footerIcon,
    assignees: task.assigneeIds
      .map((memberId) => resolveMember(state, memberId)?.avatar ?? null)
      .filter((avatar): avatar is string => Boolean(avatar)),
    dot: task.dot,
  }
}

function serializeScrum(state: WorkspaceState, project: StoredProject): ScrumPayload {
  return {
    project: {
      id: project.id,
      name: project.name,
      client: project.client,
      subtitle: `${project.phase} - ${project.phaseLabel}`,
      team: resolveProjectMembers(state, project).map(({ member }) => member.avatar),
    },
    summary: {
      total: countTotalTasks(project),
      backlog: countColumnTasks(project, 'backlog'),
      ready: countColumnTasks(project, 'todo'),
      inProgress: countColumnTasks(project, 'inprogress'),
      review: countColumnTasks(project, 'review'),
      done: countColumnTasks(project, 'done'),
    },
    columns: project.board.map((column) => ({
      id: column.id,
      title: column.title,
      tasks: column.tasks.map((task) => serializeScrumTask(state, task)),
    })),
  }
}

function serializeTeamPayload(state: WorkspaceState): TeamPayload {
  const members = state.teamMembers.map((member) => {
    const projectNames = memberProjectNames(state, member.id)
    return {
      ...clone(member),
      activeProjects: projectNames.length,
      projectNames,
    }
  })

  const averageLoad =
    members.reduce((sum, member) => sum + member.workload, 0) / Math.max(1, members.length)

  return {
    members,
    summary: {
      activeContributors: members.filter((member) => member.activeProjects > 0).length,
      phases: Math.max(new Set(state.projects.map((project) => project.phase)).size, 1),
      avatarStack: members.slice(0, 4).map((member) => member.avatar),
      extraCount: Math.max(0, members.length - 4),
    },
    systemHealth: {
      efficiency: Math.max(72, Math.min(99, Math.round(100 - averageLoad * 0.18))),
      overloaded: members.filter((member) => member.workload >= 80).length,
    },
  }
}

function serializeTaskIndex(state: WorkspaceState): TaskIndexPayload {
  const tasks = flattenedTasks(state)
  return {
    tasks,
    projects: state.projects.map((project) => serializeProjectCard(state, project)),
    summary: {
      total: tasks.length,
      backlog: tasks.filter((task) => task.columnId === 'backlog').length,
      ready: tasks.filter((task) => task.columnId === 'todo').length,
      inProgress: tasks.filter((task) => task.columnId === 'inprogress').length,
      review: tasks.filter((task) => task.columnId === 'review').length,
      done: tasks.filter((task) => task.columnId === 'done').length,
    },
  }
}

function mutateState<T>(mutator: (state: WorkspaceState) => T): Promise<T> {
  const state = readState()
  const result = mutator(state)
  writeState(state)
  return Promise.resolve(clone(result))
}

export function resetDemoData() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY)
  }
  return Promise.resolve()
}

export function fetchDashboard() {
  return Promise.resolve(serializeDashboard(readState()))
}

export function fetchProjects() {
  const state = readState()
  return Promise.resolve(state.projects.map((project) => serializeProjectCard(state, project)))
}

export function fetchTasks() {
  return Promise.resolve(serializeTaskIndex(readState()))
}

export function fetchProjectDetail(projectId: string) {
  const state = readState()
  const project = getProjectOrFallback(state, projectId)
  return Promise.resolve(project ? serializeProjectDetail(state, project) : null)
}

export function fetchScrum(projectId: string) {
  const state = readState()
  const project = getProjectOrFallback(state, projectId)
  return Promise.resolve(project ? serializeScrum(state, project) : null)
}

export function fetchTeam() {
  return Promise.resolve(serializeTeamPayload(readState()))
}

export function createProject(payload: ProjectCreatePayload) {
  return mutateState((state) => {
    const category = normalizeCategory(payload.category)
    const project: StoredProject = {
      id: makeId('project'),
      name: payload.name,
      client: payload.client,
      category,
      categoryColor: categoryColor(category),
      progress: 0,
      status: 'ON TRACK',
      dueDate: payload.deadline,
      phase: 'Planning',
      start: todayDisplay(),
      deadline: payload.deadline,
      priority: payload.priority,
      priorityTone: priorityTone(payload.priority),
      heroGradient: categoryGradient(category),
      description:
        payload.description?.trim() ||
        `Kick off ${payload.name} with clear scope, owners, milestones, and a board the team can execute against.`,
      sprintGoal: 'Lock the first sprint scope and start delivery with clear owners.',
      startDate: todayDisplay(),
      leadMemberId: state.teamMembers[0]?.id ?? '',
      phaseLabel: 'Planning',
      clientInfo: {
        name: payload.client,
        tagline: `${payload.category.toLowerCase()} program`,
        contactName: 'Primary stakeholder',
        email: 'stakeholder@example.com',
        hq: 'Remote',
      },
      teamSlots: state.teamMembers.slice(0, 3).map((member, index) => ({
        memberId: member.id,
        role: index === 0 ? 'Project lead' : index === 1 ? 'Design and delivery' : 'Engineering',
        badge: index === 0 ? 'LEAD' : 'CORE',
        badgeTone: index === 0 ? 'dark' : 'blue',
      })),
      featureCount: 6,
      meetings: [],
      board: createEmptyBoard(),
    }
    state.projects.unshift(project)
    pushActivity(state, `created project "${project.name}"`, 'You', 'blue')
    return serializeProjectCard(state, project)
  })
}

export function updateProject(projectId: string, payload: ProjectUpdatePayload) {
  return mutateState((state) => {
    const project = state.projects.find((item) => item.id === projectId)
    if (!project) return null

    if (payload.name != null) project.name = payload.name
    if (payload.client != null) {
      project.client = payload.client
      project.clientInfo.name = payload.client
    }
    if (payload.category != null) {
      const category = normalizeCategory(payload.category)
      project.category = category
      project.categoryColor = categoryColor(category)
      project.heroGradient = categoryGradient(category)
    }
    if (payload.progress != null) {
      project.progress = Math.max(0, Math.min(100, payload.progress))
      if (project.progress === 100) project.status = 'DONE'
    }
    if (payload.status != null) project.status = payload.status
    if (payload.dueDate != null) project.dueDate = payload.dueDate
    if (payload.phase != null) project.phase = payload.phase
    if (payload.start != null) project.start = payload.start
    if (payload.deadline != null) {
      project.deadline = payload.deadline
      project.dueDate = payload.deadline
    }
    if (payload.priority != null) {
      project.priority = payload.priority
      project.priorityTone = priorityTone(payload.priority)
    }
    if (payload.description != null) project.description = payload.description
    if (payload.sprintGoal != null) project.sprintGoal = payload.sprintGoal
    if (payload.startDate != null) project.startDate = payload.startDate
    if (payload.leadMemberId != null) project.leadMemberId = payload.leadMemberId
    if (payload.phaseLabel != null) project.phaseLabel = payload.phaseLabel
    if (payload.clientTagline != null) project.clientInfo.tagline = payload.clientTagline
    if (payload.clientContactName != null) project.clientInfo.contactName = payload.clientContactName
    if (payload.clientEmail != null) project.clientInfo.email = payload.clientEmail
    if (payload.clientHq != null) project.clientInfo.hq = payload.clientHq

    pushActivity(state, `updated project "${project.name}"`, 'You', 'sky')
    return serializeProjectCard(state, project)
  })
}

export function deleteProject(projectId: string) {
  return mutateState((state) => {
    const index = state.projects.findIndex((project) => project.id === projectId)
    if (index < 0) return { ok: false }

    const [removed] = state.projects.splice(index, 1)
    pushActivity(state, `deleted project "${removed.name}"`, 'You', 'red')
    return { ok: true }
  })
}

export function createMeeting(projectId: string, payload: { day: string; title: string; time: string }) {
  return mutateState((state) => {
    const project = state.projects.find((item) => item.id === projectId)
    if (!project) return null

    const meeting = {
      id: makeId('meeting'),
      day: payload.day || 'TBD',
      title: payload.title || 'Project sync',
      time: payload.time || 'TBD',
    }
    project.meetings.push(meeting)
    pushActivity(state, `scheduled "${meeting.title}" on ${project.name}`, 'You', 'blue')
    return meeting
  })
}

export function addMyTask(label: string) {
  return mutateState((state) => {
    const task = { id: makeId('mytask'), label, done: false }
    state.myTasks.push(task)
    pushActivity(state, `added personal task "${task.label}"`, 'You', 'blue')
    return task
  })
}

export function toggleMyTask(id: string, done: boolean) {
  return mutateState((state) => {
    const task = state.myTasks.find((item) => item.id === id)
    if (!task) return null
    task.done = done
    pushActivity(
      state,
      `${done ? 'completed' : 'reopened'} personal task "${task.label}"`,
      'You',
      done ? 'blue' : 'sky'
    )
    return task
  })
}

export function createBoardTask(
  projectId: string,
  payload: Partial<ScrumTask> & { title: string; columnId?: string; assigneeIds?: string[] }
) {
  return mutateState((state) => {
    const project = state.projects.find((item) => item.id === projectId)
    if (!project) return null

    const columnId = (payload.columnId as ColumnId | undefined) ?? 'backlog'
    const column = project.board.find((item) => item.id === columnId) ?? project.board[0]
    const assigneeIds =
      payload.assigneeIds?.filter((memberId) => resolveMember(state, memberId)) ??
      [project.leadMemberId || project.teamSlots[0]?.memberId].filter((memberId): memberId is string => Boolean(memberId))
    const task: StoredScrumTask = {
      id: makeId('task'),
      tag: payload.tag || 'TASK',
      tagTone: payload.tagTone || 'blue',
      title: payload.title,
      footer: payload.footer || 'No due date set',
      footerIcon: payload.footerIcon === 'sync' ? 'sync' : 'calendar',
      assigneeIds,
      dot: payload.dot ?? null,
    }
    column.tasks.push(task)
    pushActivity(state, `added "${task.title}" to ${project.name}`, 'You', 'blue')
    return { ...serializeScrumTask(state, task), columnId: column.id }
  })
}

export function moveBoardTask(projectId: string, taskId: string, columnId: string, index: number) {
  return mutateState((state) => {
    const project = state.projects.find((item) => item.id === projectId)
    if (!project) return null

    const sourceColumn = project.board.find((column) => column.tasks.some((task) => task.id === taskId))
    const targetColumn = project.board.find((column) => column.id === columnId)
    if (!sourceColumn || !targetColumn) return serializeScrum(state, project)

    const sourceIndex = sourceColumn.tasks.findIndex((task) => task.id === taskId)
    if (sourceIndex < 0) return serializeScrum(state, project)

    const [task] = sourceColumn.tasks.splice(sourceIndex, 1)
    let targetIndex = Math.max(0, Math.min(index, targetColumn.tasks.length))
    if (sourceColumn.id === targetColumn.id && sourceIndex < targetIndex) {
      targetIndex -= 1
    }

    targetColumn.tasks.splice(targetIndex, 0, task)
    if (sourceColumn.id !== targetColumn.id) {
      pushActivity(state, `moved "${task.title}" to ${targetColumn.title.toLowerCase()} on ${project.name}`, 'You', 'sky')
    }

    return serializeScrum(state, project)
  })
}

export function deleteBoardTask(taskId: string) {
  return mutateState((state) => {
    for (const project of state.projects) {
      for (const column of project.board) {
        const index = column.tasks.findIndex((task) => task.id === taskId)
        if (index >= 0) {
          const [removed] = column.tasks.splice(index, 1)
          pushActivity(state, `removed "${removed.title}" from ${project.name}`, 'You', 'red')
          return { ok: true }
        }
      }
    }
    return { ok: false }
  })
}

export function createTeamMember(
  payload: Partial<Omit<TeamMember, 'activeProjects' | 'projectNames'>> & { name: string }
) {
  return mutateState((state) => {
    const accentCycle = ['blue', 'violet', 'amber', 'emerald', 'rose', 'sky']
    const accent = payload.accent || accentCycle[state.teamMembers.length % accentCycle.length]
    const member: StoredTeamMember = {
      id: makeId('member'),
      name: payload.name,
      role: payload.role || 'Contributor',
      roleColor: payload.roleColor || accent,
      department: payload.department || 'Delivery',
      workload: payload.workload ?? 45,
      accent,
      avatar: payload.avatar || makeAvatar(payload.name, '#1d4ed8', '#0ea5e9'),
      badge: payload.badge ?? null,
    }

    state.teamMembers.push(member)
    pushActivity(state, `added ${member.name} to the team`, 'You', 'blue')
    return { ...clone(member), activeProjects: 0, projectNames: [] }
  })
}

export function deleteTeamMember(id: string) {
  return mutateState((state) => {
    const member = state.teamMembers.find((item) => item.id === id)
    if (!member) return { ok: false }

    state.teamMembers = state.teamMembers.filter((item) => item.id !== id)
    for (const project of state.projects) {
      project.teamSlots = project.teamSlots.filter((slot) => slot.memberId !== id)
      project.board = project.board.map((column) => ({
        ...column,
        tasks: column.tasks.map((task) => ({
          ...task,
          assigneeIds: task.assigneeIds.filter((memberId) => memberId !== id),
        })),
      }))
      if (project.leadMemberId === id) {
        project.leadMemberId = project.teamSlots[0]?.memberId ?? state.teamMembers[0]?.id ?? ''
      }
    }

    pushActivity(state, `removed ${member.name} from the team`, 'You', 'red')
    return { ok: true }
  })
}

export function rebalanceTeamWorkload() {
  return mutateState((state) => {
    const members = [...state.teamMembers].sort((left, right) => left.workload - right.workload)
    let adjusted = false

    for (let low = 0, high = members.length - 1; low < high; low += 1, high -= 1) {
      const lowMember = members[low]
      const highMember = members[high]
      const gap = highMember.workload - lowMember.workload
      if (gap < 10) continue

      const shift = Math.min(6, Math.floor(gap / 2) - 1)
      if (shift <= 0) continue

      highMember.workload -= shift
      lowMember.workload += shift
      adjusted = true
    }

    if (adjusted) {
      pushActivity(state, 'rebalanced team workload across active projects', 'You', 'sky')
    }

    return serializeTeamPayload(state)
  })
}

export function toMeetingDayLabel(value: string) {
  return shortDayLabel(value)
}
