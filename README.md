# Taskr — Capacitor Todo App

> TypeScript · Clean Architecture · Capacitor Local Notifications

---

## Project Structure

```
taskr/
├── index.html                        ← Entry point (HTML template)
├── package.json
├── tsconfig.json
├── vite.config.ts
├── capacitor.config.ts
│
└── src/
    ├── styles/
    │   └── global.css                ← All styles, separated from logic
    │
    ├── types/
    │   └── index.ts                  ← All types, interfaces & DTOs
    │
    ├── domain/                       ← Layer 1: Pure business logic
    │   └── TodoEntity.ts
    │
    ├── data/                         ← Layer 2: Storage implementation
    │   └── TodoRepository.ts
    │
    ├── usecases/                     ← Layer 3: One file per use case
    │   ├── CreateTodoUseCase.ts
    │   ├── UpdateTodoUseCase.ts
    │   ├── DeleteTodoUseCase.ts
    │   ├── ToggleTodoUseCase.ts
    │   └── QueryTodosUseCase.ts
    │
    ├── services/                     ← Layer 4: External integrations
    │   ├── NotificationService.ts    ← Capacitor LocalNotifications bridge
    │   └── ToastService.ts
    │
    ├── controllers/                  ← Layer 5: UI-facing orchestrators
    │   ├── FormController.ts
    │   ├── TodoController.ts
    │   ├── ModalController.ts
    │   └── FilterController.ts
    │
    ├── renderer/                     ← Layer 6: Pure DOM rendering
    │   ├── TodoRenderer.ts
    │   ├── TodoCard.ts               ← Single card template
    │   ├── NotifBanner.ts
    │   └── helpers.ts                ← escHtml, formatRelativeDate, setText
    │
    └── main.ts                       ← Composition Root (DI wiring)
```

---

## Architecture — Dependency Rule

Dependencies only point **inward**. Outer layers know about inner layers, never the reverse.

```
  index.html
      │
  main.ts  ←─ Composition Root (only file that does "new X()")
      │
  ┌───┴────────────────────────────────────┐
  │  Controllers    ←   Use Cases          │
  │  Renderer       ←   Services           │
  │                 ←   Repository         │
  │                 ←   Domain Entity      │
  └────────────────────────────────────────┘
```

- `TodoEntity` knows nothing about storage, DOM, or services
- `TodoRepository` knows domain types only; implements `ITodoRepository`
- Use Cases depend on `ITodoRepository` interface, not the concrete class
- Controllers depend on use cases + service interfaces
- `main.ts` is the **only** place that calls `new`, wires everything together

---

## Getting Started

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Type check only (no emit)
npm run type-check

# Production build
npm run build
```

---

## Adding Capacitor Platforms

```bash
# After running npm run build at least once:
npx cap add ios
npx cap add android
npx cap sync

# Open in native IDE
npm run cap:ios        # Opens Xcode
npm run cap:android    # Opens Android Studio
```

---

## Swapping to Real Capacitor Notifications

Only `src/services/NotificationService.ts` needs to change.
Replace the web `Notification` API calls with:

```typescript
import { LocalNotifications } from '@capacitor/local-notifications'

// requestPermission()
const result = await LocalNotifications.requestPermissions()

// schedule()
await LocalNotifications.schedule({
  notifications: [{
    id:       Math.abs(hashCode(cfg.id)),  // must be a number
    title:    cfg.title,
    body:     cfg.body,
    schedule: { at: cfg.scheduleAt },
  }]
})

// cancel()
await LocalNotifications.cancel({
  notifications: [{ id: Math.abs(hashCode(id)) }]
})
```

**Zero other files change.** This is the benefit of the Dependency Inversion Principle.

---

## Running Tests

```bash
# Add Vitest
npm install -D vitest

# Example test for the domain layer (zero mocking needed):
# src/domain/TodoEntity.test.ts
import { TodoEntity } from './TodoEntity'
import { describe, it, expect } from 'vitest'

describe('TodoEntity', () => {
  it('throws when title is empty', () => {
    expect(() => TodoEntity.create({ title: '' })).toThrow('Title is required')
  })

  it('marks overdue when dueDate is in the past', () => {
    const todo = TodoEntity.create({
      title:   'Test',
      dueDate: new Date(Date.now() - 1000).toISOString(),
    })
    expect(TodoEntity.isOverdue(todo)).toBe(true)
  })
})
```
