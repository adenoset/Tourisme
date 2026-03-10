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

      const fileName = filters.region === 'naq' ? 'datatourisme-reg-naq.csv' : 'datatourisme-place.csv';
      const fileUrl = `/Randos/${fileName}`;

      try {
        console.log(`Début du chargement de ${fileName}...`);
        const data = await loadDATAtourismeCSV(fileUrl, () => { });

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
      return pois;
    }

    return pois.filter(poi => {
      return poi.type.some(t => {
        const typeName = t.split('#').pop().split('/').pop();
        return filters.types.includes(typeName);
      });
    });
  }, [pois, filters.types]);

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

  // Fermer le panneau POI
  const handleCloseDetails = useCallback(() => {
    setSelectedPoiIndex(null);
  }, []);

  return (
    <div className="layout">
      <header className="header">
        <h1>🌍 Dashboard Tourisme</h1>
        <p>Antigravity × Google Maps × DATAtourisme — {filteredPois.length} résultats</p>
      </header>

      <div className="main-content">
        <Sidebar
          filters={filters}
          onFilterChange={setFilters}
          onGeoChange={(region) => setFilters(prev => ({ ...prev, region }))}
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

export default App;
