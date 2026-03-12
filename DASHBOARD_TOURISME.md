# Dashboard Tourisme — Antigravity x Google Maps x DATAtourisme

## Présentation du projet

Application de visualisation cartographique des points d'intérêt touristiques français,
connectée à Google Maps API et alimentée par les données open data DATAtourisme.

**Sources de données :**
| Fichier CSV | Taille | Contenu |
|---|---|---|
| `datatourisme-place.csv` | 270,6 Mo | Tous les lieux + sites naturels — France entière |
| `datatourisme-reg-naq.csv` | 60,0 Mo | FMA + lieux + activités + itinéraires — Nouvelle-Aquitaine |
| `datatourisme-tour.csv` | 17,8 Mo | Tous les itinéraires touristiques — France entière |

> Source : [data.gouv.fr — DATAtourisme](https://www.data.gouv.fr/fr/datasets/datatourisme-la-base-nationale-des-donnees-publiques-dinformation-touristique-en-open-data/)
> Licence : Licence Ouverte 2.0 — Mise à jour quotidienne

---

## Architecture du Dashboard

### 1. Barre de navigation principale (onglets)

| Bouton | Icône | Action |
|---|---|---|
| **Carte** | 🗺️ | Affiche la vue Google Maps avec les POI |
| **Liste** | 📋 | Vue tableau des résultats filtrés |
| **Itinéraires** | 🥾 | Mode dédié aux circuits et randonnées |
| **Statistiques** | 📊 | Compteurs et répartition par type de POI |

---

### 2. Filtres par TYPE de lieu (toggle buttons)

> Source : colonne `type` des fichiers CSV (ontologie DATAtourisme)

| Bouton | Icône | Source CSV | Filtre ontologie |
|---|---|---|---|
| **Sites naturels** | 🌳 | `datatourisme-place.csv` | `/NaturalHeritage` |
| **Patrimoine culturel** | 🏛️ | `datatourisme-place.csv` | `/CulturalSite` |
| **Activités & Loisirs** | 🚴 | `datatourisme-place.csv` | `/SportsAndLeisurePlaces` |
| **Hébergements** | 🛏️ | `datatourisme-place.csv` | `/Accommodation` |
| **Restaurants** | 🍽️ | `datatourisme-place.csv` | `/FoodEstablishment` |
| **Événements** | 📅 | `datatourisme-reg-naq.csv` | `/EntertainmentAndEvent` |
| **Itinéraires** | 🗺️ | `datatourisme-tour.csv` | `/Tour` |

---

### 3. Filtres géographiques

| Bouton | Action |
|---|---|
| **Toute la France** | Charge `datatourisme-place.csv` |
| **Nouvelle-Aquitaine** | Charge `datatourisme-reg-naq.csv` |
| **Rayon autour de moi** | Géolocalisation + slider de rayon (5 / 10 / 25 / 50 km) |
| **Dessiner une zone** | Polygone libre sur la carte Google Maps |

---

### 4. Filtres rapides (chips / pills)

Boutons activables/désactivables en un clic :

- [ ] **Ouvert maintenant**
- [ ] **Gratuit**
- [ ] **Accessible PMR**
- [ ] **Noté / Classé**
- [ ] **Avec photo**
- [ ] **Mis à jour récemment**

---

### 5. Boutons d'affichage de la carte (Google Maps)

| Bouton | Icône | Action |
|---|---|---|
| **Marqueurs** | 📍 | Affiche les pins Google Maps classiques |
| **Clusters** | 🔵 | Regroupe les marqueurs proches (MarkerClusterer) |
| **Heatmap** | 🌡️ | Carte de densité touristique (Google Maps Heatmap Layer) |
| **Tracé itinéraire** | ➿ | Affiche le tracé GPS des randonnées |
| **Satellite / Plan** | 🛰️ | Bascule entre les vues Google Maps |

---

### 6. Actions principales (boutons CTA)

| Bouton | Action |
|---|---|
| **Rechercher** | Lance la recherche texte libre + filtres actifs |
| **Réinitialiser les filtres** | Remet tous les filtres à zéro |
| **Exporter** | Export CSV / JSON des résultats filtrés |
| **Partager la vue** | Génère un lien avec l'état actuel de la carte |
| **Importer CSV** | Charge un nouveau fichier DATAtourisme |
| **Actualiser les données** | Re-télécharge le CSV depuis data.gouv.fr |

---

### 7. Panneau de détail POI (au clic sur un marqueur)

| Bouton | Action |
|---|---|
| **Voir sur Google Maps** | Ouvre le lieu dans Google Maps (nouvelle fenêtre) |
| **Itinéraire depuis ici** | Lance la navigation Google Maps depuis la position actuelle |
| **Ajouter à un circuit** | Ajoute le POI à un itinéraire personnalisé en cours |
| **Fiche complète** | Ouvre le détail complet via l'URL du POI DATAtourisme |

---

## Structure des données CSV

### Colonnes communes à tous les fichiers

| Colonne | Description |
|---|---|
| `label` | Nom / titre du POI |
| `type` | Catégories DATAtourisme séparées par `\|` |
| `latitude` | Coordonnée GPS WGS84 |
| `longitude` | Coordonnée GPS WGS84 |
| `postalcode` | Code postal |
| `city` | Commune |
| `lastupdate` | Date de dernière mise à jour |
| `contacts` | URLs de contact séparées par `\|` |
| `description` | Texte libre (peut contenir les tarifs) |
| `id` | URI unique du POI |

> Encodage : **UTF-8** | Séparateur : **virgule** | Valeurs encadrées par `"`

---

## Intégration Google Maps API

### APIs à activer dans Google Cloud Console

- **Maps JavaScript API** — affichage de la carte
- **Geocoding API** — recherche par adresse
- **Places API** — autocomplétion de recherche
- **Directions API** — calcul d'itinéraires
- **Maps Embed API** — intégration iframe (optionnel)

### Exemple de chargement d'un marqueur depuis le CSV

```javascript
// Lecture du CSV DATAtourisme
const poi = {
  label: row.label,
  lat: parseFloat(row.latitude),
  lng: parseFloat(row.longitude),
  type: row.type.split('|'),
  city: row.city
};

// Ajout d'un marqueur Google Maps
const marker = new google.maps.Marker({
  position: { lat: poi.lat, lng: poi.lng },
  map: map,
  title: poi.label
});
