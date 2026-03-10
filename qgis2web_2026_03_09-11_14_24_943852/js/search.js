// Module Recherche
const SearchModule = (function() {
    'use strict';

    let searchIndex = [];
    let searchTimeout = null;

    // Initialisation
    function init() {
        buildSearchIndex();
        initSearchInput();
        initFilters();
    }

    // Construire l'index de recherche
    function buildSearchIndex() {
        searchIndex = [];

        // Indexer les parcelles
        if (typeof json_Parcelle !== 'undefined') {
            json_Parcelle.features.forEach(feature => {
                searchIndex.push({
                    type: 'parcelle',
                    id: feature.properties.ID,
                    text: [
                        feature.properties.ID,
                        feature.properties.Proprio,
                        feature.properties.Num_P
                    ].filter(Boolean).join(' ').toLowerCase(),
                    data: feature
                });
            });
        }

        // Indexer les restaurants
        if (typeof json_Restaurant !== 'undefined') {
            json_Restaurant.features.forEach(feature => {
                searchIndex.push({
                    type: 'restaurant',
                    id: feature.properties.osm_id,
                    text: [
                        feature.properties.name,
                        'restaurant'
                    ].filter(Boolean).join(' ').toLowerCase(),
                    data: feature
                });
            });
        }
    }

    // Initialiser input recherche
    function initSearchInput() {
        const searchInput = document.getElementById('globalSearch');
        if (!searchInput) return;

        searchInput.addEventListener('input', Utils.debounce(function(e) {
            const query = e.target.value.trim().toLowerCase();
            if (query.length < 2) return;

            performSearch(query);
        }, 300));

        searchInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                const query = this.value.trim().toLowerCase();
                performSearch(query);
            }
        });
    }

    // Effectuer la recherche
    function performSearch(query) {
        const results = searchIndex.filter(item => 
            item.text.includes(query)
        ).slice(0, 10);

        if (results.length === 0) {
            Utils.showToast('Aucun résultat trouvé', 'warning');
            return;
        }

        // Afficher le premier résultat
        const first = results[0];
        showResult(first);
    }

    // Afficher un résultat
    function showResult(result) {
        // Centrer sur la carte
        if (result.data.geometry) {
            const coords = getCentroid(result.data.geometry);
            if (coords) {
                MapModule.centerOn(coords[1], coords[0], 16);
                
                // Ouvrir popup si parcelle
                if (result.type === 'parcelle') {
                    SidebarModule.switchPanel('parcelles');
                }
            }
        }

        Utils.showToast(`Résultat: ${result.id}`, 'success');
    }

    // Calculer centroïde
    function getCentroid(geometry) {
        if (geometry.type === 'Point') {
            return geometry.coordinates;
        }

        // Pour polygones: moyenne des coordonnées
        let coords = [];
        if (geometry.type === 'Polygon') {
            coords = geometry.coordinates[0];
        } else if (geometry.type === 'MultiPolygon') {
            coords = geometry.coordinates[0][0];
        }

        if (coords.length === 0) return null;

        const sum = coords.reduce((acc, c) => [acc[0] + c[0], acc[1] + c[1]], [0, 0]);
        return [sum[0] / coords.length, sum[1] / coords.length];
    }

    // Filtres parcelles
    function initFilters() {
        const filterProprio = document.getElementById('filterProprio');
        const filterSuperficie = document.getElementById('filterSuperficie');

        if (filterProprio) {
            filterProprio.addEventListener('input', Utils.debounce(applyFilters, 300));
        }

        if (filterSuperficie) {
            filterSuperficie.addEventListener('change', applyFilters);
        }
    }

    // Appliquer les filtres
    function applyFilters() {
        const proprioFilter = document.getElementById('filterProprio')?.value.toLowerCase() || '';
        const superficieFilter = document.getElementById('filterSuperficie')?.value || '';

        let filteredData = json_Parcelle.features.filter(feature => {
            const props = feature.properties;

            // Filtre propriétaire
            if (proprioFilter && !props.Proprio?.toLowerCase().includes(proprioFilter)) {
                return false;
            }

            // Filtre superficie
            if (superficieFilter) {
                const sup = parseFloat(props.Superficie) || 0;
                switch (superficieFilter) {
                    case '0-1': if (sup >= 1) return false; break;
                    case '1-5': if (sup < 1 || sup >= 5) return false; break;
                    case '5+': if (sup < 5) return false; break;
                }
            }

            return true;
        });

        // Mettre à jour l'affichage
        ParcellesModule.updateList(filteredData);
        Utils.showToast(`${filteredData.length} parcelles trouvées`, 'info');
    }

    return {
        init,
        performSearch,
        applyFilters
    };
})();