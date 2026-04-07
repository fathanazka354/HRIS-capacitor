// ─────────────────────────────────────────────────────────
// src/usecases/UpdateTodoUseCase.ts
// ─────────────────────────────────────────────────────────

import { TodoEntity }         from '../domain/TodoEntity'
import type { ITodoRepository, UpdateTodoDTO, Todo } from '../types'

export class UpdateTodoUseCase {
  constructor(private readonly repo: ITodoRepository) {}

  execute(id: string, updates: UpdateTodoDTO): Todo {
    const existing = this.repo.findById(id)
    if (!existing) throw new Error(`Todo not found: ${id}`)

    const updated = TodoEntity.update(existing, updates as Partial<Todo>)
    this.repo.save(updated)
    return updated
  }
}
