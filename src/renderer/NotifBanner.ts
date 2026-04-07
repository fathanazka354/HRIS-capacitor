// ─────────────────────────────────────────────────────────
// src/renderer/NotifBanner.ts
// Controls the notification permission banner UI.
// ─────────────────────────────────────────────────────────

import type { INotificationService, IToastService } from '../types'

export class NotifBanner {
  constructor(
    private readonly notifSvc: INotificationService,
    private readonly toast:    IToastService,
  ) {}

  mount(): void {
    const btn = document.getElementById('notif-btn') as HTMLButtonElement | null
    if (btn) {
      btn.addEventListener('click', async () => {
        await this.notifSvc.requestPermission()
        this.update()
        this.toast.show('Notifications enabled!', 'success')
      })
    }
    this.update()
  }

  update(): void {
    const text = document.getElementById('notif-banner-text')
    const btn  = document.getElementById('notif-btn') as HTMLButtonElement | null
    if (!text || !btn) return

    if (this.notifSvc.granted) {
      text.textContent  = 'Notifications active — scheduled reminders will fire on time.'
      btn.style.display = 'none'
    } else {
      text.textContent  = 'Enable notifications to get task reminders.'
      btn.style.display = ''
    }
  }
}
