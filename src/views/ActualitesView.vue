<template>
  <div class="page-wrap container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Actualités</h1>
        <p class="page-subtitle">Fil d'informations des Jeux</p>
      </div>
      <button class="btn btn-gold" @click="openCreate">
        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Nouvelle actualité
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
    </div>

    <!-- Empty -->
    <div v-else-if="actualites.length === 0" class="empty-state">
      <div class="empty-icon">📰</div>
      <div class="empty-title">Aucune actualité publiée</div>
      <div class="empty-sub">Rédigez la première actualité des Jeux.</div>
      <button class="btn btn-gold" style="margin-top:1rem" @click="openCreate">Créer une actualité</button>
    </div>

    <!-- News feed -->
    <div v-else class="news-feed">
      <article
        v-for="(actu, i) in actualites"
        :key="actu.id"
        class="news-card card"
        :style="`animation-delay:${i*0.06}s`"
      >
        <div class="news-meta">
          <span class="id-pill">#{{ actu.id }}</span>
          <span v-if="actu.dateActualite" class="news-date">
            <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
            {{ formatDate(actu.dateActualite) }}
          </span>
          <div class="news-tags">
            <span v-if="actu.sport" class="badge badge-gold">{{ actu.sport.nom }}</span>
            <span v-if="actu.epreuve" class="badge badge-blue">{{ actu.epreuve.libelle }}</span>
          </div>
        </div>

        <h2 class="news-title">{{ actu.titre || 'Sans titre' }}</h2>

        <p class="news-content">{{ actu.contenu || 'Aucun contenu.' }}</p>

        <div class="news-footer">
          <button class="btn btn-ghost btn-sm" @click="openEdit(actu)">
            <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
            </svg>
            Modifier
          </button>
        </div>
      </article>
    </div>

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
          <div class="modal" style="max-width:640px">
            <div class="modal-header">
              <h2 class="modal-title">{{ isEditing ? 'Modifier l\'actualité' : 'Nouvelle actualité' }}</h2>
              <button class="modal-close" @click="closeModal">✕</button>
            </div>
            <div v-if="formError" class="alert alert-error">{{ formError }}</div>
            <div class="form-group">
              <label class="form-label">Titre *</label>
              <input v-model="form.titre" class="form-input" placeholder="ex. Record du monde battu en natation !" />
            </div>
            <div class="form-group">
              <label class="form-label">Contenu</label>
              <textarea v-model="form.contenu" class="form-textarea" rows="5" placeholder="Rédigez l'actualité…"></textarea>
            </div>
            <div class="form-grid-3">
              <div class="form-group">
                <label class="form-label">Date</label>
                <input v-model="form.dateActualite" class="form-input" type="date" />
              </div>
              <div class="form-group">
                <label class="form-label">Sport lié</label>
                <select v-model="form.sport" class="form-select">
                  <option :value="null">— Aucun —</option>
                  <option v-for="s in sports" :key="s.id" :value="{ id: s.id }">{{ s.nom }}</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Épreuve liée</label>
                <select v-model="form.epreuve" class="form-select">
                  <option :value="null">— Aucune —</option>
                  <option v-for="e in epreuves" :key="e.id" :value="{ id: e.id }">{{ e.libelle }}</option>
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-ghost" @click="closeModal">Annuler</button>
              <button class="btn btn-gold" :disabled="saving" @click="saveActualite">
                {{ saving ? 'Publication…' : (isEditing ? 'Enregistrer' : 'Publier') }}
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
import { actualiteService, sportService, epreuveService } from '@/services/api.js'
import { useAppStore } from '@/store/app.js'

const store     = useAppStore()
const actualites = ref([])
const sports    = ref([])
const epreuves  = ref([])
const loading   = ref(false)
const showModal = ref(false)
const isEditing = ref(false)
const saving    = ref(false)
const formError = ref('')
const form = reactive({ id: null, titre: '', contenu: '', dateActualite: '', sport: null, epreuve: null })

function formatDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

async function fetchAll() {
  loading.value = true
  try {
    const [a, s, e] = await Promise.all([
      actualiteService.getAll(), sportService.getAll(), epreuveService.getAll()
    ])
    actualites.value = a.data
    sports.value     = s.data
    epreuves.value   = e.data
  } catch { store.notify('Erreur de chargement', 'error') }
  finally { loading.value = false }
}

function openCreate() {
  Object.assign(form, { id: null, titre: '', contenu: '', dateActualite: '', sport: null, epreuve: null })
  isEditing.value = false; formError.value = ''; showModal.value = true
}
function openEdit(actu) {
  Object.assign(form, {
    id: actu.id, titre: actu.titre || '', contenu: actu.contenu || '',
    dateActualite: actu.dateActualite || '',
    sport:   actu.sport   ? { id: actu.sport.id   } : null,
    epreuve: actu.epreuve ? { id: actu.epreuve.id } : null
  })
  isEditing.value = true; formError.value = ''; showModal.value = true
}
function closeModal() { showModal.value = false }

async function saveActualite() {
  if (!form.titre.trim()) { formError.value = 'Le titre est requis.'; return }
  saving.value = true; formError.value = ''
  try {
    const payload = {
      titre: form.titre, contenu: form.contenu,
      dateActualite: form.dateActualite || null,
      sport: form.sport, epreuve: form.epreuve
    }
    if (isEditing.value) {
      await actualiteService.update(form.id, payload)
      store.notify('Actualité mise à jour')
    } else {
      await actualiteService.create(payload)
      store.notify('Actualité publiée')
    }
    await fetchAll(); store.fetchStats(); closeModal()
  } catch (e) { formError.value = e.message || 'Erreur serveur.' }
  finally { saving.value = false }
}

onMounted(fetchAll)
</script>

<style scoped>
.page-wrap { padding-bottom: 3rem; }
.page-header {
  display: flex; justify-content: space-between; align-items: flex-end;
  flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;
}
.loading-state { display: flex; justify-content: center; padding: 4rem; }

.news-feed {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 1.25rem;
}
.news-card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  animation: fadeInUp 0.4s ease both;
}
.news-meta {
  display: flex; align-items: center; gap: 0.75rem;
  flex-wrap: wrap;
}
.news-date {
  display: inline-flex; align-items: center; gap: 0.35rem;
  font-family: var(--font-mono); font-size: 0.72rem;
  color: var(--ivory-dim); letter-spacing: 0.04em;
}
.news-tags { display: flex; gap: 0.4rem; flex-wrap: wrap; margin-left: auto; }
.news-title {
  font-family: var(--font-display);
  font-size: 1.35rem;
  font-weight: 400;
  color: var(--ivory);
  line-height: 1.3;
}
.news-content {
  font-size: 0.87rem;
  color: var(--ivory-dim);
  line-height: 1.7;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.news-footer {
  display: flex; justify-content: flex-end;
  padding-top: 0.75rem;
  border-top: 1px solid rgba(255,255,255,0.04);
}
.form-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0 1rem; }
@media (max-width: 560px) { .form-grid-3 { grid-template-columns: 1fr; } }
</style>
