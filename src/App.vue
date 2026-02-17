<template>
  <div class="app-shell">
    <!-- Sidebar Navigation -->
    <aside class="sidebar" :class="{ collapsed: sidebarCollapsed }">
      <div class="sidebar-brand">
        <div class="brand-logo">
          <div class="rings-mini">
            <span v-for="i in 5" :key="i" :class="`ring ring-${i}`"></span>
          </div>
        </div>
        <div class="brand-text" v-show="!sidebarCollapsed">
          <span class="brand-main">Paris 2024</span>
          <span class="brand-sub">Olympic Manager</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.name"
          :to="item.path"
          class="nav-item"
          :class="{ active: $route.path === item.path }"
        >
          <span class="nav-icon" v-html="item.icon"></span>
          <span class="nav-label" v-show="!sidebarCollapsed">{{ item.label }}</span>
          <span class="nav-badge" v-if="item.badge && !sidebarCollapsed">
            {{ store.stats[item.badge] ?? '—' }}
          </span>
        </RouterLink>
      </nav>

      <button class="sidebar-toggle" @click="sidebarCollapsed = !sidebarCollapsed">
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path v-if="!sidebarCollapsed" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M11 19l-7-7 7-7M18 19l-7-7 7-7"/>
          <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                d="M13 5l7 7-7 7M6 5l7 7-7 7"/>
        </svg>
      </button>
    </aside>

    <!-- Main content -->
    <main class="main-content">
      <!-- Top bar -->
      <header class="topbar">
        <div class="topbar-left">
          <h1 class="topbar-title">{{ currentRouteTitle }}</h1>
        </div>
        <div class="topbar-right">
          <div class="topbar-date">
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
            {{ currentDate }}
          </div>
          <div class="topbar-divider"></div>
          <div class="topbar-status">
            <span class="status-dot"></span>
            API Connectée
          </div>
        </div>
      </header>

      <!-- Router view -->
      <div class="content-area">
        <RouterView v-slot="{ Component }">
          <Transition name="page" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </div>
    </main>

    <!-- Toast notification -->
    <Transition name="toast">
      <div
        v-if="store.notification"
        class="toast"
        :class="`toast-${store.notification.type}`"
        :key="store.notification.id"
      >
        <span class="toast-icon">
          <span v-if="store.notification.type === 'success'">✓</span>
          <span v-else-if="store.notification.type === 'error'">✕</span>
          <span v-else>ℹ</span>
        </span>
        {{ store.notification.message }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/store/app.js'

const store = useAppStore()
const route = useRoute()
const sidebarCollapsed = ref(false)

const navItems = [
  {
    name: 'dashboard', path: '/', label: 'Tableau de bord',
    icon: '<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>'
  },
  {
    name: 'athletes', path: '/athletes', label: 'Athlètes', badge: 'athletes',
    icon: '<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>'
  },
  {
    name: 'sports', path: '/sports', label: 'Sports', badge: 'sports',
    icon: '<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>'
  },
  {
    name: 'epreuves', path: '/epreuves', label: 'Épreuves', badge: 'epreuves',
    icon: '<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>'
  },
  {
    name: 'actualites', path: '/actualites', label: 'Actualités', badge: 'actualites',
    icon: '<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/></svg>'
  },
  {
    name: 'pays', path: '/pays', label: 'Pays', badge: 'pays',
    icon: '<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"/></svg>'
  }
]

const currentRouteTitle = computed(() => {
  const item = navItems.find(n => n.path === route.path)
  return item?.label || 'Paris 2024'
})

const currentDate = computed(() => {
  return new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
})

onMounted(() => store.fetchStats())
</script>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
  background: var(--noir);
}

/* ── Sidebar ── */
.sidebar {
  width: 260px;
  min-height: 100vh;
  background: var(--noir-deep);
  border-right: 1px solid rgba(201,168,76,0.08);
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  height: 100vh;
  transition: width var(--transition-slow);
  flex-shrink: 0;
  z-index: 50;
}
.sidebar.collapsed { width: 72px; }

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem 1.25rem;
  border-bottom: 1px solid rgba(201,168,76,0.08);
  min-height: 80px;
}

.brand-logo {
  width: 40px; height: 40px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
}

