// Application principale
const App = (function() {
    'use strict';

    // Configuration
    const CONFIG = {
        mapContainer: 'map',
        defaultCenter: [6.495, 2.6],
        defaultZoom: 14
    };

    // État de l'application
    let state = {
        initialized: false,
        currentTool: null,
        selectedFeature: null
    };

    // Initialisation
    function init() {
        console.log('Initialisation Géoportail Communal...');

        // Initialiser modules dans l'ordre
        initMap();
        initSidebar();
        initSearch();
        initParcelles();
        initStats();
        initTools();
        initExport();

        // Charger les données
        loadData();

        state.initialized = true;
        console.log('Géoportail initialisé avec succès');
    }

    // Initialiser carte
    function initMap() {
        MapModule.init(CONFIG.mapContainer, {
            center: CONFIG.defaultCenter,
            zoom: CONFIG.defaultZoom
        });

        // Boutons contrôle
        document.getElementById('zoomIn')?.addEventListener('click', () => {
            MapModule.getMap().zoomIn();
        });

        document.getElementById('zoomOut')?.addEventListener('click', () => {
            MapModule.getMap().zoomOut();
        });

        document.getElementById('resetView')?.addEventListener('click', () => {
            MapModule.getMap().setView(CONFIG.defaultCenter, CONFIG.defaultZoom);
        });

        document.getElementById('locateMe')?.addEventListener('click', locateUser);
    }

    // Localisation utilisateur
    function locateUser() {
        if (!navigator.geolocation) {
            Utils.showToast('Géolocalisation non supportée', 'warning');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            position => {
                MapModule.centerOn(
                    position.coords.latitude,
                    position.coords.longitude,
                    16
                );
                Utils.showToast('Position trouvée', 'success');
            },
            error => {
                Utils.showToast('Impossible de vous localiser', 'error');
            }
        );
    }

    // Initialiser sidebar
    function initSidebar() {
        SidebarModule.init();
    }

    // Initialiser recherche
    function initSearch() {
        SearchModule.init();
    }

    // Initialiser parcelles
    function initParcelles() {
        ParcellesModule.init();
    }

    // Initialiser stats
    function initStats() {
        updateStatistics();
    }

    // Mettre à jour statistiques
    function updateStatistics() {
        const parcelles = ParcellesModule.getAll();

        // Nombre de parcelles
        document.getElementById('statParcelles').textContent = parcelles.length;

        // Surface totale
        const totalSurface = parcelles.reduce((sum, p) => sum + (p.Superficie || 0), 0);
        document.getElementById('statSurface').textContent = Utils.formatNumber(totalSurface);

        // Propriétaires uniques
        const proprios = [...new Set(parcelles.map(p => p.Proprio).filter(Boolean))];
        document.getElementById('statProprios').textContent = proprios.length;
    }

    // Initialiser outils
    function initTools() {
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const tool = this.dataset.tool;
                activateTool(tool, this);
            });
        });
    }

    // Activer un outil
    function activateTool(tool, btn) {
        // Désactiver outil précédent
        document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));

        switch(tool) {
            case 'measure-distance':
                btn.classList.add('active');
                MapModule.startMeasureDistance();
                break;
            case 'measure-area':
                btn.classList.add('active');
                Utils.showToast('Mesure de surface: cliquez pour tracer', 'info');
                break;
            case 'identify':
                btn.classList.add('active');
                state.currentTool = 'identify';
                Utils.showToast('Cliquez sur un élément pour l\'identifier', 'info');
                break;
            case 'buffer':
                btn.classList.add('active');
                Utils.showToast('Zone tampon: sélectionnez une parcelle', 'info');
                break;
        }
    }

    // Initialiser export
    function initExport() {
        document.querySelectorAll('.export-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const format = this.dataset.format;
                exportData(format);
            });
        });

        document.getElementById('generateReport')?.addEventListener('click', generateReport);
    }

    // Exporter données
    function exportData(format) {
        const parcelles = ParcellesModule.getAll();

        switch(format) {
            case 'geojson':
                const geojson = {
                    type: 'FeatureCollection',
                    features: parcelles.map(p => ({
                        type: 'Feature',
                        properties: p,
                        geometry: p.geometry || null
                    }))
                };
                Utils.downloadFile(
                    JSON.stringify(geojson, null, 2),
                    'parcelles.geojson',
                    'application/json'
                );
                break;

            case 'csv':
                Utils.exportCSV(
                    parcelles.map(p => ({
                        ID: p.ID,
                        Proprietaire: p.Proprio,
                        Superficie_ha: p.Superficie,
                        Numero_Plan: p.Num_P
                    })),
                    'parcelles'
                );
                break;

            case 'png':
            case 'pdf':
                Utils.showToast('Export image en cours de développement', 'warning');
                break;
        }
    }

    // Générer rapport
    function generateReport() {
        const parcelles = ParcellesModule.getAll();
        const proprios = {};

        parcelles.forEach(p => {
            const name = p.Proprio || 'Inconnu';
            proprios[name] = (proprios[name] || 0) + (p.Superficie || 0);
        });

        const report = Object.entries(proprios)
            .sort((a, b) => b[1] - a[1])
            .map(([name, surface]) => `${name}: ${Utils.formatNumber(surface)} ha`)
            .join('\n');

        Utils.downloadFile(report, 'rapport_foncier.txt', 'text/plain');
        Utils.showToast('Rapport généré', 'success');
    }

    // Charger toutes les données
    function loadData() {
        // Charger parcelles
        if (typeof json_Parcelle !== 'undefined') {
            MapModule.loadLayer('parcelles', json_Parcelle);
        }

        // Charger routes
        if (typeof json_Route_Porto !== 'undefined') {
            MapModule.loadLayer('routes', json_Route_Porto);
        }

        // Charger plans d'eau
        if (typeof json_PLAN_EAU !== 'undefined') {
            MapModule.loadLayer('plan_eau', json_PLAN_EAU);
        }

        // Événements couches
        initLayerEvents();
    }

    // Événements couches
    function initLayerEvents() {
        document.querySelectorAll('input[data-layer]').forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const layerName = this.dataset.layer;
                MapModule.toggleLayer(layerName, this.checked);
            });
        });
    }

    // API publique
    return {
        init,
        getState: () => state
    };
})();

// Module Stats (ajouté)
const StatsModule = (function() {
    function update() {
        const parcelles = ParcellesModule.getAll();

        document.getElementById('statParcelles').textContent = parcelles.length;

        const total = parcelles.reduce((s, p) => s + (p.Superficie || 0), 0);
        document.getElementById('statSurface').textContent = Utils.formatNumber(total);

        const uniqueProprios = new Set(parcelles.map(p => p.Proprio).filter(Boolean));
        document.getElementById('statProprios').textContent = uniqueProprios.size;
    }

    return { update };
})();

// Démarrage au chargement DOM
document.addEventListener('DOMContentLoaded', function() {
    App.init();
});

// Export pour accès global
window.ParcellesModule = ParcellesModule;