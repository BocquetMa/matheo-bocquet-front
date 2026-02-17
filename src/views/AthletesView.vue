<template>
  <div class="page-wrap container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Athlètes</h1>
        <p class="page-subtitle">Gestion des participants olympiques</p>
      </div>
      <button class="btn btn-gold" @click="openCreate">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Nouvel athlète
      </button>
    </div>

    <DataTable
      :data="athletes"
      :columns="columns"
      :loading="loading"
      search-placeholder="Rechercher un athlète…"
      :filter-fn="filterFn"
      empty-icon="🏃"
      empty-title="Aucun athlète enregistré"
      empty-sub="Commencez par ajouter des athlètes à la base."
    >
      <template #actions>
        <button class="btn btn-ghost btn-sm" @click="fetchAthletes">
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
          </svg>
          Rafraîchir
        </button>
      </template>

      <template #empty-action>
        <button class="btn btn-gold" style="margin-top:1rem" @click="openCreate">Ajouter le premier athlète</button>
      </template>

      <template #row="{ row }">
        <td>
          <div class="athlete-cell">
            <div class="avatar">{{ initials(row.nom, row.prenom) }}</div>
            <div>
              <div class="cell-main">{{ row.prenom }} {{ row.nom }}</div>
              <div class="cell-sub id-pill">#{{ row.id }}</div>
            </div>
          </div>
        </td>
        <td>
          <span v-if="row.pays" class="badge badge-blue">{{ row.pays.nom }}</span>
          <span v-else class="cell-na">—</span>
        </td>
        <td>
          <span v-if="row.sport" class="badge badge-gold">{{ row.sport.nom }}</span>
          <span v-else class="cell-na">—</span>
        </td>
        <td>
          <span v-if="row.dateNaiss" class="cell-date">{{ formatDate(row.dateNaiss) }}</span>
          <span v-else class="cell-na">—</span>
        </td>
        <td>
          <span class="badge badge-green">{{ row.epreuves?.length ?? 0 }} épreuve{{ row.epreuves?.length !== 1 ? 's' : '' }}</span>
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

    <!-- Modal Créer / Modifier -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
          <div class="modal">
            <div class="modal-header">
              <h2 class="modal-title">{{ isEditing ? 'Modifier l\'athlète' : 'Nouvel athlète' }}</h2>
              <button class="modal-close" @click="closeModal">✕</button>
            </div>

            <div v-if="formError" class="alert alert-error">{{ formError }}</div>

            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Prénom *</label>
                <input v-model="form.prenom" class="form-input" placeholder="ex. Léon" />
              </div>
              <div class="form-group">
                <label class="form-label">Nom *</label>
                <input v-model="form.nom" class="form-input" placeholder="ex. Marchand" />
              </div>
              <div class="form-group">
                <label class="form-label">Date de naissance</label>
                <input v-model="form.dateNaiss" class="form-input" type="date" />
              </div>
              <div class="form-group">
                <label class="form-label">Pays</label>
                <select v-model="form.pays" class="form-select">
                  <option :value="null">— Sélectionner —</option>
                  <option v-for="p in pays" :key="p.id" :value="{ id: p.id }">{{ p.nom }}</option>
                </select>
              </div>
              <div class="form-group" style="grid-column:1/-1">
                <label class="form-label">Sport</label>
                <select v-model="form.sport" class="form-select">
                  <option :value="null">— Sélectionner —</option>
                  <option v-for="s in sports" :key="s.id" :value="{ id: s.id }">{{ s.nom }}</option>
                </select>
              </div>
            </div>

            <div class="modal-footer">
              <button class="btn btn-ghost" @click="closeModal">Annuler</button>
              <button class="btn btn-gold" :disabled="saving" @click="saveAthlete">
                <span v-if="saving">Enregistrement…</span>
                <span v-else>{{ isEditing ? 'Enregistrer' : 'Créer l\'athlète' }}</span>
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Confirmation suppression -->
      <Transition name="modal">
        <div v-if="showDeleteModal" class="modal-overlay" @click.self="showDeleteModal = false">
          <div class="modal" style="max-width:420px">
            <div class="modal-header">
              <h2 class="modal-title" style="color:#ef5350">Confirmer la suppression</h2>
              <button class="modal-close" @click="showDeleteModal = false">✕</button>
            </div>
            <p style="color:var(--ivory-dim);font-size:0.9rem;line-height:1.7">
              Vous allez supprimer l'athlète
              <strong style="color:var(--ivory)">{{ athleteToDelete?.prenom }} {{ athleteToDelete?.nom }}</strong>.
              Cette action est irréversible.
            </p>
            <div class="modal-footer">
              <button class="btn btn-ghost" @click="showDeleteModal = false">Annuler</button>
              <button class="btn btn-danger" :disabled="deleting" @click="deleteAthlete">
                <span v-if="deleting">Suppression…</span>
                <span v-else>Supprimer</span>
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
import { athleteService, sportService, paysService } from '@/services/api.js'
import { useAppStore } from '@/store/app.js'

const store = useAppStore()

const athletes = ref([])
const sports   = ref([])
const pays     = ref([])
const loading  = ref(false)

