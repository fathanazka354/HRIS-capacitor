// ─────────────────────────────────────────────────────────
// src/controllers/ModalController.ts
// Manages the edit modal lifecycle.
// ─────────────────────────────────────────────────────────

import type {
  ITodoRepository,
  INotificationService,
  IToastService,
} from '../types'
import type { UpdateTodoUseCase } from '../usecases/UpdateTodoUseCase'
import type { FormController }   from './FormController'

export class ModalController {
  private editingId: string | null = null

  constructor(
    private readonly repo:          ITodoRepository,
    private readonly updateTodo:    UpdateTodoUseCase,
    private readonly formCtrl:      FormController,
    private readonly notifications: INotificationService,
    private readonly toast:         IToastService,
    private readonly onSuccess:     () => void,
  ) {}

  open(todoId: string): void {
    const todo = this.repo.findById(todoId)
    if (!todo) return

    this.editingId = todoId

    this.setInput('e-title',    todo.title)
    this.setInput('e-desc',     todo.description)
    this.setInput('e-due',      todo.dueDate ? todo.dueDate.slice(0, 16) : '')
    this.setSelect('e-priority', todo.priority)
    this.setSelect('e-category', todo.category)
    this.setSelect('e-notify',   String(todo.notifyBefore ?? ''))
    this.setSelect('e-repeat',   todo.repeat ?? '')

    document.getElementById('edit-modal')?.classList.add('open')
  }

  close(): void {
    document.getElementById('edit-modal')?.classList.remove('open')
    this.editingId = null
  }

  save(): void {
    if (!this.editingId) return
    const id = this.editingId

    if (!this.getInput('e-title').trim()) {
      this.toast.show('Title is required', 'error')
      return
    }

    try {
      const dto      = this.formCtrl.readFields('e-')
      const existing = this.repo.findById(id)!

      // Cancel old notification before creating a new one
      if (existing.notifId) {
        this.notifications.cancel(existing.notifId)
      }

      // Save without notifId first, then schedule fresh
      this.updateTodo.execute(id, { ...dto, notifId: null })
      this.formCtrl.scheduleNotifIfNeeded(id, dto)

      this.close()
      this.onSuccess()
      this.toast.show('Task updated!', 'success')
    } catch (e) {
      this.toast.show((e as Error).message, 'error')
    }
  }

  // ── DOM helpers ───────────────────────────────────────

  private getInput(id: string): string {
    return (document.getElementById(id) as HTMLInputElement)?.value ?? ''
  }

  private setInput(id: string, value: string): void {
    const el = document.getElementById(id) as HTMLInputElement | null
    if (el) el.value = value
  }

  private setSelect(id: string, value: string): void {
    const el = document.getElementById(id) as HTMLSelectElement | null
    if (el) el.value = value
  }
}
