// ─────────────────────────────────────────────────────────
// src/data/TodoRepository.ts
// Concrete implementation of ITodoRepository using localStorage.
//
// To swap storage (e.g. Capacitor SQLite, REST API),
// create a new class that implements ITodoRepository and
// swap it in main.ts — no other files need to change.
// ─────────────────────────────────────────────────────────

import type { Todo, ITodoRepository } from '../types'

export class TodoRepository implements ITodoRepository {
  private readonly STORAGE_KEY = 'taskr_todos_v1'

  getAll(): Todo[] {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY) ?? '[]') as Todo[]
    } catch {
      return []
    }
  }

  findById(id: string): Todo | undefined {
    return this.getAll().find(t => t.id === id)
  }

  save(todo: Todo): void {
    const todos = this.getAll()
    const index = todos.findIndex(t => t.id === todo.id)

    if (index >= 0) todos[index] = todo
    else            todos.unshift(todo)

    this.persist(todos)
  }

  remove(id: string): void {
    this.persist(this.getAll().filter(t => t.id !== id))
  }

  private persist(todos: Todo[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(todos))
  }
}