const showModal      = ref(false)
const showDeleteModal = ref(false)
const isEditing      = ref(false)
const saving         = ref(false)
const deleting       = ref(false)
const formError      = ref('')
const athleteToDelete = ref(null)

const form = reactive({ id: null, nom: '', prenom: '', dateNaiss: '', pays: null, sport: null })

const columns = [
  { key: 'nom',       label: 'Athlète', sortable: true },
  { key: 'pays',      label: 'Pays',    sortable: false },
  { key: 'sport',     label: 'Sport',   sortable: false },
  { key: 'dateNaiss', label: 'Naissance', sortable: true },
  { key: 'epreuves',  label: 'Épreuves' }
]

const filterFn = (row, q) =>
  [row.nom, row.prenom, row.pays?.nom, row.sport?.nom]
    .filter(Boolean).join(' ').toLowerCase().includes(q)

function initials(nom, prenom) {
  return [(prenom || '').charAt(0), (nom || '').charAt(0)].join('').toUpperCase()
}
function formatDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}

async function fetchAthletes() {
  loading.value = true
  try {
    const res = await athleteService.getAll()
    athletes.value = res.data
  } catch (e) {
    store.notify('Impossible de charger les athlètes', 'error')
  } finally {
    loading.value = false
  }
}

async function fetchSelects() {
  const [s, p] = await Promise.all([sportService.getAll(), paysService.getAll()])
  sports.value = s.data
  pays.value   = p.data
}

function openCreate() {
  Object.assign(form, { id: null, nom: '', prenom: '', dateNaiss: '', pays: null, sport: null })
  isEditing.value = false
  formError.value = ''
  showModal.value = true
}

function openEdit(athlete) {
  Object.assign(form, {
    id: athlete.id,
    nom:        athlete.nom || '',
    prenom:     athlete.prenom || '',
    dateNaiss:  athlete.dateNaiss || '',
    pays:       athlete.pays ? { id: athlete.pays.id } : null,
    sport:      athlete.sport ? { id: athlete.sport.id } : null
  })
  isEditing.value = true
  formError.value = ''
  showModal.value = true
}

function closeModal() { showModal.value = false }

function confirmDelete(athlete) {
  athleteToDelete.value = athlete
  showDeleteModal.value = true
}

async function saveAthlete() {
  if (!form.nom.trim() || !form.prenom.trim()) {
    formError.value = 'Le prénom et le nom sont requis.'
    return
  }
  saving.value = true
  formError.value = ''
  try {
    const payload = { ...form }
    if (!payload.dateNaiss) delete payload.dateNaiss
    if (isEditing.value) {
      await athleteService.update(form.id, payload)
      store.notify(`Athlète ${form.prenom} ${form.nom} mis à jour`)
    } else {
      await athleteService.create(payload)
      store.notify(`Athlète ${form.prenom} ${form.nom} créé`)
    }
    await fetchAthletes()
    store.fetchStats()
    closeModal()
  } catch (e) {
    formError.value = e.message || 'Une erreur est survenue.'
  } finally {
    saving.value = false
  }
}

async function deleteAthlete() {
  if (!athleteToDelete.value) return
  deleting.value = true
  try {
    await athleteService.delete(athleteToDelete.value.id)
    store.notify(`Athlète ${athleteToDelete.value.prenom} ${athleteToDelete.value.nom} supprimé`)
    athletes.value = athletes.value.filter(a => a.id !== athleteToDelete.value.id)
    store.fetchStats()
    showDeleteModal.value = false
  } catch (e) {
    store.notify('Erreur lors de la suppression', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => { fetchAthletes(); fetchSelects() })
</script>

<style scoped>
.page-wrap { padding-bottom: 3rem; }
.page-header {
  display: flex; justify-content: space-between; align-items: flex-end;
  flex-wrap: wrap; gap: 1rem;
}

.athlete-cell { display: flex; align-items: center; gap: 0.75rem; }
.avatar {
  width: 36px; height: 36px; border-radius: 50%;
  background: linear-gradient(135deg, var(--or-dark), var(--or));
  color: var(--noir);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-display);
  font-size: 0.8rem; font-weight: 600;
  flex-shrink: 0;
  letter-spacing: 0.02em;
}
.cell-main { font-weight: 500; color: var(--ivory); font-size: 0.9rem; }
.cell-sub  { margin-top: 0.15rem; }
.cell-na   { color: rgba(245,240,232,0.2); font-size: 0.85rem; }
.cell-date { font-family: var(--font-mono); font-size: 0.8rem; color: var(--ivory-dim); }

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 1.25rem;
}
@media (max-width: 480px) { .form-grid { grid-template-columns: 1fr; } }

/* Modal transitions */
.modal-enter-active .modal-overlay,
.modal-leave-active .modal-overlay { transition: opacity 0.25s; }
.modal-enter-from .modal-overlay,
.modal-leave-to .modal-overlay { opacity: 0; }
.modal-enter-active .modal,
.modal-leave-active .modal { transition: transform 0.25s, opacity 0.25s; }
.modal-enter-from .modal { transform: translateY(20px); opacity: 0; }
.modal-leave-to .modal  { transform: translateY(20px); opacity: 0; }
</style>
