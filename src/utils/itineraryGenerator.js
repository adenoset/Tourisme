export function generateLocalWalks(poi) {
    if (!poi || !poi.lat || !poi.lng) return [];

    const cityName = poi.city || 'cette zone';

    // Générer des décalages pour créer de vrais itinéraires sur Google Maps
    // 0.005 degrés ~ 500m
    const lat = parseFloat(poi.lat);
    const lng = parseFloat(poi.lng);

    const offsetSmall = 0.006;
    const offsetMedium = 0.015;

    return [
        {
            id: 1,
            title: `Boucle Découverte de ${cityName}`,
            description: `Une promenade idéale pour explorer les environs immédiats de ${poi.label || 'ce lieu'}.`,
            distance: '2.5 km',
            duration: '45 min',
            difficulty: 'Facile',
            // Itinéraire piéton avec points de passage pour forcer une boucle
            mapsLink: `https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${lat},${lng}&waypoints=${lat + offsetSmall},${lng}|${lat},${lng + offsetSmall}&travelmode=walking`
        },
        {
            id: 2,
            title: `Grande Randonnée Nature & Urbaine`,
            description: `Un parcours plus long pour s'évader un peu plus loin. Parfait pour les marcheurs réguliers.`,
            distance: '6.8 km',
            duration: '1h 30',
            difficulty: 'Moyen',
            // Itinéraire piéton vers un point plus lointain
            mapsLink: `https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${lat - offsetMedium},${lng + offsetMedium}&travelmode=walking`
        }
    ];
}
