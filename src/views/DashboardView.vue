<template>
  <div class="dashboard">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-bg">
        <div class="hero-circles">
          <div class="circle circle-1"></div>
          <div class="circle circle-2"></div>
          <div class="circle circle-3"></div>
        </div>
      </div>
      <div class="hero-content container">
        <div class="hero-eyebrow">
          <span class="badge badge-gold">🏅 Paris 2024</span>
        </div>
        <h1 class="hero-title">
          Jeux Olympiques<br>
          <em>d'été</em>
        </h1>
        <p class="hero-desc">
          Système d'administration centralisé pour la gestion<br>
          des athlètes, sports, épreuves et actualités.
        </p>
      </div>
    </section>

    <!-- Stats cards -->
    <div class="container">
      <div class="stats-grid">
        <RouterLink
          v-for="(stat, i) in stats"
          :key="stat.key"
          :to="stat.path"
          class="stat-card"
          :style="`animation-delay: ${i * 0.07}s`"
        >
          <div class="stat-accent" :style="`background: ${stat.color}`"></div>
          <div class="stat-icon" v-html="stat.icon"></div>
          <div class="stat-body">
            <div class="stat-value">
              <span v-if="appStore.loading" class="skeleton" style="width:40px;height:36px;display:inline-block"></span>
              <span v-else>{{ appStore.stats[stat.key] ?? '—' }}</span>
            </div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
          <div class="stat-arrow">→</div>
        </RouterLink>
      </div>

      <!-- Quick actions -->
      <div class="quick-section">
        <div class="section-header">
          <h2 class="section-title">Accès rapide</h2>
          <div class="divider-gold"></div>
        </div>
        <div class="quick-grid">
          <RouterLink v-for="action in quickActions" :key="action.label" :to="action.path" class="quick-card">
            <div class="quick-icon">{{ action.emoji }}</div>
            <div class="quick-info">
              <div class="quick-label">{{ action.label }}</div>
              <div class="quick-desc">{{ action.desc }}</div>
            </div>
            <svg class="quick-arrow" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5l7 7-7 7"/>
            </svg>
          </RouterLink>
        </div>
      </div>

      <!-- API Info -->
      <div class="api-info-card card">
        <div class="api-info-header">
          <h3>Endpoints API</h3>
          <a href="http://localhost:8080/swagger-ui.html" target="_blank" class="btn btn-outline btn-sm">
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
            </svg>
            Swagger UI
          </a>
        </div>
        <div class="endpoints-list">
          <div v-for="ep in endpoints" :key="ep.method+ep.path" class="endpoint-row">
            <span class="method-badge" :class="`method-${ep.method.toLowerCase()}`">{{ ep.method }}</span>
            <code class="ep-path">{{ ep.path }}</code>
            <span class="ep-desc">{{ ep.desc }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAppStore } from '@/store/app.js'

const appStore = useAppStore()

const stats = [
  {
    key: 'athletes', label: 'Athlètes', path: '/athletes',
    color: 'rgba(201,168,76,0.3)',
    icon: '<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>'
  },
  {
    key: 'sports', label: 'Sports', path: '/sports',
    color: 'rgba(26,115,232,0.3)',
    icon: '<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>'
  },
  {
    key: 'epreuves', label: 'Épreuves', path: '/epreuves',
    color: 'rgba(40,167,69,0.3)',
    icon: '<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>'
  },
  {
    key: 'pays', label: 'Pays', path: '/pays',
    color: 'rgba(220,53,69,0.3)',
    icon: '<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>'
  },
  {
    key: 'actualites', label: 'Actualités', path: '/actualites',
    color: 'rgba(111,66,193,0.3)',
    icon: '<svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/></svg>'
  }
]

const quickActions = [
  { emoji: '🏃', label: 'Ajouter un athlète',  desc: 'Enregistrer un nouveau participant', path: '/athletes' },
  { emoji: '🏋️', label: 'Nouveau sport',         desc: 'Créer une discipline olympique',     path: '/sports' },
  { emoji: '📅', label: 'Planifier une épreuve', desc: 'Définir une compétition',            path: '/epreuves' },
  { emoji: '📰', label: 'Publier une actus',     desc: 'Rédiger une nouvelle',               path: '/actualites' }
]

const endpoints = [
  { method: 'GET',    path: '/athletes',       desc: 'Liste tous les athlètes' },
  { method: 'POST',   path: '/athlete',         desc: 'Créer un athlète' },
  { method: 'PUT',    path: '/athlete/{id}',    desc: 'Modifier un athlète' },
  { method: 'DELETE', path: '/athlete/{id}',    desc: 'Supprimer un athlète' },
  { method: 'GET',    path: '/sports',          desc: 'Liste tous les sports' },
  { method: 'GET',    path: '/epreuves',        desc: 'Liste toutes les épreuves' },
  { method: 'GET',    path: '/actualites',      desc: 'Liste toutes les actualités' },
  { method: 'GET',    path: '/pays',            desc: 'Liste tous les pays' }
]
</script>

