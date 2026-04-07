// ─────────────────────────────────────────────────────────
// src/renderer/helpers.ts
// Pure utility functions used by the renderer.
// No DOM writes, no side-effects.
// ─────────────────────────────────────────────────────────

/**
 * Escape HTML special characters to prevent XSS.
 */
export function escHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Format an ISO date string as a human-readable relative label.
 * e.g. "in 30m", "2h ago", "Mar 15, 09:00 AM"
 */
export function formatRelativeDate(iso: string): string {
  const d    = new Date(iso)
  const diff = d.getTime() - Date.now()
  const mins = Math.round(diff / 60_000)

  if (Math.abs(mins) < 60) {
    return mins < 0 ? `${Math.abs(mins)}m ago` : `in ${mins}m`
  }

  const hrs = Math.round(diff / 3_600_000)
  if (Math.abs(hrs) < 24) {
    return hrs < 0 ? `${Math.abs(hrs)}h ago` : `in ${hrs}h`
  }

  return d.toLocaleDateString([], {
    month:  'short',
    day:    'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  })
}

/**
 * Set the textContent of a DOM element by id.
 */
export function setText(id: string, text: string): void {
  const el = document.getElementById(id)
  if (el) el.textContent = text
}
