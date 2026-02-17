<template>
  <div class="datatable-wrapper">
    <!-- Header with search + actions -->
    <div class="dt-header">
      <div class="dt-search">
        <svg class="search-icon" width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/>
        </svg>
        <input
          v-model="search"
          class="search-input"
          :placeholder="searchPlaceholder"
          type="text"
        />
        <button v-if="search" class="search-clear" @click="search = ''">✕</button>
      </div>
      <div class="dt-actions">
        <slot name="actions" />
      </div>
    </div>

    <!-- Count indicator -->
    <div class="dt-meta" v-if="!loading && filtered.length > 0">
      <span class="dt-count">
        <span class="count-num">{{ filtered.length }}</span>
        {{ filtered.length > 1 ? 'résultats' : 'résultat' }}
        <span v-if="search" class="count-filter">pour « {{ search }} »</span>
      </span>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="dt-loading">
      <div class="spinner"></div>
      <span>Chargement…</span>
    </div>

    <!-- Empty -->
    <div v-else-if="filtered.length === 0" class="empty-state">
      <div class="empty-icon">{{ emptyIcon }}</div>
      <div class="empty-title">{{ search ? 'Aucun résultat' : emptyTitle }}</div>
      <div class="empty-sub">{{ search ? `Aucun résultat pour "${search}"` : emptySub }}</div>
      <slot name="empty-action" />
    </div>

    <!-- Table -->
    <div v-else class="dt-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              :style="col.width ? `width:${col.width}` : ''"
              @click="col.sortable ? sortBy(col.key) : null"
              :class="{ sortable: col.sortable, sorted: sortKey === col.key }"
            >
              {{ col.label }}
              <span v-if="col.sortable" class="sort-icon">
                {{ sortKey === col.key ? (sortDir === 'asc' ? '↑' : '↓') : '↕' }}
              </span>
            </th>
            <th class="th-actions" style="width:100px">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, idx) in paginated" :key="row.id || idx" class="dt-row" :style="`animation-delay:${idx*0.03}s`">
            <slot name="row" :row="row" />
            <td class="td-actions">
              <div class="action-btns">
                <slot name="row-actions" :row="row" />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="dt-pagination">
      <button class="page-btn" :disabled="page <= 1" @click="page--">
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
      </button>
      <template v-for="p in pageNumbers" :key="p">
        <span v-if="p === '...'" class="page-dots">…</span>
        <button v-else class="page-btn" :class="{ active: page === p }" @click="page = p">{{ p }}</button>
      </template>
      <button class="page-btn" :disabled="page >= totalPages" @click="page++">
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  data:              { type: Array,  default: () => [] },
  columns:           { type: Array,  required: true },
  loading:           { type: Boolean, default: false },
  searchPlaceholder: { type: String,  default: 'Rechercher…' },
  filterFn:          { type: Function, default: null },
  emptyIcon:         { type: String,  default: '📭' },
  emptyTitle:        { type: String,  default: 'Aucun élément' },
  emptySub:          { type: String,  default: 'Aucun enregistrement trouvé' },
  perPage:           { type: Number,  default: 10 }
})

const search  = ref('')
const page    = ref(1)
const sortKey = ref('')
const sortDir = ref('asc')

watch(search, () => { page.value = 1 })

const filtered = computed(() => {
  let list = props.data
  if (search.value) {
    const q = search.value.toLowerCase()
    if (props.filterFn) {
      list = list.filter(r => props.filterFn(r, q))
    } else {
      list = list.filter(r => JSON.stringify(r).toLowerCase().includes(q))
    }
  }
  if (sortKey.value) {
    list = [...list].sort((a, b) => {
      const av = a[sortKey.value] ?? ''
      const bv = b[sortKey.value] ?? ''
      const cmp = String(av).localeCompare(String(bv), 'fr', { numeric: true })
      return sortDir.value === 'asc' ? cmp : -cmp
    })
  }
  return list
})

