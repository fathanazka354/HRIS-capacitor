// ─────────────────────────────────────────────────────────
// src/domain/TodoEntity.ts
// Pure domain entity. Zero dependencies. Zero side-effects.
// All business rules live here and nowhere else.
// ─────────────────────────────────────────────────────────

import type { Todo, CreateTodoDTO, Priority, Category, RepeatType } from '../types'

export class TodoEntity {

  // ── Factory ───────────────────────────────────────────

  static create(data: CreateTodoDTO & Partial<Todo>): Todo {
    if (!data.title?.trim()) {
      throw new Error('Title is required')
    }

    return {
      id:           data.id          ?? TodoEntity.generateId(),
      title:        data.title.trim(),
      description:  (data.description ?? '').trim(),
      priority:     TodoEntity.parsePriority(data.priority),
      category:     TodoEntity.parseCategory(data.category),
      dueDate:      data.dueDate     ?? null,
      notifyBefore: data.notifyBefore != null ? Number(data.notifyBefore) : null,
      repeat:       TodoEntity.parseRepeat(data.repeat),
      done:         data.done        ?? false,
      createdAt:    data.createdAt   ?? new Date().toISOString(),
      notifId:      data.notifId     ?? null,
    }
  }

  static update(existing: Todo, updates: Partial<Todo>): Todo {
    return TodoEntity.create({
      ...existing,
      ...updates,
      id:        existing.id,
      createdAt: existing.createdAt,
    })
  }

  static toggle(todo: Todo): Todo {
    return { ...todo, done: !todo.done }
  }

  // ── Business Rules ────────────────────────────────────

  static isOverdue(todo: Todo): boolean {
    if (!todo.dueDate || todo.done) return false
    return new Date(todo.dueDate) < new Date()
  }

  static isDueToday(todo: Todo): boolean {
    if (!todo.dueDate) return false
    return new Date(todo.dueDate).toDateString() === new Date().toDateString()
  }

  static getNotificationTime(todo: Pick<Todo, 'dueDate' | 'notifyBefore'>): Date | null {
    if (!todo.dueDate || !todo.notifyBefore) return null
    return new Date(new Date(todo.dueDate).getTime() - todo.notifyBefore * 60_000)
  }

  // ── Parsers / Validators ──────────────────────────────

  private static parsePriority(value?: string): Priority {
    const valid: Priority[] = ['high', 'medium', 'low']
    return valid.includes(value as Priority) ? (value as Priority) : 'medium'
  }

  private static parseCategory(value?: string): Category {
    const valid: Category[] = ['work', 'personal', 'health', 'learning', 'other']
    return valid.includes(value as Category) ? (value as Category) : 'other'
  }

  private static parseRepeat(value?: string): RepeatType {
    const valid: RepeatType[] = ['daily', 'weekly', '']
    return valid.includes(value as RepeatType) ? (value as RepeatType) : ''
  }

  private static generateId(): string {
    return 'todo_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7)
  }
}
