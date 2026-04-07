// ─────────────────────────────────────────────────────────
// src/controllers/TodoController.ts
// Handles per-task actions: toggle, delete, open edit.
// ─────────────────────────────────────────────────────────

import type {
  INotificationService,
  IToastService,
} from '../types'
import type { ToggleTodoUseCase } from '../usecases/ToggleTodoUseCase'
import type { DeleteTodoUseCase } from '../usecases/DeleteTodoUseCase'

export class TodoController {
  constructor(
    private readonly toggleTodo:    ToggleTodoUseCase,
    private readonly deleteTodo:    DeleteTodoUseCase,
    private readonly notifications: INotificationService,
    private readonly toast:         IToastService,
    private readonly onMutate:      () => void,
    private readonly onOpenEdit:    (id: string) => void,
  ) {}

  toggle(id: string): void {
    try {
      const todo = this.toggleTodo.execute(id)
      // Cancel scheduled notification when task is marked done
      if (todo.done && todo.notifId) {
        this.notifications.cancel(todo.notifId)
      }
      this.onMutate()
    } catch (e) {
      this.toast.show((e as Error).message, 'error')
    }
  }

  delete(id: string): void {
    try {
      const todo = this.deleteTodo.execute(id)
      if (todo.notifId) this.notifications.cancel(todo.notifId)
      this.onMutate()
      this.toast.show('Task deleted')
    } catch (e) {
      this.toast.show((e as Error).message, 'error')
    }
  }

  openEdit(id: string): void {
    this.onOpenEdit(id)
  }
}
