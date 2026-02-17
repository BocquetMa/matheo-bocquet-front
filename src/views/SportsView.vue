<template>
  <div class="page-wrap container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Sports</h1>
        <p class="page-subtitle">Disciplines olympiques Paris 2024</p>
      </div>
      <button class="btn btn-gold" @click="openCreate">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Nouveau sport
      </button>
    </div>

    <!-- Cards view -->
    <div v-if="!loading && sports.length > 0" class="sports-grid">
      <div
        v-for="(sport, i) in sports"
        :key="sport.id"
        class="sport-card card"
        :style="`animation-delay:${i*0.05}s`"
      >
        <div class="sport-icon-wrap">
          <span class="sport-emoji">{{ getSportEmoji(sport.nom) }}</span>
        </div>
        <div class="sport-body">
          <div class="sport-id id-pill">#{{ sport.id }}</div>
          <h3 class="sport-name">{{ sport.nom }}</h3>
          <p class="sport-desc" :title="sport.descriptif">{{ sport.descriptif || 'Aucune description.' }}</p>
        </div>
        <div class="sport-footer">
          <button class="btn btn-ghost btn-sm" @click="openEdit(sport)">
            <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
            </svg>
            Modifier
          </button>
          <button class="btn-icon danger" @click="confirmDelete(sport)">
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-grid">
      <div v-for="i in 6" :key="i" class="skeleton sport-card-skel"></div>
    </div>

    <!-- Empty -->
    <div v-if="!loading && sports.length === 0" class="empty-state">
      <div class="empty-icon">🏋️</div>
      <div class="empty-title">Aucun sport enregistré</div>
      <div class="empty-sub">Ajoutez les disciplines olympiques pour commencer.</div>
      <button class="btn btn-gold" style="margin-top:1rem" @click="openCreate">Ajouter un sport</button>
    </div>

    <!-- Modals -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
          <div class="modal">
            <div class="modal-header">
              <h2 class="modal-title">{{ isEditing ? 'Modifier le sport' : 'Nouveau sport' }}</h2>
              <button class="modal-close" @click="closeModal">✕</button>
            </div>
            <div v-if="formError" class="alert alert-error">{{ formError }}</div>
            <div class="form-group">
              <label class="form-label">Nom du sport *</label>
              <input v-model="form.nom" class="form-input" placeholder="ex. Natation synchronisée" />
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea v-model="form.descriptif" class="form-textarea" placeholder="Décrivez la discipline olympique…" rows="4"></textarea>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" @click="closeModal">Annuler</button>
              <button class="btn btn-gold" :disabled="saving" @click="saveSport">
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
              <h2 class="modal-title" style="color:#ef5350">Supprimer le sport</h2>
              <button class="modal-close" @click="showDeleteModal = false">✕</button>
            </div>
            <p style="color:var(--ivory-dim);font-size:0.9rem;line-height:1.7">
              Supprimer <strong style="color:var(--ivory)">{{ sportToDelete?.nom }}</strong> ?
              Cette action est irréversible.
            </p>
            <div class="modal-footer">
              <button class="btn btn-ghost" @click="showDeleteModal = false">Annuler</button>
              <button class="btn btn-danger" :disabled="deleting" @click="deleteSport">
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
import { sportService } from '@/services/api.js'
import { useAppStore } from '@/store/app.js'

const store  = useAppStore()
const sports = ref([])
const loading = ref(false)
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const deleting = ref(false)
const formError = ref('')
const sportToDelete = ref(null)
const form = reactive({ id: null, nom: '', descriptif: '' })

const SPORT_EMOJIS = {
  natation: '🏊', athlétisme: '🏃', cyclisme: '🚴', tennis: '🎾',
  basketball: '🏀', volleyball: '🏐', football: '⚽', boxe: '🥊',
  judo: '🥋', escrime: '🤺', tir: '🎯', aviron: '🚣', surf: '🏄',
  skateboard: '🛹', escalade: '🧗', handball: '🤾', rugby: '🏉',
  golf: '⛳', équitation: '🏇', karaté: '🥋', taekwondo: '🥋',
  lutte: '🤼', haltérophilie: '🏋️', gymnastique: '🤸', default: '🏅'
}

function getSportEmoji(nom) {
  if (!nom) return '🏅'
  const key = nom.toLowerCase().split(' ')[0]
  return SPORT_EMOJIS[key] || '🏅'
}

async function fetchSports() {
  loading.value = true
  try {
    const res = await sportService.getAll()
    sports.value = res.data
  } catch {
    store.notify('Impossible de charger les sports', 'error')
  } finally {
    loading.value = false
  }
}

function openCreate() {
  Object.assign(form, { id: null, nom: '', descriptif: '' })
  isEditing.value = false; formError.value = ''; showModal.value = true
}
function openEdit(sport) {
  Object.assign(form, { id: sport.id, nom: sport.nom || '', descriptif: sport.descriptif || '' })
  isEditing.value = true; formError.value = ''; showModal.value = true
}
function closeModal() { showModal.value = false }
function confirmDelete(sport) { sportToDelete.value = sport; showDeleteModal.value = true }

async function saveSport() {
  if (!form.nom.trim()) { formError.value = 'Le nom est requis.'; return }
  saving.value = true; formError.value = ''
  try {
    if (isEditing.value) {
      await sportService.update(form.id, { nom: form.nom, descriptif: form.descriptif })
      store.notify(`Sport "${form.nom}" mis à jour`)
    } else {
      await sportService.create({ nom: form.nom, descriptif: form.descriptif })
      store.notify(`Sport "${form.nom}" créé`)
    }
    await fetchSports(); store.fetchStats(); closeModal()
  } catch (e) {
    formError.value = e.message || 'Erreur serveur.'
  } finally { saving.value = false }
}

async function deleteSport() {
  if (!sportToDelete.value) return
  deleting.value = true
  try {
    await sportService.delete(sportToDelete.value.id)
    store.notify(`Sport "${sportToDelete.value.nom}" supprimé`)
    sports.value = sports.value.filter(s => s.id !== sportToDelete.value.id)
    store.fetchStats(); showDeleteModal.value = false
  } catch { store.notify('Erreur lors de la suppression', 'error') }
  finally { deleting.value = false }
}

onMounted(fetchSports)
</script>

<style scoped>
.page-wrap { padding-bottom: 3rem; }
.page-header {
  display: flex; justify-content: space-between; align-items: flex-end;
  flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;
}

.sports-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.25rem;
}

.sport-card {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  animation: fadeInUp 0.4s ease both;
}
.sport-icon-wrap {
  width: 56px; height: 56px;
  background: var(--or-glow);
  border: 1px solid rgba(201,168,76,0.2);
  border-radius: var(--radius);
  display: flex; align-items: center; justify-content: center;
  font-size: 1.75rem;
}
.sport-body { flex: 1; }
.sport-id { margin-bottom: 0.35rem; }
.sport-name {
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 400;
  color: var(--ivory);
  margin-bottom: 0.5rem;
}
.sport-desc {
  font-size: 0.83rem;
  color: var(--ivory-dim);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.sport-footer {
  display: flex; justify-content: space-between; align-items: center;
  padding-top: 0.75rem;
  border-top: 1px solid rgba(255,255,255,0.05);
}

.loading-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.25rem;
}
.sport-card-skel { height: 200px; border-radius: var(--radius-lg); }
</style>
