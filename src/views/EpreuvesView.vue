<template>
  <div class="page-wrap container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Épreuves</h1>
        <p class="page-subtitle">Calendrier des compétitions olympiques</p>
      </div>
      <button class="btn btn-gold" @click="openCreate">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Nouvelle épreuve
      </button>
    </div>

    <DataTable
      :data="epreuves"
      :columns="columns"
      :loading="loading"
      search-placeholder="Rechercher une épreuve…"
      :filter-fn="filterFn"
      empty-icon="📅"
      empty-title="Aucune épreuve planifiée"
      empty-sub="Ajoutez les épreuves au calendrier olympique."
    >
      <template #actions>
        <button class="btn btn-ghost btn-sm" @click="fetchEpreuves">
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
          </svg>
          Rafraîchir
        </button>
      </template>

      <template #empty-action>
        <button class="btn btn-gold" style="margin-top:1rem" @click="openCreate">Créer une épreuve</button>
      </template>

      <template #row="{ row }">
        <td>
          <div class="epreuve-title-cell">
            <div class="epreuve-dot"></div>
            <div>
              <div class="cell-main">{{ row.libelle }}</div>
              <span class="id-pill">#{{ row.id }}</span>
            </div>
          </div>
        </td>
        <td>
          <span v-if="row.dateDebut" class="date-range">
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="opacity:.5">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
            {{ row.dateDebut }}
          </span>
          <span v-else class="cell-na">—</span>
        </td>
        <td>
          <span v-if="row.dateFin" class="date-range">
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="opacity:.5">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 13l4 4L19 7"/>
            </svg>
            {{ row.dateFin }}
          </span>
          <span v-else class="cell-na">—</span>
        </td>
        <td>
          <span v-if="row.dateDebut && row.dateFin" class="badge badge-green">
            {{ getDuration(row.dateDebut, row.dateFin) }}
          </span>
          <span v-else class="cell-na">—</span>
        </td>
      </template>

      <template #row-actions="{ row }">
        <button class="btn-icon" title="Modifier" @click="openEdit(row)">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
          </svg>
        </button>
        <button class="btn-icon danger" title="Supprimer" @click="confirmDelete(row)">
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </button>
      </template>
    </DataTable>

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
          <div class="modal">
            <div class="modal-header">
              <h2 class="modal-title">{{ isEditing ? 'Modifier l\'épreuve' : 'Nouvelle épreuve' }}</h2>
              <button class="modal-close" @click="closeModal">✕</button>
            </div>
            <div v-if="formError" class="alert alert-error">{{ formError }}</div>
            <div class="form-group">
              <label class="form-label">Libellé de l'épreuve *</label>
              <input v-model="form.libelle" class="form-input" placeholder="ex. 100m haies femmes" />
            </div>
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Date de début</label>
                <input v-model="form.dateDebut" class="form-input" placeholder="ex. 26/07/2024" />
              </div>
              <div class="form-group">
                <label class="form-label">Date de fin</label>
                <input v-model="form.dateFin" class="form-input" placeholder="ex. 27/07/2024" />
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" @click="closeModal">Annuler</button>
              <button class="btn btn-gold" :disabled="saving" @click="saveEpreuve">
                {{ saving ? 'Enregistrement…' : (isEditing ? 'Enregistrer' : 'Créer') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <Transition name="modal">
        <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
          <div class="modal" style="max-width:420px">
            <div class="modal-header">
              <h2 class="modal-title" style="color:#ef5350">Supprimer l'épreuve</h2>
              <button class="modal-close" @click="showDeleteModal = false">✕</button>
            </div>
            <p style="color:var(--ivory-dim);font-size:0.9rem;line-height:1.7">
              Supprimer l'épreuve <strong style="color:var(--ivory)">{{ epreuveToDelete?.libelle }}</strong> ?
            </p>
            <div class="modal-footer">
              <button class="btn btn-ghost" @click="showDeleteModal = false">Annuler</button>
              <button class="btn btn-danger" :disabled="deleting" @click="deleteEpreuve">
                {{ deleting ? 'Suppression…' : 'Supprimer' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import DataTable from '@/components/DataTable.vue'
import { epreuveService } from '@/services/api.js'
import { useAppStore } from '@/store/app.js'

const store = useAppStore()
const epreuves = ref([])
const loading = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const deleting = ref(false)
const formError = ref('')
const epreuveToDelete = ref(null)
const form = reactive({ id: null, libelle: '', dateDebut: '', dateFin: '' })

const columns = [
  { key: 'libelle',   label: 'Épreuve',       sortable: true },
  { key: 'dateDebut', label: 'Date de début',  sortable: true },
  { key: 'dateFin',   label: 'Date de fin',    sortable: true },
  { key: 'duration',  label: 'Durée' }
]

const filterFn = (row, q) => (row.libelle || '').toLowerCase().includes(q)

function getDuration(debut, fin) {
  try {
    const parse = s => {
      const parts = s.split('/')
      if (parts.length === 3) return new Date(+parts[2], +parts[1]-1, +parts[0])
      return new Date(s)
    }
    const d = parse(debut), f = parse(fin)
    const days = Math.round((f - d) / 86400000) + 1
    return `${days} jour${days > 1 ? 's' : ''}`
  } catch { return '?' }
}

async function fetchEpreuves() {
  loading.value = true
  try {
    const res = await epreuveService.getAll()
    epreuves.value = res.data
  } catch { store.notify('Impossible de charger les épreuves', 'error') }
  finally { loading.value = false }
}

function openCreate() {
  Object.assign(form, { id: null, libelle: '', dateDebut: '', dateFin: '' })
  isEditing.value = false; formError.value = ''; showModal.value = true
}
function openEdit(ep) {
  Object.assign(form, { id: ep.id, libelle: ep.libelle || '', dateDebut: ep.dateDebut || '', dateFin: ep.dateFin || '' })
  isEditing.value = true; formError.value = ''; showModal.value = true
}
function closeModal() { showModal.value = false }
function confirmDelete(ep) { epreuveToDelete.value = ep; showDeleteModal.value = true }

async function saveEpreuve() {
  if (!form.libelle.trim()) { formError.value = 'Le libellé est requis.'; return }
  saving.value = true; formError.value = ''
  try {
    const payload = { libelle: form.libelle, dateDebut: form.dateDebut || null, dateFin: form.dateFin || null }
    if (isEditing.value) {
      await epreuveService.update(form.id, payload)
      store.notify(`Épreuve "${form.libelle}" mise à jour`)
    } else {
      await epreuveService.create(payload)
      store.notify(`Épreuve "${form.libelle}" créée`)
    }
    await fetchEpreuves(); store.fetchStats(); closeModal()
  } catch (e) { formError.value = e.message || 'Erreur serveur.' }
  finally { saving.value = false }
}

async function deleteEpreuve() {
  if (!epreuveToDelete.value) return
  deleting.value = true
  try {
    await epreuveService.delete(epreuveToDelete.value.id)
    store.notify(`Épreuve "${epreuveToDelete.value.libelle}" supprimée`)
    epreuves.value = epreuves.value.filter(e => e.id !== epreuveToDelete.value.id)
    store.fetchStats(); showDeleteModal.value = false
  } catch { store.notify('Erreur suppression', 'error') }
  finally { deleting.value = false }
}

onMounted(fetchEpreuves)
</script>

<style scoped>
.page-wrap { padding-bottom: 3rem; }
.page-header {
  display: flex; justify-content: space-between; align-items: flex-end;
  flex-wrap: wrap; gap: 1rem;
}
.epreuve-title-cell { display: flex; align-items: center; gap: 0.75rem; }
.epreuve-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--or);
  box-shadow: 0 0 8px var(--or-muted);
  flex-shrink: 0;
}
.cell-main { font-weight: 500; color: var(--ivory); font-size: 0.9rem; margin-bottom: 0.15rem; }
.cell-na { color: rgba(245,240,232,0.2); font-size: 0.85rem; }
.date-range {
  display: inline-flex; align-items: center; gap: 0.4rem;
  font-family: var(--font-mono); font-size: 0.8rem; color: var(--ivory-dim);
}
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 1.25rem; }
</style>
