// ─────────────────────────────────────────────────────────
// src/services/NotificationService.ts
//
// Uses Capacitor's LocalNotifications plugin for native integration.
// ─────────────────────────────────────────────────────────

import { LocalNotifications } from '@capacitor/local-notifications'
import type { INotificationService, ScheduleNotifDTO, NotifPermission, RepeatType } from '../types'

interface StoredEntry {
  title:      string
  body:       string
  scheduleAt: string  // ISO
  repeat:     RepeatType
}

export class NotificationService implements INotificationService {
  private readonly SCHED_KEY = 'taskr_notif_schedule'
  private _granted = false

  // ── Capacitor API: requestPermissions() ───────────────

  async requestPermission(): Promise<{ display: NotifPermission }> {
    const status = await LocalNotifications.requestPermissions()
    this._granted = status.display === 'granted'
    return { display: status.display as NotifPermission }
  }

  // ── Capacitor API: schedule() ─────────────────────────

  async schedule(cfg: ScheduleNotifDTO): Promise<void> {
    await this.cancel(cfg.id)  // always cancel before re-scheduling

    const delay = cfg.scheduleAt.getTime() - Date.now()
    if (delay <= 0) return

    this.persistEntry(cfg)

    await LocalNotifications.schedule({
      notifications: [
        {
          id: parseInt(cfg.id.replace(/\D/g, '').substring(0, 8)) || Math.floor(Math.random() * 1000000),
          title: cfg.title,
          body: cfg.body,
          schedule: { 
            at: cfg.scheduleAt,
            allowWhileIdle: true,
            every: cfg.repeat === 'daily' ? 'day' : cfg.repeat === 'weekly' ? 'week' : undefined
          },
          sound: 'beep.wav',
          actionTypeId: '',
          extra: null
        }
      ]
    })
  }

  // ── Capacitor API: cancel() ───────────────────────────

  async cancel(id: string): Promise<void> {
    const numericId = parseInt(id.replace(/\D/g, '').substring(0, 8))
    if (!isNaN(numericId)) {
      await LocalNotifications.cancel({
        notifications: [{ id: numericId }]
      })
    }
    
    const store = this.loadStore()
    delete store[id]
    this.saveStore(store)
  }

  // ── Queries ───────────────────────────────────────────

  getScheduledTime(id: string): string | null {
    return this.loadStore()[id]?.scheduleAt ?? null
  }

  get granted(): boolean { return this._granted }

  // ── Boot helpers ──────────────────────────────────────

  async checkStoredPermission(): Promise<void> {
    const status = await LocalNotifications.checkPermissions()
    this._granted = status.display === 'granted'
  }

  async restoreSchedules(): Promise<void> {
    const store = this.loadStore()
    const now = new Date()
    
    for (const [id, entry] of Object.entries(store)) {
      const at = new Date(entry.scheduleAt)
      if (at > now) {
        await this.schedule({ 
          id, 
          title: entry.title, 
          body: entry.body, 
          scheduleAt: at, 
          repeat: entry.repeat 
        })
      }
    }
  }

  // ── Private ───────────────────────────────────────────

  private persistEntry(cfg: ScheduleNotifDTO): void {
    const store = this.loadStore()
    store[cfg.id] = {
      title:      cfg.title,
      body:       cfg.body,
      scheduleAt: cfg.scheduleAt.toISOString(),
      repeat:     cfg.repeat ?? '',
    }
    this.saveStore(store)
  }

  private loadStore(): Record<string, StoredEntry> {
    try { return JSON.parse(localStorage.getItem(this.SCHED_KEY) ?? '{}') }
    catch { return {} }
  }

  private saveStore(data: Record<string, StoredEntry>): void {
    localStorage.setItem(this.SCHED_KEY, JSON.stringify(data))
  }
}
