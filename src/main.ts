// ─────────────────────────────────────────────────────────
// src/main.ts  —  Composition Root
//
// This is the ONLY file that calls "new X()".
// All dependencies are constructed here and injected
// into the classes that need them.
//
// Think of it as a lightweight DI container.
// ─────────────────────────────────────────────────────────

import './styles/global.css'

// ── Layer 2: Data ─────────────────────────────────────────
import { TodoRepository }       from './data/TodoRepository'

// ── Layer 3: Use Cases ────────────────────────────────────
import { CreateTodoUseCase }    from './usecases/CreateTodoUseCase'
import { UpdateTodoUseCase }    from './usecases/UpdateTodoUseCase'
import { DeleteTodoUseCase }    from './usecases/DeleteTodoUseCase'
import { ToggleTodoUseCase }    from './usecases/ToggleTodoUseCase'
import { QueryTodosUseCase }    from './usecases/QueryTodosUseCase'

// ── Layer 4: Services ─────────────────────────────────────
import { NotificationService }  from './services/NotificationService'
import { ToastService }         from './services/ToastService'

// ── Layer 5: Controllers ──────────────────────────────────
import { FormController }       from './controllers/FormController'
import { TodoController }       from './controllers/TodoController'
import { ModalController }      from './controllers/ModalController'
import { FilterController }     from './controllers/FilterController'

// ── Layer 6: Renderer ─────────────────────────────────────
import { TodoRenderer }         from './renderer/TodoRenderer'
import { NotifBanner }          from './renderer/NotifBanner'

// ── Domain ────────────────────────────────────────────────
import { TodoEntity }           from './domain/TodoEntity'

import type { AppState, FilterType } from './types'

// ═══════════════════════════════════════════════════════════
// 1. Instantiate infrastructure
// ═══════════════════════════════════════════════════════════

const repo       = new TodoRepository()
const notifSvc   = new NotificationService()
const toastSvc   = new ToastService()

// ═══════════════════════════════════════════════════════════
// 2. Instantiate use cases (inject repository)
// ═══════════════════════════════════════════════════════════

const createTodo = new CreateTodoUseCase(repo)
const updateTodo = new UpdateTodoUseCase(repo)
const deleteTodo = new DeleteTodoUseCase(repo)
const toggleTodo = new ToggleTodoUseCase(repo)
const queryTodos = new QueryTodosUseCase(repo)

// ═══════════════════════════════════════════════════════════
// 3. Shared app state
// ═══════════════════════════════════════════════════════════

const state: AppState = {
  filter:    'all',
  search:    '',
  editingId: null,
}

// ═══════════════════════════════════════════════════════════
// 4. Instantiate renderer
// ═══════════════════════════════════════════════════════════

const renderer = new TodoRenderer(repo, queryTodos, notifSvc, state)

// ═══════════════════════════════════════════════════════════
// 5. Instantiate controllers (inject use cases + services)
// ═══════════════════════════════════════════════════════════

const formCtrl = new FormController(
  createTodo,
  updateTodo,
  notifSvc,
  toastSvc,
  () => renderer.render(),
)

const modalCtrl = new ModalController(
  repo,
  updateTodo,
  formCtrl,
  notifSvc,
  toastSvc,
  () => renderer.render(),
)

const todoCtrl = new TodoController(
  toggleTodo,
  deleteTodo,
  notifSvc,
  toastSvc,
  () => renderer.render(),
  (id) => modalCtrl.open(id),
)

const filterCtrl = new FilterController(state, () => renderer.render())

// ═══════════════════════════════════════════════════════════
// 6. Bind all DOM events
// ═══════════════════════════════════════════════════════════

// Add form
document.getElementById('btn-add')
  ?.addEventListener('click', () => formCtrl.submit())

document.getElementById('btn-clear')
  ?.addEventListener('click', () => formCtrl.reset())

document.getElementById('f-title')
  ?.addEventListener('keydown', (e) => {
    if ((e as KeyboardEvent).key === 'Enter') formCtrl.submit()
  })

document.getElementById('f-due')
  ?.addEventListener('input', () => formCtrl.updateSchedulePreview())

