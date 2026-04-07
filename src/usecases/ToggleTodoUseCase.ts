// ─────────────────────────────────────────────────────────
// src/usecases/ToggleTodoUseCase.ts
// ─────────────────────────────────────────────────────────

import { TodoEntity }         from '../domain/TodoEntity'
import type { ITodoRepository, Todo } from '../types'

export class ToggleTodoUseCase {
  constructor(private readonly repo: ITodoRepository) {}

  execute(id: string): Todo {
    const todo = this.repo.findById(id)
    if (!todo) throw new Error(`Todo not found: ${id}`)

    const toggled = TodoEntity.toggle(todo)
    this.repo.save(toggled)
    return toggled
  }
}
