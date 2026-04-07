// ─────────────────────────────────────────────────────────
// src/controllers/FilterController.ts
// Manages filter tab state and search input.
// ─────────────────────────────────────────────────────────

import type { AppState, FilterType } from '../types'

export class FilterController {
  constructor(
    private readonly state:    AppState,
    private readonly onFilter: () => void,
  ) {}

  setFilter(filter: FilterType): void {
    this.state.filter = filter

    document.querySelectorAll<HTMLElement>('.filter-chip').forEach(chip => {
      chip.classList.toggle('active', chip.dataset['filter'] === filter)
    })

    this.onFilter()
  }

  setSearch(query: string): void {
    this.state.search = query
    this.onFilter()
  }
}
