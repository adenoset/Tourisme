import React, { useEffect, useRef, useState, useCallback } from 'react';
import { MarkerClusterer } from '@googlemaps/markerclusterer';

const DEFAULT_CENTER = { lat: 45.0, lng: 0.0 };
const DEFAULT_ZOOM = 7;

export default function Map({ points = [], onMarkerClick, showHeatmap = false, centerOn = null }) {
  const mapRef = useRef(null);
  const [mapInstance, setMapInstance] = useState(null);
  const [clusterer, setClusterer] = useState(null);
  const [heatmapLayer, setHeatmapLayer] = useState(null);
  const markersRef = useRef([]);

  // Initialisation de Google Maps
  useEffect(() => {
    let cancelled = false;

    const waitForGoogle = () => {
      return new Promise((resolve) => {
        if (window.google && window.google.maps) {
          resolve();
          return;
        }
        const interval = setInterval(() => {
          if (window.google && window.google.maps) {
            clearInterval(interval);
            resolve();
          }
        }, 200);
      });
    };

    const initMap = async () => {
      console.log("[Map] Attente de window.google...");
      await waitForGoogle();

      if (cancelled) return;
      console.log("[Map] window.google disponible !");

      if (google.maps.importLibrary) {
        await google.maps.importLibrary("visualization");
      }

      if (cancelled) return;

      const map = new google.maps.Map(mapRef.current, {
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
        styles: [
          { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
          { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
          { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
          { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#4b6878" }] },
          { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
          { featureType: "poi", elementType: "geometry", stylers: [{ color: "#283d6a" }] },
          { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#6f9ba5" }] },
          { featureType: "road", elementType: "geometry", stylers: [{ color: "#304a7d" }] },
          { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#98a5be" }] },
          { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] },
          { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1626" }] },
          { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#4e6d70" }] },
        ],
      });

      console.log("[Map] Carte Google Maps créée !");
      setMapInstance(map);

      const markerClusterer = new MarkerClusterer({ map });
      setClusterer(markerClusterer);

      const heatmap = new google.maps.visualization.HeatmapLayer({
        data: [],
        map: null,
        radius: 30,
        opacity: 0.7
      });
      setHeatmapLayer(heatmap);
      console.log("[Map] Clusterer et HeatmapLayer initialisés.");
    };

    if (!mapInstance) {
      initMap();
    }

    return () => { cancelled = true; };
  }, []);

  // Met à jour les marqueurs lorsque les points changent
  useEffect(() => {
    if (!mapInstance || !clusterer || !window.google) return;

    markersRef.current.forEach(m => m.setMap(null));
    markersRef.current = [];
    clusterer.clearMarkers();

    console.log(`[Map] Création de ${points.length} marqueurs...`);

    const markers = points.map(poi => {
      const marker = new google.maps.Marker({
        position: { lat: poi.lat, lng: poi.lng },
        title: poi.label,
      });

      marker.addListener('click', () => {
        if (onMarkerClick) {
          onMarkerClick(poi);
        }
      });

      return marker;
    });

    markersRef.current = markers;
    clusterer.addMarkers(markers);
    console.log(`[Map] ${markers.length} marqueurs ajoutés au clusterer.`);

    // Mettre à jour les données de la heatmap
    if (heatmapLayer) {
      const heatmapData = points.map(poi => new google.maps.LatLng(poi.lat, poi.lng));
      heatmapLayer.setData(heatmapData);
    }

  }, [points, mapInstance, clusterer, heatmapLayer]);

  // Basculer l'affichage (Cluster vs Heatmap)
  useEffect(() => {
    if (!mapInstance || !heatmapLayer || !clusterer) return;

    if (showHeatmap) {
      clusterer.clearMarkers();
      heatmapLayer.setMap(mapInstance);
    } else {
      heatmapLayer.setMap(null);
    }
  }, [showHeatmap, mapInstance, heatmapLayer, clusterer]);

  const resetView = useCallback(() => {
    if (mapInstance) {
      mapInstance.setCenter(DEFAULT_CENTER);
      mapInstance.setZoom(DEFAULT_ZOOM);
    }
  }, [mapInstance]);

  // Recentrer la carte lorsque centerOn change (navigation POI)
  useEffect(() => {
    if (!mapInstance) return;
    
    // Sécurité : Vérifier que centerOn est un objet valide avec lat/lng numériques
    const isValidCoord = centerOn && 
                        typeof centerOn.lat === 'number' && 
                        typeof centerOn.lng === 'number';

    if (!isValidCoord) {
      resetView();
      return;
    }
    
    mapInstance.panTo(centerOn);
    if (mapInstance.getZoom() < 12) {
      mapInstance.setZoom(13);
    }
  }, [centerOn, mapInstance, resetView]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
      {mapInstance && (
        <button
          className="btn-recenter"
          onClick={resetView}
          title="Revenir à la vue d'ensemble"
        >
          🗺️ Recentrer
        </button>
      )}
    </div>
  );
}