<style scoped>
.dashboard { min-height: 100vh; }

/* ── Hero ── */
.hero {
  position: relative;
  padding: 5rem 0 4rem;
  overflow: hidden;
  border-bottom: 1px solid rgba(201,168,76,0.08);
}
.hero-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.hero-circles { position: absolute; inset: 0; }
.circle {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(201,168,76,0.06);
}
.circle-1 { width: 600px; height: 600px; right: -200px; top: -200px; }
.circle-2 { width: 400px; height: 400px; right: -100px; top: -50px;  border-color: rgba(201,168,76,0.04); }
.circle-3 { width: 200px; height: 200px; right: 100px;  top: 50px;   border-color: rgba(201,168,76,0.08); background: rgba(201,168,76,0.02); }

.hero-content {
  position: relative;
  z-index: 1;
  animation: fadeInUp 0.6s ease;
}
.hero-eyebrow { margin-bottom: 1.5rem; }
.hero-title {
  font-family: var(--font-display);
  font-size: clamp(3rem, 6vw, 5.5rem);
  font-weight: 300;
  color: var(--ivory);
  line-height: 1.05;
  margin-bottom: 1.25rem;
}
.hero-title em {
  font-style: italic;
  color: var(--or-light);
}
.hero-desc {
  color: var(--ivory-dim);
  font-size: 1rem;
  line-height: 1.7;
  max-width: 480px;
}

/* ── Stats Grid ── */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  padding: 2.5rem 0 2rem;
}

.stat-card {
  position: relative;
  background: var(--noir-mid);
  border: 1px solid rgba(201,168,76,0.1);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 1rem;
  overflow: hidden;
  transition: all var(--transition);
  animation: fadeInUp 0.5s ease both;
}
.stat-card:hover {
  border-color: rgba(201,168,76,0.3);
  transform: translateY(-3px);
  box-shadow: var(--shadow-gold);
}

.stat-accent {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
}
.stat-icon {
  width: 44px; height: 44px;
  border-radius: var(--radius);
  background: var(--ivory-ghost);
  display: flex; align-items: center; justify-content: center;
  color: var(--or);
  flex-shrink: 0;
}
.stat-body { flex: 1; min-width: 0; }
.stat-value {
  font-family: var(--font-display);
  font-size: 2.5rem;
  font-weight: 300;
  color: var(--ivory);
  line-height: 1;
  margin-bottom: 0.15rem;
}
.stat-label {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ivory-dim);
}
.stat-arrow {
  color: var(--or-dark);
  font-size: 1.2rem;
  transition: all var(--transition);
}
.stat-card:hover .stat-arrow { color: var(--or); transform: translateX(3px); }

/* ── Quick section ── */
.quick-section { padding-bottom: 2rem; }
.section-header { margin-bottom: 1.25rem; }
.section-title {
  font-family: var(--font-display);
  font-size: 1.6rem;
  font-weight: 300;
  color: var(--ivory);
  margin-bottom: 0.5rem;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 0.75rem;
}
.quick-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.1rem 1.25rem;
  background: var(--noir-light);
  border: 1px solid rgba(255,255,255,0.05);
  border-radius: var(--radius);
  text-decoration: none;
  transition: all var(--transition);
}
.quick-card:hover {
  background: var(--ivory-ghost);
  border-color: rgba(201,168,76,0.2);
  transform: translateX(3px);
}
.quick-icon { font-size: 1.5rem; }
.quick-info { flex: 1; }
.quick-label { font-size: 0.9rem; font-weight: 500; color: var(--ivory); }
.quick-desc { font-size: 0.78rem; color: var(--ivory-dim); margin-top: 0.1rem; }
.quick-arrow { color: var(--or-dark); flex-shrink: 0; transition: transform var(--transition); }
.quick-card:hover .quick-arrow { color: var(--or); transform: translateX(3px); }

/* ── API info ── */
.api-info-card { margin-bottom: 2.5rem; }
.api-info-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 1.25rem;
}
.api-info-header h3 {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 300;
  color: var(--ivory);
}

.endpoints-list { display: flex; flex-direction: column; gap: 0.35rem; }
.endpoint-row {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.55rem 0.75rem;
  border-radius: var(--radius-sm);
  transition: background var(--transition);
}
.endpoint-row:hover { background: var(--ivory-ghost); }

.method-badge {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  padding: 0.15rem 0.5rem;
  border-radius: 3px;
  min-width: 58px;
  text-align: center;
  text-transform: uppercase;
}
.method-get    { background: rgba(40,167,69,0.15);   color: #66bb6a; }
.method-post   { background: rgba(26,115,232,0.15);  color: #90caf9; }
.method-put    { background: rgba(255,160,0,0.15);   color: #ffcc80; }
.method-delete { background: rgba(220,53,69,0.15);   color: #ef9a9a; }

.ep-path {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--or-light);
  min-width: 180px;
}
.ep-desc {
  font-size: 0.8rem;
  color: var(--ivory-dim);
}
</style>