document.getElementById('f-notify')
  ?.addEventListener('input', () => formCtrl.updateSchedulePreview())

// Filter chips
document.querySelectorAll<HTMLElement>('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    filterCtrl.setFilter(chip.dataset['filter'] as FilterType)
  })
})

// Search
document.getElementById('search-input')
  ?.addEventListener('input', (e) => {
    filterCtrl.setSearch((e.target as HTMLInputElement).value)
  })

// Modal
document.getElementById('modal-close')
  ?.addEventListener('click', () => modalCtrl.close())

document.getElementById('modal-cancel')
  ?.addEventListener('click', () => modalCtrl.close())

document.getElementById('modal-save')
  ?.addEventListener('click', () => modalCtrl.save())

document.getElementById('edit-modal')
  ?.addEventListener('click', (e) => {
    if (e.target === document.getElementById('edit-modal')) {
      modalCtrl.close()
    }
  })

// Todo list — event delegation (handles dynamically rendered cards)
document.getElementById('todo-list')
  ?.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest('[data-action]') as HTMLElement | null
    if (!target) return

    const action = target.dataset['action']
    const id     = target.dataset['id']
    if (!id) return

    if (action === 'toggle') todoCtrl.toggle(id)
    if (action === 'edit')   todoCtrl.openEdit(id)
    if (action === 'delete') todoCtrl.delete(id)
  })

// ═══════════════════════════════════════════════════════════
// 7. Boot
// ═══════════════════════════════════════════════════════════

async function boot(): Promise<void> {
  // Check/restore notification permission
  await notifSvc.checkStoredPermission()

  // Mount notification banner
  const notifBanner = new NotifBanner(notifSvc, toastSvc)
  notifBanner.mount()

  // Re-attach notification timers from storage
  await notifSvc.restoreSchedules()

  // Seed demo data if first run
  seedIfEmpty()

  // Initial render
  renderer.render()
}

// ═══════════════════════════════════════════════════════════
// 8. Demo seed data
// ═══════════════════════════════════════════════════════════

function seedIfEmpty(): void {
  if (repo.getAll().length > 0) return

  const now       = new Date()
  const in30m     = new Date(now.getTime() + 30  * 60_000)
  const tomorrow  = new Date(now.getTime() + 86_400_000)
  const yesterday = new Date(now.getTime() - 86_400_000)

  const seeds = [
    {
      title:        'Set up Capacitor project',
      description:  'Run: npm init @capacitor/app and configure iOS + Android platforms',
      priority:     'high'    as const,
      category:     'work'    as const,
      dueDate:      in30m.toISOString(),
      notifyBefore: 15,
    },
    {
      title:        'Write unit tests for domain layer',
      description:  'Cover TodoEntity.create(), isOverdue(), isDueToday(), toggle()',
      priority:     'medium'  as const,
      category:     'work'    as const,
      dueDate:      tomorrow.toISOString(),
      notifyBefore: 60,
    },
    {
      title:        'Morning workout',
      priority:     'low'     as const,
      category:     'health'  as const,
      dueDate:      tomorrow.toISOString(),
      repeat:       'daily'   as const,
    },
    {
      title:        'Review PR for notification plugin',
      description:  'Check the LocalNotifications integration branch',
      priority:     'high'    as const,
      category:     'work'    as const,
      dueDate:      yesterday.toISOString(),
    },
    {
      title:        'Read Clean Architecture by Uncle Bob',
      priority:     'low'     as const,
      category:     'learning' as const,
    },
  ]

  seeds.forEach(data => {
    const todo = createTodo.execute(data)

    if (todo.dueDate && todo.notifyBefore) {
      const notifTime = TodoEntity.getNotificationTime(todo)
      if (notifTime && notifTime > new Date()) {
        const notifId = `notif_${todo.id}`
        notifSvc.schedule({
          id:         notifId,
          title:      `⏰ ${todo.title}`,
          body:       'Your task is due soon',
          scheduleAt: notifTime,
          repeat:     todo.repeat ?? '',
        })
        updateTodo.execute(todo.id, { notifId })
      }
    }
  })
}

boot()
