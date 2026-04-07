// ─────────────────────────────────────────────────────────
// src/renderer/TodoRenderer.ts
// Orchestrates all DOM rendering.
// Reads data → writes DOM. Zero business logic.
// ─────────────────────────────────────────────────────────

import { TodoEntity }        from '../domain/TodoEntity'
import { renderTodoCard }    from './TodoCard'
import { setText }           from './helpers'
import type { ITodoRepository, INotificationService, AppState } from '../types'
import type { QueryTodosUseCase } from '../usecases/QueryTodosUseCase'

export class TodoRenderer {
  constructor(
    private readonly repo:       ITodoRepository,
    private readonly queryTodos: QueryTodosUseCase,
    private readonly notifSvc:   INotificationService,
    private readonly state:      AppState,
  ) {}

  render(): void {
    const todos = this.queryTodos.execute({
      filter: this.state.filter,
      search: this.state.search,
    })
    const all = this.repo.getAll()

    this.renderStats(all.length, all.filter(t => t.done).length, all.filter(t => TodoEntity.isOverdue(t)).length)
    this.renderSectionLabel(todos.length)
    this.renderList(todos)
  }

  private renderStats(total: number, done: number, overdue: number): void {
    setText('stat-total',   String(total))
    setText('stat-done',    String(done))
    setText('stat-overdue', String(overdue))
  }

  private renderSectionLabel(count: number): void {
    const labels: Record<string, string> = {
      all:     'ALL TASKS',
      pending: 'PENDING',
      done:    'COMPLETED',
      overdue: 'OVERDUE',
      today:   'DUE TODAY',
    }
    setText('section-label', `// ${labels[this.state.filter] ?? 'TASKS'} (${count})`)
  }

  private renderList(todos: ReturnType<QueryTodosUseCase['execute']>): void {
    const list = document.getElementById('todo-list')
    if (!list) return

    if (todos.length === 0) {
      list.innerHTML = `
        <div class="empty">
          <div class="empty-icon">◻</div>
          <p>No tasks here.</p>
        </div>`
      return
    }

    list.innerHTML = todos
      .map(todo => renderTodoCard(
        todo,
        todo.notifId ? this.notifSvc.getScheduledTime(todo.notifId) : null,
      ))
      .join('')
  }
}
