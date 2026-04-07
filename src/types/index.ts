// ─────────────────────────────────────────────────────────
// src/types/index.ts
// Single source of truth for all shared types & interfaces.
// No logic here — only contracts.
// ─────────────────────────────────────────────────────────

// ── Primitives ────────────────────────────────────────────

export type Priority   = 'high' | 'medium' | 'low'
export type Category   = 'work' | 'personal' | 'health' | 'learning' | 'other'
export type RepeatType = 'daily' | 'weekly' | ''
export type FilterType = 'all' | 'pending' | 'done' | 'overdue' | 'today'
export type ToastType  = 'success' | 'error' | ''
export type NotifPermission = 'granted' | 'denied' | 'default'

// ── Domain Entity ─────────────────────────────────────────

export interface Todo {
  readonly id: string
  title:        string
  description:  string
  priority:     Priority
  category:     Category
  dueDate:      string | null   // ISO string
  notifyBefore: number | null   // minutes before due
  repeat:       RepeatType
  done:         boolean
  createdAt:    string          // ISO string
  notifId:      string | null
}

// ── DTOs (Data Transfer Objects) ─────────────────────────

export interface CreateTodoDTO {
  title:         string
  description?:  string
  priority?:     Priority
  category?:     Category
  dueDate?:      string | null
  notifyBefore?: number | null
  repeat?:       RepeatType
}

export interface UpdateTodoDTO extends Partial<CreateTodoDTO> {
  done?:    boolean
  notifId?: string | null
}

// ── Query ─────────────────────────────────────────────────

export interface QueryOptions {
  filter?: FilterType
  search?: string
}

// ── Notification ──────────────────────────────────────────

export interface ScheduleNotifDTO {
  id:         string
  title:      string
  body:       string
  scheduleAt: Date
  repeat?:    RepeatType
}

// ── Repository Interface (Dependency Inversion Principle) ─

export interface ITodoRepository {
  getAll():             Todo[]
  findById(id: string): Todo | undefined
  save(todo: Todo):     void
  remove(id: string):   void
}

// ── Service Interfaces ────────────────────────────────────

export interface INotificationService {
  requestPermission():              Promise<{ display: NotifPermission }>
  schedule(cfg: ScheduleNotifDTO):  void
  cancel(id: string):               void
  getScheduledTime(id: string):     string | null
  restoreSchedules():               void
  readonly granted:                 boolean
}

export interface IToastService {
  show(message: string, type?: ToastType): void
}

// ── App State ─────────────────────────────────────────────

export interface AppState {
  filter:    FilterType
  search:    string
  editingId: string | null
}
