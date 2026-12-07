export interface SubtaskData {
  id: string
  text: string
  completed: boolean
}

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low'
export type KanbanStatus = 'todo' | 'in_progress' | 'done'
export type MatrixQuadrant =
  | 'q1_urgent_important'
  | 'q2_not_urgent_important'
  | 'q3_urgent_not_important'
  | 'q4_not_urgent_not_important'

export interface TodoItemData {
  id: string
  text: string
  completed: boolean
  priority?: TaskPriority
  tag?: string
  courseCode?: string
  estimateMinutes?: number
  dueDate?: string
  notes?: string
  subtasks?: SubtaskData[]
  scheduledTime?: string
  isGhostPlaceholder?: boolean
  kanbanStatus?: KanbanStatus
  matrixQuadrant?: MatrixQuadrant
  progressCurrent?: number
  progressTotal?: number
  comments?: number
  attachments?: number
  hasAvatars?: boolean
  isUrgentDate?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface TaskGroupData {
  id: string
  title: string
  isExpanded: boolean
  items: TodoItemData[]
}

export type CalendarEventType =
  | 'urgent-red'
  | 'cool-slate'
  | 'soft-zinc'
  | 'lavender'
  | 'sky'
  | 'emerald'
  | 'amber'
  | 'coral'
  | 'indigo'

export interface CalendarEventData {
  id: string
  title: string
  startTime: string
  endTime: string
  dayIndex: number // 0 = Mon, 1 = Tue, 2 = Wed, 3 = Thu, 4 = Fri, 5 = Sat, 6 = Sun
  startMinute: number // minutes from 9:00 AM
  durationMinute: number // in minutes
  type: CalendarEventType
  hasVideo?: boolean
  columnSplit?: {
    column: number // 0 or 1
    totalColumns: number
  }
  location?: string
  instructor?: string
  courseCode?: string
  sks?: number
  status?: 'ongoing' | 'upcoming' | 'completed'
}

export interface StudentAvatar {
  id: string
  name: string
  avatarUrl: string
  role?: string
}

export interface FocusSessionState {
  isActive: boolean
  isPaused: boolean
  taskId: string | null
  taskTitle: string
  totalSeconds: number
  remainingSeconds: number
  sessionType: 'work' | 'break'
}

export type AppTheme = 'dark' | 'light'
export type CalendarViewMode = '5days' | '7days' | 'day'
export type MainViewMode =
  | 'kanban'
  | 'calendar'
  | 'matrix'
  | 'analytics'
  | 'profile'
  | 'cloud'
  | 'roadmap'
  | 'settings'
  | 'auth'
