import Papa from 'papaparse';

/**
 * Charge et parse un fichier CSV Datatourisme.
 * Colonnes du fichier :
 *   Nom_du_POI, Categories_de_POI, Latitude, Longitude, Adresse_postale,
 *   Code_postal_et_commune, Periodes_regroupees, Covid19_mesures_specifiques,
 *   Createur_de_la_donnee, SIT_diffuseur, Date_de_mise_a_jour,
 *   Contacts_du_POI, Classements_du_POI, Description, URI_ID_du_POI
 * 
 * @param {string} csvUrl - L'URL du fichier CSV
 * @param {function} onChunk - Callback optionnel
 * @param {number} limit - Nombre max de POIs à charger (0 = illimité)
 * @returns {Promise<Array>} Promesse résolue avec les POIs valides
 */
export const loadDATAtourismeCSV = (csvUrl, onChunk = null, limit = 100000) => {
  return new Promise((resolve, reject) => {
    const results = [];
    let resolved = false;

    Papa.parse(csvUrl, {
      download: true,
      header: true,       // Le fichier a des en-têtes !
      skipEmptyLines: true,
      chunk: (resultsChunk, parser) => {
        if (resolved) return;

        const validPois = resultsChunk.data
          .filter(row => {
            const lat = parseFloat(row.Latitude);
            const lng = parseFloat(row.Longitude);
            return !isNaN(lat) && !isNaN(lng);
          })
          .map(row => {
            let city = '';
            let postalcode = '';
            const rawZipCity = row.Code_postal_et_commune || '';
            
            if (rawZipCity.includes('#')) {
              const parts = rawZipCity.split('#');
              postalcode = parts[0] || '';
              city = parts[1] || '';
            } else {
              // Tentative d'extraction intelligente si format "33000 Bordeaux"
              const match = rawZipCity.match(/^(\d{5})\s+(.*)$/);
              if (match) {
                postalcode = match[1];
                city = match[2];
              } else {
                city = rawZipCity;
              }
            }

            return {
              id: row.URI_ID_du_POI || Math.random().toString(),
              label: row.Nom_du_POI || 'Sans nom',
              lat: parseFloat(row.Latitude),
              lng: parseFloat(row.Longitude),
              type: row.Categories_de_POI ? row.Categories_de_POI.split('|') : [],
              address: row.Adresse_postale || '',
              city: city.trim(),
              postalcode: postalcode.trim(),
              periods: row.Periodes_regroupees || '',
              creator: row.Createur_de_la_donnee || '',
              source: row.SIT_diffuseur || '',
              updatedAt: row.Date_de_mise_a_jour || '',
              contacts: row.Contacts_du_POI ? row.Contacts_du_POI.split('|').filter(Boolean) : [],
              classements: row.Classements_du_POI || '',
              description: row.Description || '',
            };
          });

        results.push(...validPois);

        if (onChunk) {
          onChunk(validPois);
        }

        // Stopper le parsing une fois la limite atteinte
        if (limit > 0 && results.length >= limit) {
          console.log(`Parsing limité à ${limit} résultats.`);
          resolved = true;
          parser.abort();
          resolve(results.slice(0, limit));
        }
      },
      complete: () => {
        if (!resolved) {
          resolve(results);
        }
      },
      error: (error) => {
        console.error('Erreur lors du parsing CSV:', error);
        reject(error);
      }
    });
  });
};
