// ─────────────────────────────────────────────────────────
// src/renderer/TodoCard.ts
// Pure template function — receives data, returns HTML string.
// No DOM writes. No side-effects.
// ─────────────────────────────────────────────────────────

import { TodoEntity }        from '../domain/TodoEntity'
import { escHtml, formatRelativeDate } from './helpers'
import type { Todo }         from '../types'

export function renderTodoCard(
  todo:        Todo,
  notifTime:   string | null,
): string {
  const overdue    = TodoEntity.isOverdue(todo)
  const notifDate  = notifTime ? new Date(notifTime) : null
  const notifActive = notifDate !== null && notifDate > new Date()

  return `
  <div class="todo-card priority-${todo.priority}${todo.done ? ' done' : ''}">

    <div class="todo-check${todo.done ? ' checked' : ''}"
         data-action="toggle"
         data-id="${todo.id}"></div>

    <div class="todo-body">
      <div class="todo-title">${escHtml(todo.title)}</div>

      ${todo.description
        ? `<div class="todo-desc">${escHtml(todo.description)}</div>`
        : ''}

      <div class="todo-meta">
        <span class="badge priority-${todo.priority}">${todo.priority}</span>
        <span class="badge category">${todo.category}</span>

        ${todo.dueDate ? `
          <span class="todo-date${overdue ? ' overdue' : ''}">
            ${overdue ? '⚠' : '◷'} ${formatRelativeDate(todo.dueDate)}
          </span>` : ''}

        ${notifActive ? `
          <span class="notif-badge">
            <svg viewBox="0 0 16 16" fill="currentColor" width="11" height="11">
              <path d="M8 1a5 5 0 00-5 5v2.17l-.83 1.66A1 1 0 003 11h10a1
                       1 0 00.83-1.17L13 8.17V6a5 5 0 00-5-5zm0 14a2 2
                       0 01-2-2h4a2 2 0 01-2 2z"/>
            </svg>
            ${notifDate!.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>` : ''}

        ${todo.repeat ? `
          <span class="badge repeat">↻ ${todo.repeat}</span>` : ''}
      </div>
    </div>

    <div class="todo-actions">
      <button class="icon-btn edit"
              data-action="edit"
              data-id="${todo.id}"
              title="Edit">✎</button>
      <button class="icon-btn delete"
              data-action="delete"
              data-id="${todo.id}"
              title="Delete">✕</button>
    </div>

  </div>`
}
