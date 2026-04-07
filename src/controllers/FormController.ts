// ─────────────────────────────────────────────────────────
// src/controllers/FormController.ts
// Handles the "Add Task" form.
// ─────────────────────────────────────────────────────────

import { TodoEntity }        from '../domain/TodoEntity'
import type {
  CreateTodoDTO,
  INotificationService,
  IToastService,
} from '../types'
import type { CreateTodoUseCase } from '../usecases/CreateTodoUseCase'
import type { UpdateTodoUseCase } from '../usecases/UpdateTodoUseCase'

export class FormController {
  constructor(
    private readonly createTodo:    CreateTodoUseCase,
    private readonly updateTodo:    UpdateTodoUseCase,
    private readonly notifications: INotificationService,
    private readonly toast:         IToastService,
    private readonly onSuccess:     () => void,
  ) {}

  submit(): void {
    try {
      const dto  = this.readFields('f-')
      const todo = this.createTodo.execute(dto)
      this.scheduleNotifIfNeeded(todo.id, dto)
      this.reset()
      this.onSuccess()
      this.toast.show('Task added!', 'success')
    } catch (e) {
      this.toast.show((e as Error).message, 'error')
    }
  }

  reset(): void {
    this.setInput('f-title', '')
    this.setInput('f-desc', '')
    this.setInput('f-due', '')
    this.setSelect('f-priority', 'medium')
    this.setSelect('f-category', 'work')
    this.setSelect('f-notify', '')
    this.setSelect('f-repeat', '')
    this.updateSchedulePreview()
  }

  updateSchedulePreview(): void {
    const due    = this.getInput('f-due')
    const before = parseInt(this.getSelect('f-notify'))
    const preview = document.getElementById('schedule-preview')
    const span    = document.getElementById('schedule-time')
    if (!preview || !span) return

    if (due && before) {
      const time = new Date(new Date(due).getTime() - before * 60_000)
      span.textContent = time.toLocaleString()
      preview.classList.add('visible')
    } else {
      preview.classList.remove('visible')
    }
  }

  // ── Reusable by ModalController ───────────────────────

  readFields(prefix: string): CreateTodoDTO {
    return {
      title:        this.getInput(`${prefix}title`),
      description:  this.getInput(`${prefix}desc`),
      priority:     this.getSelect(`${prefix}priority`) as any,
      category:     this.getSelect(`${prefix}category`) as any,
      dueDate:      this.getInput(`${prefix}due`) || null,
      notifyBefore: parseInt(this.getSelect(`${prefix}notify`)) || null,
      repeat:       this.getSelect(`${prefix}repeat`) as any || '',
    }
  }

  scheduleNotifIfNeeded(todoId: string, dto: CreateTodoDTO): void {
    if (!dto.dueDate || !dto.notifyBefore) return

    const notifTime = TodoEntity.getNotificationTime({
      dueDate:      dto.dueDate,
      notifyBefore: dto.notifyBefore,
    })
    if (!notifTime || notifTime <= new Date()) return

    const notifId = `notif_${todoId}_${Date.now()}`
    this.notifications.schedule({
      id:         notifId,
      title:      `⏰ ${dto.title}`,
      body:       'Your task is due soon',
      scheduleAt: notifTime,
      repeat:     dto.repeat ?? '',
    })
    this.updateTodo.execute(todoId, { notifId })
  }

  // ── DOM helpers ───────────────────────────────────────

  private getInput(id: string): string {
    return (document.getElementById(id) as HTMLInputElement)?.value ?? ''
  }

  private setInput(id: string, value: string): void {
    const el = document.getElementById(id) as HTMLInputElement | null
    if (el) el.value = value
  }

  private getSelect(id: string): string {
    return (document.getElementById(id) as HTMLSelectElement)?.value ?? ''
  }

  private setSelect(id: string, value: string): void {
    const el = document.getElementById(id) as HTMLSelectElement | null
    if (el) el.value = value
  }
}
