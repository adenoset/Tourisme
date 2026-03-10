import React from 'react';

const POI_TYPES = [
  { id: 'NaturalHeritage', label: 'Sites naturels', icon: '🌳' },
  { id: 'CulturalSite', label: 'Patrimoine culturel', icon: '🏛️' },
  { id: 'Accommodation', label: 'Hébergements', icon: '🛏️' },
  { id: 'FoodEstablishment', label: 'Restaurants', icon: '🍽️' },
  { id: 'EntertainmentAndEvent', label: 'Événements', icon: '📅' },
  { id: 'Tour', label: 'Itinéraires', icon: '🗺️' }
];

export default function Sidebar({ filters, onFilterChange, onGeoChange, isLoading }) {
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
      <h2>Filtres</h2>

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
          {isLoading && filters.region === 'france' ? 'Chargement (Lourd)...' : 'Toute la France'}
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
            {type.label} {type.icon}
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
          Mode Heatmap 🌡️
        </label>
      </div>
    </aside>
  );
}
