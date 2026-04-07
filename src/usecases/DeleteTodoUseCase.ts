// ─────────────────────────────────────────────────────────
// src/usecases/DeleteTodoUseCase.ts
// ─────────────────────────────────────────────────────────

import type { ITodoRepository, Todo } from '../types'

export class DeleteTodoUseCase {
  constructor(private readonly repo: ITodoRepository) {}

  execute(id: string): Todo {
    const todo = this.repo.findById(id)
    if (!todo) throw new Error(`Todo not found: ${id}`)

    this.repo.remove(id)
    return todo
  }
}
