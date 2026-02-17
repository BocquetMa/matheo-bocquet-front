<template>
  <div class="page-wrap container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Pays</h1>
        <p class="page-subtitle">Nations participantes aux Jeux Olympiques</p>
      </div>
      <div class="header-meta">
        <span class="badge badge-gold">{{ pays.length }} pays</span>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
    </div>

    <div v-else-if="pays.length === 0" class="empty-state">
      <div class="empty-icon">🌍</div>
      <div class="empty-title">Aucun pays enregistré</div>
      <div class="empty-sub">Les pays sont gérés via la base de données.</div>
    </div>

    <div v-else>
      <!-- Searchbar -->
      <div class="pays-search">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/>
        </svg>
        <input v-model="search" class="search-input" placeholder="Rechercher un pays…" />
        <button v-if="search" class="search-clear" @click="search = ''">✕</button>
      </div>

      <!-- Grid -->
      <div class="pays-grid">
        <div
          v-for="(p, i) in filtered"
          :key="p.id"
          class="pays-card"
          :style="`animation-delay:${Math.min(i, 20)*0.03}s`"
        >
          <div class="pays-flag">{{ getFlag(p.nom) }}</div>
          <div class="pays-info">
            <div class="pays-name">{{ p.nom }}</div>
            <div class="pays-id id-pill">#{{ p.id }}</div>
          </div>
        </div>
      </div>

      <div v-if="filtered.length === 0" class="empty-state" style="padding:3rem 0">
        <div class="empty-icon">🔍</div>
        <div class="empty-title">Aucun résultat</div>
        <div class="empty-sub">Aucun pays ne correspond à "{{ search }}"</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { paysService } from '@/services/api.js'
import { useAppStore } from '@/store/app.js'

const store   = useAppStore()
const pays    = ref([])
const loading = ref(false)
const search  = ref('')

const filtered = computed(() => {
  if (!search.value) return pays.value
  const q = search.value.toLowerCase()
  return pays.value.filter(p => (p.nom || '').toLowerCase().includes(q))
})

// Map pays → emoji flag (partiel, pour les plus connus)
const FLAGS = {
  france: '🇫🇷', 'états-unis': '🇺🇸', 'etats-unis': '🇺🇸', usa: '🇺🇸',
  chine: '🇨🇳', japon: '🇯🇵', 'royaume-uni': '🇬🇧', allemagne: '🇩🇪',
  australie: '🇦🇺', brésil: '🇧🇷', bresil: '🇧🇷', canada: '🇨🇦',
  italie: '🇮🇹', espagne: '🇪🇸', russie: '🇷🇺', corée: '🇰🇷',
  pays: '🇳🇱', netherlands: '🇳🇱', suède: '🇸🇪', suede: '🇸🇪',
  norvège: '🇳🇴', norvege: '🇳🇴', kenya: '🇰🇪', éthiopie: '🇪🇹',
  maroc: '🇲🇦', algérie: '🇩🇿', algerie: '🇩🇿', tunisie: '🇹🇳',
  belgique: '🇧🇪', suisse: '🇨🇭', autriche: '🇦🇹', pologne: '🇵🇱',
  argentine: '🇦🇷', mexique: '🇲🇽', jamaïque: '🇯🇲', jamaique: '🇯🇲',
  nigeria: '🇳🇬', afrique: '🇿🇦', grèce: '🇬🇷', grece: '🇬🇷',
  portugal: '🇵🇹', pays: '🇳🇱', danemark: '🇩🇰', finlande: '🇫🇮',
  hongrie: '🇭🇺', tchèque: '🇨🇿', tchece: '🇨🇿', roumanie: '🇷🇴',
  cuba: '🇨🇺', iran: '🇮🇷', turquie: '🇹🇷', inde: '🇮🇳',
  indonésie: '🇮🇩', indonesie: '🇮🇩', pakistan: '🇵🇰', thaïlande: '🇹🇭',
  thalande: '🇹🇭', vietnam: '🇻🇳', philipp: '🇵🇭', malaisie: '🇲🇾',
  ukraine: '🇺🇦', israel: '🇮🇱', egypte: '🇪🇬', égypte: '🇪🇬',
  ghana: '🇬🇭', colombie: '🇨🇴', chili: '🇨🇱', pérou: '🇵🇪', peru: '🇵🇪'
}

function getFlag(nom) {
  if (!nom) return '🌐'
  const key = nom.toLowerCase().replace(/[^a-zàâäéèêëîïôùûüçœæ-]/g, '')
  for (const [k, v] of Object.entries(FLAGS)) {
    if (key.includes(k)) return v
  }
  return '🌐'
}

onMounted(async () => {
  loading.value = true
  try {
    const res = await paysService.getAll()
    pays.value = res.data
  } catch { store.notify('Erreur chargement pays', 'error') }
  finally { loading.value = false }
})
</script>

<style scoped>
.page-wrap { padding-bottom: 3rem; }
.page-header {
  display: flex; justify-content: space-between; align-items: flex-end;
  flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem;
}
.loading-state { display: flex; justify-content: center; padding: 4rem; }

.pays-search {
  position: relative;
  display: flex;
  align-items: center;
  max-width: 400px;
  margin-bottom: 1.5rem;
  background: var(--noir-mid);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: var(--radius);
  padding: 0.55rem 0.75rem;
  gap: 0.5rem;
  transition: all var(--transition);
}
.pays-search:focus-within {
  border-color: var(--or-dark);
  box-shadow: 0 0 0 3px var(--or-glow);
}
.pays-search svg { color: var(--ivory-dim); flex-shrink: 0; }
.search-input {
  flex: 1; background: none; border: none; outline: none;
  color: var(--ivory); font-family: var(--font-body); font-size: 0.875rem;
}
.search-input::placeholder { color: rgba(245,240,232,0.2); }
.search-clear {
  background: none; border: none; cursor: pointer;
  color: var(--ivory-dim); font-size: 0.75rem; transition: color var(--transition);
}
.search-clear:hover { color: var(--ivory); }

.pays-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.75rem;
}
.pays-card {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.85rem 1rem;
  background: var(--noir-mid);
  border: 1px solid rgba(201,168,76,0.08);
  border-radius: var(--radius);
  animation: fadeInUp 0.3s ease both;
  transition: all var(--transition);
  cursor: default;
}
.pays-card:hover {
  background: var(--noir-light);
  border-color: rgba(201,168,76,0.2);
  transform: translateY(-1px);
}
.pays-flag { font-size: 1.75rem; line-height: 1; }
.pays-info { min-width: 0; }
.pays-name {
  font-size: 0.9rem; font-weight: 500; color: var(--ivory);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  margin-bottom: 0.15rem;
}
.pays-id { }
</style>
