import React, { useState, useEffect, useMemo, useCallback } from 'react';
import './index.css';
import Sidebar from './components/Sidebar';
import Map from './components/Map';
import POIDetails from './components/POIDetails';
import { loadDATAtourismeCSV } from './utils/csvParser';

function App() {
  const [pois, setPois] = useState([]);
  const [selectedPoiIndex, setSelectedPoiIndex] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [centerOn, setCenterOn] = useState(null);
  const [focusedCity, setFocusedCity] = useState(null);

  // État des filtres
  const [filters, setFilters] = useState({
    region: 'naq', // 'naq' ou 'france'
    types: [],     // IDs d'ontologie sélectionnés
    showHeatmap: false
  });

  // Chargement des données CSV en fonction de la région sélectionnée
  useEffect(() => {
    let isMounted = true;
    const fetchCSV = async () => {
      setIsLoading(true);
      setPois([]);
      setSelectedPoiIndex(null);
      setFocusedCity(null);

      let fileName = 'datatourisme-place.csv';
      if (filters.region === 'naq') fileName = 'datatourisme-reg-naq.csv';
      if (filters.region === 'brive') fileName = 'datatourisme-tour.csv';
      
      const fileUrl = `/Randos/${fileName}`;

      try {
        console.log(`Début du chargement de ${fileName}...`);
        let data = await loadDATAtourismeCSV(fileUrl, () => { });

        // Filtrage spécifique pour Brive si c'est la région sélectionnée
        if (filters.region === 'brive') {
          data = data.filter(poi => 
            (poi.postalcode === '19100') || 
            (poi.label && poi.label.toLowerCase().includes('brive')) ||
            (poi.city && poi.city.toLowerCase().includes('brive'))
          );
        }

        if (isMounted) {
          setPois(data);
          console.log(`Chargement CSV terminé. ${data.length} POIs trouvés.`);
        }
      } catch (err) {
        console.error("Erreur de chargement du fichier CSV :", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchCSV();

    return () => {
      isMounted = false;
    };
  }, [filters.region]);

  // Filtrage des POIs à afficher sur la carte
  const filteredPois = useMemo(() => {
    if (filters.types.length === 0) {
      return [];
    }

    let result = pois;

    // Appliquer le focus par ville si actif
    if (focusedCity) {
      const normalizedFocus = focusedCity.toLowerCase().trim();
      result = result.filter(poi => {
        if (!poi.city) return false;
        const normalizedCity = poi.city.toLowerCase().trim();
        return normalizedCity.includes(normalizedFocus) || normalizedFocus.includes(normalizedCity);
      });
    }

    const filtered = result.filter(poi => {
      return (poi.type || []).some(t => {
        const typeName = t.split('#').pop().split('/').pop();
        return filters.types.includes(typeName);
      });
    });

    console.log(`Filtrage : ${filtered.length} POIs trouvés (Focus: ${focusedCity || 'Aucun'}, Filtres: ${filters.types.join(',')})`);
    return filtered;
  }, [pois, filters.types, focusedCity]);

  // Réinitialiser l'index sélectionné quand les filtres changent
  useEffect(() => {
    setSelectedPoiIndex(null);
  }, [filters.types]);

  // POI sélectionné dérivé de l'index
  const selectedPoi = selectedPoiIndex !== null ? filteredPois[selectedPoiIndex] : null;

  // Handler quand un marqueur est cliqué sur la carte
  const handleMarkerClick = useCallback((poi) => {
    const index = filteredPois.findIndex(p => p.id === poi.id);
    if (index !== -1) {
      setSelectedPoiIndex(index);
      setCenterOn({ lat: poi.lat, lng: poi.lng });
    }
  }, [filteredPois]);

  // Navigation entre POIs (depuis le panneau de détails)
  const handleNavigate = useCallback((direction) => {
    const newIndex = selectedPoiIndex + direction;
    if (newIndex >= 0 && newIndex < filteredPois.length) {
      setSelectedPoiIndex(newIndex);
      const newPoi = filteredPois[newIndex];
      setCenterOn({ lat: newPoi.lat, lng: newPoi.lng });
    }
  }, [selectedPoiIndex, filteredPois]);

  const handleCloseDetails = useCallback(() => {
    setSelectedPoiIndex(null);
  }, []);

  // Handler pour la recherche de ville via Nominatim (OSM)
  const handleSearch = async (query) => {
    if (!query) return;
    try {
      console.log(`Recherche de la ville : ${query}...`);
      // Demander addressdetails pour récupérer le nom propre de la ville
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1&addressdetails=1`);
      const data = await response.json();

      if (data && data.length > 0) {
        const { lat, lon, display_name, address } = data[0];
        const cityName = address.city || address.town || address.village || address.municipality || query;
        
        console.log(`Ville trouvée : ${cityName} (${lat}, ${lon})`);
        
        const newCoords = { lat: parseFloat(lat), lng: parseFloat(lon) };
        setCenterOn(newCoords);
        setFocusedCity(cityName);
        
        // Si aucune catégorie n'est cochée, on en coche au moins une (Patrimoine par défaut)
        if (filters.types.length === 0) {
          setFilters(prev => ({ ...prev, types: ['CulturalSite'] }));
        }

        // Si la recherche contient "Brive", on active automatiquement le chargement des randos
        if (query.toLowerCase().includes('brive')) {
          setFilters(prev => ({ ...prev, region: 'brive' }));
        }
      } else {
        alert("Ville non trouvée. Réessayez avec un nom plus précis.");
      }
    } catch (err) {
      console.error("Erreur lors de la recherche de ville :", err);
      alert("Erreur lors de la recherche. Vérifiez votre connexion.");
    }
  };

  const handleClearFocus = () => setFocusedCity(null);

  return (
    <div className="layout">
      <header className="header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div>
            <h1>🌍 Dashboard Tourisme</h1>
            <p>
              {focusedCity ? `📍 Focus : ${focusedCity}` : 'Antigravity × Google Maps × DATAtourisme'} 
              — {filteredPois.length} résultats
            </p>
          </div>
          {focusedCity && (
            <button 
              onClick={handleClearFocus}
              className="btn-clear-focus"
              style={{ 
                padding: '6px 14px', 
                borderRadius: '20px', 
                background: 'rgba(255,255,255,0.15)', 
                border: '1px solid rgba(255,255,255,0.3)', 
                color: 'white',
                cursor: 'pointer',
                fontSize: '0.75rem',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                backdropFilter: 'blur(5px)'
              }}
            >
              Annuler le focus ✕
            </button>
          )}
        </div>
      </header>

      <div className="main-content">
        <Sidebar
          filters={filters}
          pois={pois}
          focusedCity={focusedCity}
          onFilterChange={setFilters}
          onGeoChange={(region) => {
            setFilters(prev => ({ ...prev, region }));
            setFocusedCity(null);
            setCenterOn(null);
          }}
          onSearch={handleSearch}
          isLoading={isLoading}
        />

        <main className="map-container">
          {isLoading && pois.length === 0 ? (
            <div className="map-placeholder">
              <p>Chargement des données en cours…</p>
            </div>
          ) : (
            <>
              <Map
                points={filteredPois}
                onMarkerClick={handleMarkerClick}
                showHeatmap={filters.showHeatmap}
                centerOn={centerOn}
              />
              {selectedPoi && (
                <POIDetails
                  poi={selectedPoi}
                  currentIndex={selectedPoiIndex}
                  totalCount={filteredPois.length}
                  onClose={handleCloseDetails}
                  onNavigate={handleNavigate}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("Crash capturé par ErrorBoundary:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', color: 'white', background: '#0f111a', height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <h1 style={{ color: '#ef4444' }}>⚠️ Oups, une erreur est survenue</h1>
          <p style={{ margin: '20px 0', opacity: 0.8 }}>L'application a rencontré un problème technique.</p>
          <pre style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '8px', maxWidth: '80%', overflow: 'auto', textAlign: 'left', fontSize: '12px' }}>
            {this.state.error && this.state.error.toString()}
          </pre>
          <button onClick={() => window.location.reload()} style={{ marginTop: '20px', padding: '10px 20px', borderRadius: '8px', border: 'none', background: '#6366f1', color: 'white', cursor: 'pointer' }}>
            Recharger l'application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function SafeApp() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