.rings-mini {
  position: relative;
  width: 36px; height: 22px;
}
.ring {
  position: absolute;
  width: 14px; height: 14px;
  border-radius: 50%;
  border: 2px solid;
}
.ring-1 { left: 0;   top: 0;    border-color: #1a73e8; }
.ring-2 { left: 9px; top: 6px;  border-color: #ffd700; }
.ring-3 { left: 18px; top: 0;   border-color: #222; box-shadow: none; border-color: #333; }
.ring-4 { left: 0;   top: 6px;  border-color: #28a745; }
.ring-5 { left: 9px; top: 0px;  border-color: #dc3545; }

.brand-text { overflow: hidden; }
.brand-main {
  display: block;
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 400;
  color: var(--ivory);
  white-space: nowrap;
  letter-spacing: 0.03em;
}
.brand-sub {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--or);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  white-space: nowrap;
}

.sidebar-nav {
  flex: 1;
  padding: 1rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  overflow-y: auto;
  overflow-x: hidden;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.7rem 0.75rem;
  border-radius: var(--radius);
  color: rgba(245,240,232,0.45);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 400;
  letter-spacing: 0.01em;
  transition: all var(--transition);
  position: relative;
  white-space: nowrap;
  overflow: hidden;
}
.nav-item:hover {
  background: var(--ivory-ghost);
  color: var(--ivory);
}
.nav-item.active {
  background: linear-gradient(135deg, rgba(201,168,76,0.12), rgba(201,168,76,0.05));
  color: var(--or-light);
  border: 1px solid rgba(201,168,76,0.15);
}
.nav-item.active::before {
  content: '';
  position: absolute;
  left: 0; top: 20%; bottom: 20%;
  width: 2px;
  background: var(--or);
  border-radius: 0 2px 2px 0;
}

.nav-icon {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  opacity: 0.8;
}
.nav-item.active .nav-icon { opacity: 1; }
.nav-label { flex: 1; }
.nav-badge {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  background: rgba(201,168,76,0.1);
  color: var(--or);
  padding: 0.1rem 0.45rem;
  border-radius: 10px;
  letter-spacing: 0.04em;
}

.sidebar-toggle {
  margin: 0.75rem;
  padding: 0.6rem;
  background: var(--ivory-ghost);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: var(--radius);
  color: var(--ivory-dim);
  cursor: pointer;
  transition: all var(--transition);
  display: flex;
  align-items: center;
  justify-content: center;
}
.sidebar-toggle:hover {
  background: rgba(201,168,76,0.08);
  color: var(--or);
  border-color: rgba(201,168,76,0.2);
}

/* ── Main ── */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--noir);
}

/* ── Topbar ── */
.topbar {
  height: 64px;
  background: var(--noir-deep);
  border-bottom: 1px solid rgba(201,168,76,0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  position: sticky;
  top: 0;
  z-index: 40;
}
.topbar-title {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 300;
  letter-spacing: 0.04em;
  color: var(--ivory);
}
.topbar-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.topbar-date {
  display: flex; align-items: center; gap: 0.4rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--ivory-dim);
  letter-spacing: 0.06em;
  text-transform: capitalize;
}
.topbar-divider {
  width: 1px; height: 18px;
  background: rgba(255,255,255,0.08);
}
.topbar-status {
  display: flex; align-items: center; gap: 0.4rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: #66bb6a;
  letter-spacing: 0.06em;
}
.status-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: #66bb6a;
  box-shadow: 0 0 6px #66bb6a;
  animation: pulse-dot 2s infinite;
}
@keyframes pulse-dot {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.5; }
}

.content-area {
  flex: 1;
  padding: 0;
  overflow: hidden;
}

/* ── Toast ── */
.toast {
  position: fixed;
  bottom: 2rem; right: 2rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.85rem 1.25rem;
  border-radius: var(--radius);
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.01em;
  z-index: 9999;
  box-shadow: var(--shadow-deep);
  border: 1px solid;
  backdrop-filter: blur(8px);
  max-width: 360px;
}
.toast-success { background: rgba(26,107,58,0.9);  color: #a5d6a7; border-color: rgba(76,175,80,0.4); }
.toast-error   { background: rgba(192,57,43,0.9);  color: #ef9a9a; border-color: rgba(239,83,80,0.4); }
.toast-info    { background: rgba(26,58,107,0.9);  color: #90caf9; border-color: rgba(33,150,243,0.4); }
.toast-icon {
  width: 20px; height: 20px; border-radius: 50%;
  background: rgba(255,255,255,0.15);
  display: flex; align-items: center; justify-content: center;
  font-size: 0.75rem; font-weight: 700; flex-shrink: 0;
}

/* ── Page transitions ── */
.page-enter-active { animation: fadeInUp 0.3s ease; }
.page-leave-active { animation: fadeIn 0.2s ease reverse; }

/* ── Toast transitions ── */
.toast-enter-active { animation: slideUp 0.3s ease; }
.toast-leave-active { animation: fadeIn 0.2s ease reverse; }
</style>
