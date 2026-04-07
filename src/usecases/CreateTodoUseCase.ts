// ─────────────────────────────────────────────────────────
// src/usecases/CreateTodoUseCase.ts
// ─────────────────────────────────────────────────────────

import { TodoEntity }         from '../domain/TodoEntity'
import type { ITodoRepository, CreateTodoDTO, Todo } from '../types'

export class CreateTodoUseCase {
  constructor(private readonly repo: ITodoRepository) {}

  execute(dto: CreateTodoDTO): Todo {
    const todo = TodoEntity.create(dto)
    this.repo.save(todo)
    return todo
  }
}