const totalPages = computed(() => Math.ceil(filtered.value.length / props.perPage))
const paginated  = computed(() => {
  const start = (page.value - 1) * props.perPage
  return filtered.value.slice(start, start + props.perPage)
})

const pageNumbers = computed(() => {
  const total = totalPages.value
  const cur   = page.value
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = [1]
  if (cur > 3) pages.push('...')
  for (let i = Math.max(2, cur - 1); i <= Math.min(total - 1, cur + 1); i++) pages.push(i)
  if (cur < total - 2) pages.push('...')
  pages.push(total)
  return pages
})

function sortBy(key) {
  if (sortKey.value === key) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortDir.value = 'asc'
  }
}
</script>

<style scoped>
.datatable-wrapper {
  background: var(--noir-mid);
  border: 1px solid rgba(201,168,76,0.12);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.dt-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid rgba(255,255,255,0.04);
  flex-wrap: wrap;
}

.dt-search {
  flex: 1;
  min-width: 200px;
  position: relative;
  display: flex;
  align-items: center;
}
.search-icon {
  position: absolute;
  left: 0.75rem;
  color: var(--ivory-dim);
  pointer-events: none;
}
.search-input {
  width: 100%;
  background: var(--noir-light);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: var(--radius-sm);
  color: var(--ivory);
  font-family: var(--font-body);
  font-size: 0.875rem;
  padding: 0.55rem 2.25rem 0.55rem 2.25rem;
  outline: none;
  transition: all var(--transition);
}
.search-input:focus {
  border-color: var(--or-dark);
  box-shadow: 0 0 0 3px var(--or-glow);
}
.search-input::placeholder { color: rgba(245,240,232,0.2); }
.search-clear {
  position: absolute;
  right: 0.6rem;
  background: none; border: none;
  color: var(--ivory-dim); cursor: pointer;
  font-size: 0.75rem;
  transition: color var(--transition);
}
.search-clear:hover { color: var(--ivory); }

.dt-actions { display: flex; gap: 0.5rem; align-items: center; }

.dt-meta {
  padding: 0.5rem 1.5rem;
  border-bottom: 1px solid rgba(255,255,255,0.03);
}
.dt-count { font-family: var(--font-mono); font-size: 0.72rem; color: var(--ivory-dim); letter-spacing: 0.06em; }
.count-num { color: var(--or); font-weight: 500; }
.count-filter { color: var(--ivory-dim); }

.dt-loading {
  display: flex; align-items: center; justify-content: center;
  gap: 1rem; padding: 4rem; color: var(--ivory-dim);
  font-size: 0.875rem;
}

.dt-table-wrap { overflow-x: auto; }

th.sortable { cursor: pointer; user-select: none; }
th.sortable:hover { color: var(--or-light); }
th.sorted { color: var(--or); }
.sort-icon { margin-left: 0.35rem; font-size: 0.75rem; opacity: 0.6; }

.dt-row { animation: fadeInUp 0.3s ease both; }

.th-actions { text-align: right !important; }
.td-actions { text-align: right; }
.action-btns {
  display: flex; align-items: center; justify-content: flex-end; gap: 0.4rem;
}

/* ── Pagination ── */
.dt-pagination {
  display: flex; align-items: center; justify-content: center;
  gap: 0.3rem; padding: 1rem;
  border-top: 1px solid rgba(255,255,255,0.04);
}
.page-btn {
  width: 32px; height: 32px;
  display: flex; align-items: center; justify-content: center;
  background: transparent;
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: var(--radius-sm);
  color: var(--ivory-dim);
  font-family: var(--font-mono);
  font-size: 0.8rem;
  cursor: pointer;
  transition: all var(--transition);
}
.page-btn:hover:not(:disabled) {
  background: var(--ivory-ghost);
  color: var(--ivory);
  border-color: rgba(255,255,255,0.15);
}
.page-btn.active {
  background: rgba(201,168,76,0.15);
  color: var(--or);
  border-color: rgba(201,168,76,0.3);
}
.page-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.page-dots { color: var(--ivory-dim); font-size: 0.8rem; padding: 0 0.2rem; }
</style>
