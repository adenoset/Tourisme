import React, { useEffect } from 'react';
import { generateLocalWalks } from '../utils/itineraryGenerator';

export default function POIDetails({ poi, currentIndex, totalCount, onClose, onNavigate }) {
  if (!poi) return null;

  // Extraire les noms courts des catégories depuis les URLs
  const displayTypes = poi.type
    .map(t => t.split('#').pop().split('/').pop())
    .filter(t => t && t.length < 50); // Filtrer les URIs non valides

  const localWalks = generateLocalWalks(poi);

  // Support clavier
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft' && currentIndex > 0) onNavigate(-1);
      else if (e.key === 'ArrowRight' && currentIndex < totalCount - 1) onNavigate(1);
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, totalCount, onNavigate, onClose]);

  return (
    <div className="poi-details-panel">
      <button className="close-btn" onClick={onClose} title="Fermer (Échap)">×</button>

      <h2>{poi.label}</h2>

      <p className="poi-meta">
        <strong>📍</strong> {poi.address && `${poi.address}, `}{poi.postalcode} {poi.city}
      </p>

      {displayTypes.length > 0 && (
        <div className="poi-tags">
          {displayTypes.map((t, idx) => (
            <span key={idx} className="poi-tag">{t}</span>
          ))}
        </div>
      )}

      {poi.description && (
        <div className="poi-description">
          <h3>Description</h3>
          <p>{poi.description}</p>
        </div>
      )}

      {poi.periods && (
        <div className="poi-description">
          <h3>📅 Périodes d'ouverture</h3>
          <p>{poi.periods.replace(/<->/g, ' → ').replace(/\|/g, ' • ')}</p>
        </div>
      )}

      {poi.classements && (
        <div className="poi-description">
          <h3>⭐ Classements</h3>
          <p>{poi.classements}</p>
        </div>
      )}

      {poi.contacts && poi.contacts.length > 0 && (
        <div className="poi-contacts">
          <h3>Contacts & Liens</h3>
          <ul>
            {poi.contacts.map((contact, idx) => {
              if (contact.startsWith('http')) {
                return <li key={idx}><a href={contact} target="_blank" rel="noopener noreferrer">🔗 {new URL(contact).hostname}</a></li>;
              }
              if (contact.includes('@')) {
                return <li key={idx}><a href={`mailto:${contact}`}>📧 {contact}</a></li>;
              }
              return <li key={idx}>📞 {contact}</li>;
            })}
          </ul>
        </div>
      )}

      {poi.source && (
        <p className="poi-meta" style={{ fontSize: '0.75rem', opacity: 0.7 }}>
          Source : {poi.source} • Mis à jour : {poi.updatedAt}
        </p>
      )}

      <div className="poi-actions">
        {localWalks.length > 0 ? (
          <div className="poi-walks">
            <h3>🚶‍♂️ Promenades et Itinéraires (Départ d'ici)</h3>
            <div className="walks-list" style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
              {localWalks.map(walk => (
                <div key={walk.id} className="walk-card" style={{ background: 'rgba(255,255,255,0.05)', padding: '15px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <h4 style={{ margin: '0 0 5px 0', color: '#64b5f6' }}>{walk.title}</h4>
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.9em', opacity: 0.9 }}>{walk.description}</p>
                  <div style={{ display: 'flex', gap: '15px', fontSize: '0.85em', marginBottom: '12px', opacity: 0.8 }}>
                    <span>📏 {walk.distance}</span>
                    <span>⏱️ {walk.duration}</span>
                    <span>🛤️ {walk.difficulty}</span>
                  </div>
                  <a href={walk.mapsLink} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ display: 'inline-block', padding: '8px 12px', background: '#2b6cee', color: 'white', textDecoration: 'none', borderRadius: '5px', fontSize: '0.9em', fontWeight: 'bold' }}>
                    🗺️ Lancer l'itinéraire pas-à-pas
                  </a>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${poi.lat},${poi.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            🗺️ Voir sur Google Maps
          </a>
        )}
      </div>

      {/* Navigation entre les POIs */}
      <div className="poi-navigation">
        <button
          className="poi-nav-btn"
          onClick={() => onNavigate(-1)}
          disabled={currentIndex <= 0}
          title="Précédent (←)"
        >
          ◀ Précédent
        </button>
        <span className="poi-nav-counter">
          {currentIndex + 1} / {totalCount}
        </span>
        <button
          className="poi-nav-btn"
          onClick={() => onNavigate(1)}
          disabled={currentIndex >= totalCount - 1}
          title="Suivant (→)"
        >
          Suivant ▶
        </button>
      </div>
    </div>
  );
}
