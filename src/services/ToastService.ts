// ─────────────────────────────────────────────────────────
// src/services/ToastService.ts
// ─────────────────────────────────────────────────────────

import type { IToastService, ToastType } from '../types'

export class ToastService implements IToastService {
  private readonly containerId = 'toast-container'

  show(message: string, type: ToastType = ''): void {
    const container = document.getElementById(this.containerId)
    if (!container) return

    const el = document.createElement('div')
    el.className  = ['toast', type].filter(Boolean).join(' ')
    el.textContent = message
    container.appendChild(el)

    setTimeout(() => {
      el.style.opacity    = '0'
      el.style.transition = 'opacity 0.3s'
    }, 2500)

    setTimeout(() => el.remove(), 2900)
  }
}
