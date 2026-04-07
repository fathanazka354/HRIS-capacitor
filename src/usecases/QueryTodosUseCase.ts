// ─────────────────────────────────────────────────────────
// src/usecases/QueryTodosUseCase.ts
// ─────────────────────────────────────────────────────────

import { TodoEntity }         from '../domain/TodoEntity'
import type { ITodoRepository, QueryOptions, Todo } from '../types'

export class QueryTodosUseCase {
  constructor(private readonly repo: ITodoRepository) {}

  execute({ filter = 'all', search = '' }: QueryOptions = {}): Todo[] {
    let todos = this.repo.getAll()

    todos = this.applyFilter(todos, filter)
    todos = this.applySearch(todos, search)
    todos = this.applySort(todos)

    return todos
  }

  private applyFilter(todos: Todo[], filter: string): Todo[] {
    switch (filter) {
      case 'pending': return todos.filter(t => !t.done)
      case 'done':    return todos.filter(t => t.done)
      case 'overdue': return todos.filter(t => TodoEntity.isOverdue(t))
      case 'today':   return todos.filter(t => TodoEntity.isDueToday(t))
      default:        return todos
    }
  }

  private applySearch(todos: Todo[], search: string): Todo[] {
    const q = search.toLowerCase().trim()
    if (!q) return todos
    return todos.filter(t =>
      t.title.toLowerCase().includes(q)       ||
      t.description.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
    )
  }

  private applySort(todos: Todo[]): Todo[] {
    const weight: Record<string, number> = { high: 0, medium: 1, low: 2 }
    return [...todos].sort((a, b) => {
      const aOver = TodoEntity.isOverdue(a) ? -1 : 0
      const bOver = TodoEntity.isOverdue(b) ? -1 : 0
      if (aOver !== bOver) return aOver - bOver

      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      }
      if (a.dueDate) return -1
      if (b.dueDate) return  1

      return weight[a.priority] - weight[b.priority]
    })
  }
}
