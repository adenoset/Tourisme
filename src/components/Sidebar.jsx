import React, { useState } from 'react';

const POI_TYPES = [
  { id: 'NaturalHeritage', label: 'Sites naturels', icon: '🌳' },
  { id: 'CulturalSite', label: 'Patrimoine culturel', icon: '🏛️' },
  { id: 'Accommodation', label: 'Hébergements', icon: '🛏️' },
  { id: 'FoodEstablishment', label: 'Restaurants', icon: '🍽️' },
  { id: 'EntertainmentAndEvent', label: 'Événements', icon: '📅' },
  { id: 'Tour', label: 'Itinéraires', icon: '🗺️' }
];

export default function Sidebar({ filters, pois, focusedCity, onFilterChange, onGeoChange, onSearch, isLoading }) {
  const [activeTab, setActiveTab] = useState('filters');

  const getCountForType = (typeId) => {
    let list = pois;
    if (focusedCity) {
      const normalizedFocus = focusedCity.toLowerCase().trim();
      list = list.filter(p => {
        if (!p.city) return false;
        const normalizedCity = p.city.toLowerCase().trim();
        return normalizedCity.includes(normalizedFocus) || normalizedFocus.includes(normalizedCity);
      });
    }
    if (typeId === 'all') return list.length;
    
    return list.filter(p => 
      (p.type || []).some(t => {
        const typeName = t.split('#').pop().split('/').pop();
        return typeName === typeId;
      })
    ).length;
  };

  const handleTypeToggle = (typeId) => {
    const isSelected = filters.types.includes(typeId);
    let newTypes;
    if (isSelected) {
      newTypes = filters.types.filter(id => id !== typeId);
    } else {
      newTypes = [...filters.types, typeId];
    }
    onFilterChange({ ...filters, types: newTypes });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-tabs">
        <button 
          className={`sidebar-tab ${activeTab === 'filters' ? 'active' : ''}`}
          onClick={() => setActiveTab('filters')}
        >
          <span>📑</span> Filtres
        </button>
        <button 
          className={`sidebar-tab ${activeTab === 'search' ? 'active' : ''}`}
          onClick={() => setActiveTab('search')}
        >
          <span>🔍</span> Recherche
        </button>
      </div>

      <div className="sidebar-content">
        {activeTab === 'filters' ? (
          <div className="sidebar-slide">
            <h2>Configuration</h2>
            
            <div className="filter-section">
              <h3>Zones Géographiques</h3>
              <button
                className={filters.region === 'naq' ? 'active' : ''}
                onClick={() => onGeoChange('naq')}
                disabled={isLoading}
              >
                Nouvelle-Aquitaine
              </button>
              <button
                className={filters.region === 'france' ? 'active' : ''}
                onClick={() => onGeoChange('france')}
                disabled={isLoading}
              >
                {isLoading && filters.region === 'france' ? 'Chargement...' : 'Toute la France'}
              </button>
            </div>

            <div className="filter-section">
              <h3>Type de Lieu</h3>
              {POI_TYPES.map(type => (
                <label key={type.id}>
                  <input
                    type="checkbox"
                    checked={filters.types.includes(type.id)}
                    onChange={() => handleTypeToggle(type.id)}
                  />
                  <span>{type.label} {type.icon}</span>
                  <span style={{ 
                    marginLeft: 'auto', 
                    fontSize: '0.75rem', 
                    opacity: 0.6,
                    background: 'rgba(255,255,255,0.05)',
                    padding: '2px 6px',
                    borderRadius: '4px'
                  }}>
                    {getCountForType(type.id)}
                  </span>
                </label>
              ))}
            </div>

            <div className="filter-section">
              <h3>Affichage Carte</h3>
              <label>
                <input
                  type="checkbox"
                  checked={filters.showHeatmap}
                  onChange={(e) => onFilterChange({ ...filters, showHeatmap: e.target.checked })}
                />
              </label>
            </div>
            {pois.length > 0 && filters.types.length === 0 && (
              <p style={{ fontSize: '0.8rem', opacity: 0.5, fontStyle: 'italic', marginTop: '1.2rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.8rem' }}>
                💡 Sélectionnez au moins une catégorie pour voir les sites sur la carte.
              </p>
            )}
            {pois.length > 0 && focusedCity && getCountForType('all') === 0 && (
              <p style={{ fontSize: '0.8rem', color: '#ff6b6b', marginTop: '1rem' }}>
                ⚠️ Aucun site trouvé pour "{focusedCity}" dans cette région.
              </p>
            )}
          </div>
        ) : (
          <div className="sidebar-slide">
            <h2>Recherche</h2>
            <div className="search-container">
              <div className="search-input-wrapper">
                <span className="search-input-icon">📍</span>
                <input
                  type="text"
                  className="search-input"
                  placeholder="Nom de la ville..."
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      onSearch(e.target.value);
                    }
                  }}
                />
              </div>
              <div className="search-hint">
                <span>💡</span> Appuyez sur Entrée pour localiser sur la carte
              </div>
            </div>
            
            <div className="filter-section" style={{ marginTop: '1rem' }}>
              <h3>Historique / Suggestions</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                Recherchez une ville pour la voir apparaître instantanément.
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
