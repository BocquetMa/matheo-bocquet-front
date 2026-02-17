import axios from 'axios'

// ──────────────────────────────────────────────────
// Configuration de base Axios
// Modifier BASE_URL selon votre environnement
// ──────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000
})

// Intercepteur de réponse pour la gestion d'erreurs centralisée
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const msg = error.response?.data?.message || error.message || 'Erreur réseau'
    console.error('[API Error]', error.response?.status, msg)
    return Promise.reject({ status: error.response?.status, message: msg })
  }
)

// ── Athletes ──────────────────────────────────────
export const athleteService = {
  getAll: ()           => api.get('/athletes'),
  getById: (id)        => api.get(`/athlete/${id}`),
  create: (data)       => api.post('/athlete', data),
  update: (id, data)   => api.put(`/athlete/${id}`, data),
  delete: (id)         => api.delete(`/athlete/${id}`),
  getEpreuves: (id)    => api.get(`/${id}/epreuves`),
  addEpreuves: (id, ids) => api.post(`/${id}/epreuves`, ids)
}

// ── Sports ────────────────────────────────────────
export const sportService = {
  getAll: ()         => api.get('/sports'),
  getById: (id)      => api.get(`/sport/${id}`),
  create: (data)     => api.post('/sport', data),
  update: (id, data) => api.put(`/sport/${id}`, data),
  delete: (id)       => api.delete(`/sport/${id}`)
}

// ── Épreuves ──────────────────────────────────────
export const epreuveService = {
  getAll: ()         => api.get('/epreuves'),
  getById: (id)      => api.get(`/epreuve/${id}`),
  create: (data)     => api.post('/epreuve', data),
  update: (id, data) => api.put(`/epreuve/${id}`, data),
  delete: (id)       => api.delete(`/epreuve/${id}`)
}

// ── Pays ──────────────────────────────────────────
export const paysService = {
  getAll: () => api.get('/pays')
}

// ── Actualités ────────────────────────────────────
export const actualiteService = {
  getAll: ()         => api.get('/actualites'),
  getById: (id)      => api.get(`/actualite/${id}`),
  create: (data)     => api.post('/actualite', data),
  update: (id, data) => api.put(`/actualite/${id}`, data)
}

export default api
