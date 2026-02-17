# 🏅 Paris 2024 — Frontend Vue.js

Interface d'administration des Jeux Olympiques de Paris 2024, développée avec **Vue 3 + Vite**.

---

## Stack technique

| Technologie | Rôle |
|-------------|------|
| Vue 3 (Composition API) | Framework frontend |
| Vue Router 4 | Navigation SPA |
| Pinia | State management |
| Axios | Appels HTTP API |
| Vite | Bundler / Dev server |
| Google Fonts (Cormorant Garamond + DM Mono) | Typographie |

---

## Structure du projet

```
paris2024-vue/
├── index.html
├── vite.config.js
├── package.json
├── .env.example                  ← Copier en .env.local
│
└── src/
    ├── main.js                   ← Point d'entrée
    ├── App.vue                   ← Layout (sidebar + topbar + router-view)
    │
    ├── assets/
    │   └── main.css              ← Design system global (variables CSS, utilitaires)
    │
    ├── router/
    │   └── index.js              ← Routes de l'application
    │
    ├── store/
    │   └── app.js                ← Store Pinia (stats dashboard, notifications)
    │
    ├── services/
    │   └── api.js                ← Services Axios (athleteService, sportService…)
    │
    ├── components/
    │   └── DataTable.vue         ← Composant table réutilisable (search, tri, pagination)
    │
    └── views/
        ├── DashboardView.vue     ← Tableau de bord avec stats et raccourcis
        ├── AthletesView.vue      ← CRUD complet athlètes
        ├── SportsView.vue        ← CRUD complet sports (vue cartes)
        ├── EpreuvesView.vue      ← CRUD complet épreuves
        ├── ActualitesView.vue    ← Création et modification actualités
        └── PaysView.vue          ← Liste des pays (lecture seule)
```

---

## Installation & démarrage

```bash
# 1. Installer les dépendances
npm install

# 2. Configurer l'API
cp .env.example .env.local
# Modifier VITE_API_URL si nécessaire

# 3. Lancer le serveur de développement
npm run dev
# → http://localhost:5173

# 4. Build production
npm run build
```

---

## Configuration CORS (Spring Boot)

Pour que le frontend puisse communiquer avec l'API, ajoutez cette configuration dans votre Spring Boot :

```java
// src/main/java/bts/sio/api/config/WebConfig.java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
            .allowedOrigins("http://localhost:5173")
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS");
    }
}
```

---

## Fonctionnalités

### Tableau de bord
- Compteurs en temps réel (athlètes, sports, épreuves, pays, actualités)
- Raccourcis vers chaque section
- Référence rapide des endpoints API

### Athlètes
- Liste avec avatar, pays, sport, date de naissance, nombre d'épreuves
- Création / modification via modal avec sélecteurs pays et sport
- Suppression avec confirmation
- Recherche en temps réel, tri par colonnes, pagination

### Sports
- Vue en grille de cartes avec emoji thématique
- Création / modification / suppression

### Épreuves
- Table avec dates début/fin et calcul de durée automatique
- CRUD complet

### Actualités
- Fil d'actualités en grille de cards
- Liaison optionnelle à un sport et/ou une épreuve
- Création / modification

### Pays
- Grille avec détection automatique du drapeau emoji
- Recherche instantanée

---

## Design system

Le projet utilise un design system custom "Olympic Night" :
- **Palette** : Noir profond `#0a0a0f`, Or antique `#c9a84c`, Ivoire `#f5f0e8`
- **Typographie** : Cormorant Garamond (display) + DM Mono (code) + DM Sans (body)
- **Composants** : Boutons, cards, badges, alerts, modals, table, skeleton, toast

---

2025 — Bocquet Mathéo
