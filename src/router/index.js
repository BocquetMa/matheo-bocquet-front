import { createRouter, createWebHistory } from 'vue-router'

import DashboardView  from '@/views/DashboardView.vue'
import AthletesView   from '@/views/AthletesView.vue'
import SportsView     from '@/views/SportsView.vue'
import EpreuvesView   from '@/views/EpreuvesView.vue'
import ActualitesView from '@/views/ActualitesView.vue'
import PaysView       from '@/views/PaysView.vue'

const routes = [
  { path: '/',           name: 'dashboard',  component: DashboardView,  meta: { title: 'Tableau de bord' } },
  { path: '/athletes',   name: 'athletes',   component: AthletesView,   meta: { title: 'Athlètes' } },
  { path: '/sports',     name: 'sports',     component: SportsView,     meta: { title: 'Sports' } },
  { path: '/epreuves',   name: 'epreuves',   component: EpreuvesView,   meta: { title: 'Épreuves' } },
  { path: '/actualites', name: 'actualites', component: ActualitesView, meta: { title: 'Actualités' } },
  { path: '/pays',       name: 'pays',       component: PaysView,       meta: { title: 'Pays' } }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

// Mise à jour du titre de l'onglet
router.afterEach((to) => {
  document.title = `${to.meta.title || 'Paris 2024'} — JO Gestion`
})

export default router
