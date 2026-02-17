import { defineStore } from 'pinia'
import { athleteService, sportService, epreuveService, paysService, actualiteService } from '@/services/api.js'

// ── Store global : compteurs dashboard ────────────
export const useAppStore = defineStore('app', {
  state: () => ({
    stats: { athletes: 0, sports: 0, epreuves: 0, pays: 0, actualites: 0 },
    loading: false,
    notification: null
  }),

  actions: {
    async fetchStats() {
      this.loading = true
      try {
        const [athletes, sports, epreuves, pays, actualites] = await Promise.all([
          athleteService.getAll(),
          sportService.getAll(),
          epreuveService.getAll(),
          paysService.getAll(),
          actualiteService.getAll()
        ])
        this.stats = {
          athletes:  [...athletes.data].length,
          sports:    [...sports.data].length,
          epreuves:  [...epreuves.data].length,
          pays:      [...pays.data].length,
          actualites:[...actualites.data].length
        }
      } catch (e) {
        console.error('fetchStats error', e)
      } finally {
        this.loading = false
      }
    },

    notify(message, type = 'success', duration = 3500) {
      this.notification = { message, type, id: Date.now() }
      setTimeout(() => { this.notification = null }, duration)
    }
  }
})
