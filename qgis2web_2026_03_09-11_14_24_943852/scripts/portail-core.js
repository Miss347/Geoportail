/**
 * ============================================
 * GÉOPORTAIL COMMUNAL - MODULE PRINCIPAL
 * ============================================
 * Version: 2.0.0
 * Auteur: Commune de Porto-Novo
 * Description: Module principal du géoportail
 */

// Configuration globale
const PortailConfig = {
    mapCenter: [2.6037, 6.4955],
    mapZoom: 14,
    minZoom: 12,
    maxZoom: 19,
    defaultLayer: 'osm',
    measureUnit: 'metric',
    locale: 'fr-FR',
    currency: 'XOF',
    mapBounds: [[2.57, 6.46], [2.64, 6.53]]
};

// État global de l'application
const AppState = {
    map: null,
    layers: {},
    activeLayer: null,
    selectedParcelle: null,
    filters: {},
    searchResults: [],
    measureMode: null,
    drawingLayer: null,
    user: {
        name: 'Administrateur',
        role: 'admin',
        commune: 'Porto-Novo'
    }
};

/**
 * Classe principale du Géoportail
 */
class Geoportail {
    constructor() {
        this.initialized = false;
        this.modules = {};
    }

    /**
     * Initialise le portail
     */
    async init() {
        try {
            console.log('🚀 Initialisation du Géoportail...');
            
            // Initialiser la carte
            await this.initMap();
            
            // Charger les couches
            await this.loadLayers();
            
            // Initialiser les modules
            this.initModules();
            
            // Initialiser les événements
            this.initEvents();
            
            // Charger les statistiques
            await this.loadStatistics();
            
            this.initialized = true;
            console.log('✅ Géoportail initialisé avec succès');
            
            // Notification
            this.notify('Succès', 'Géoportail chargé', 'success');
            
        } catch (error) {
            console.error('❌ Erreur initialisation:', error);
            this.notify('Erreur', 'Impossible de charger le portail', 'error');
        }
    }

    /**
     * Initialise la carte Leaflet
     */
    async initMap() {
        // Créer la carte
        AppState.map = L.map('map', {
            center: PortailConfig.mapCenter,
            zoom: PortailConfig.mapZoom,
            minZoom: PortailConfig.minZoom,
            maxZoom: PortailConfig.maxZoom,
            zoomControl: false,
            attributionControl: false
        });

        // Ajouter le contrôle de zoom
        L.control.zoom({
            position: 'topright'
        }).addTo(AppState.map);

        // Couche de base OpenStreetMap
        const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        });

        // Couche satellite (Esri)
        const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: '© Esri',
            maxZoom: 19
        });

        // Couche topographique
        const topoLayer = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenTopoMap',
            maxZoom: 17
        });

        // Ajouter la couche par défaut
        osmLayer.addTo(AppState.map);

        // Stocker les couches de base
        AppState.layers.base = {
            osm: osmLayer,
            satellite: satelliteLayer,
            topo: topoLayer
        };

        // Contrôle de couches
        const baseLayers = {
            'OpenStreetMap': osmLayer,
            'Satellite': satelliteLayer,
            'Topographique': topoLayer
        };

        L.control.layers(baseLayers, null, {
            position: 'topright',
            collapsed: true
        }).addTo(AppState.map);

        // Échelle
        L.control.scale({
            metric: true,
            imperial: false,
            position: 'bottomleft'
        }).addTo(AppState.map);

        // Ajouter l'attribution
        L.control.attribution({
            position: 'bottomright',
            prefix: '© 2024 Commune de Porto-Novo'
        }).addTo(AppState.map);

        // Créer le layer pour les dessins/mesures
        AppState.drawingLayer = L.featureGroup().addTo(AppState.map);

        console.log('🗺️ Carte initialisée');
    }

    /**
     * Charge toutes les couches de données
     */
    async loadLayers() {
        const layerConfigs = [
            {
                id: 'parcelles',
                name: 'Parcelles',
                url: 'data/Parcelles_Porto_Novo.geojson',
                style: this.getParcelleStyle,
                onEachFeature: this.onParcelleFeature,
                zIndex: 100
            },
            {
                id: 'routes',
                name: 'Routes',
                url: 'data/Route_Porto_4.geojson',
                style: this.getRouteStyle,
                zIndex: 50
            },
            {
                id: 'reseau_electrique',
                name: 'Réseau Électrique',
                url: 'data/Reseau_electrique_11.geojson',
                pointToLayer: this.electriquePointToLayer,
                zIndex: 60
            },
            {
                id: 'telecoms',
                name: 'Télécommunications',
                url: 'data/Reseau_telecommunication_10.geojson',
                pointToLayer: this.telecomPointToLayer,
                zIndex: 61
            },
            {
                id: 'restaurants',
                name: 'Restaurants',
                url: 'data/Restaurant_7.geojson',
                pointToLayer: this.restaurantPointToLayer,
                zIndex: 70
            },
            {
                id: 'plans_eau',
                name: 'Plans d\'eau',
                url: 'data/PLAN_EAU_2.geojson',
                style: this.getEauStyle,
                zIndex: 30
            },
            {
                id: 'zones_inondables',
                name: 'Zones Inondables',
                url: 'data/Zone_inondable_3.geojson',
                style: this.getInondableStyle,
                zIndex: 20
            }
        ];

        for (const config of layerConfigs) {
            try {
                const response = await fetch(config.url);
                const data = await response.json();
                
                let layer;
                if (config.pointToLayer) {
                    layer = L.geoJSON(data, {
                        pointToLayer: config.pointToLayer.bind(this),
                        onEachFeature: config.onEachFeature
                    });
                } else {
                    layer = L.geoJSON(data, {
                        style: config.style.bind(this),
                        onEachFeature: config.onEachFeature
                    });
                }

                layer.setZIndex(config.zIndex);
                AppState.layers[config.id] = layer;
                
                // Ajouter les parcelles par défaut
                if (config.id === 'parcelles') {
                    layer.addTo(AppState.map);
                }

                console.log(`📊 Couche "${config.name}" chargée: ${layer.getLayers().length} entités`);
                
            } catch (error) {
                console.warn(`⚠️ Impossible de charger la couche ${config.name}:`, error);
            }
        }
    }

    /**
     * Style des parcelles
     */
    getParcelleStyle(feature) {
        const superficie = feature.properties.Superficie || 0;
        let fillColor = '#3498db';
        let fillOpacity = 0.4;

        // Couleur selon la superficie
        if (superficie < 1) {
            fillColor = '#2ecc71';
        } else if (superficie < 2) {
            fillColor = '#3498db';
        } else if (superficie < 5) {
            fillColor = '#9b59b6';
        } else {
            fillColor = '#e74c3c';
        }

        return {
            color: '#2c3e50',
            weight: 2,
            opacity: 0.8,
            fillColor: fillColor,
            fillOpacity: fillOpacity,
            dashArray: ''
        };
    }

    /**
     * Événements sur les parcelles
     */
    onParcelleFeature(feature, layer) {
        layer.on({
            click: (e) => this.onParcelleClick(e, feature, layer),
            mouseover: (e) => this.onParcelleHover(e, layer),
            mouseout: (e) => this.onParcelleOut(e, layer)
        });

        // Popup basique
        const popupContent = `
            <div class="parcelle-popup">
                <h4>Parcelle ${feature.properties.ID || 'N/A'}</h4>
                <p><strong>Propriétaire:</strong> ${feature.properties.Proprio || 'Non renseigné'}</p>
                <p><strong>Superficie:</strong> ${feature.properties.Superficie || 0} ha</p>
                <p><strong>N° Plan:</strong> ${feature.properties.Num_P || 'N/A'}</p>
            </div>
        `;
        layer.bindPopup(popupContent, {
            maxWidth: 300,
            className: 'custom-popup'
        });
    }

    /**
     * Clic sur une parcelle
     */
    onParcelleClick(e, feature, layer) {
        // Désélectionner la précédente
        if (AppState.selectedParcelle) {
            AppState.selectedParcelle.setStyle(this.getParcelleStyle(AppState.selectedParcelle.feature));
        }

        // Sélectionner la nouvelle
        layer.setStyle({
            color: '#e74c3c',
            weight: 3,
            fillOpacity: 0.6
        });

        AppState.selectedParcelle = layer;
        
        // Afficher les détails
        if (this.modules.details) {
            this.modules.details.show(feature);
        }

        // Centrer sur la parcelle
        const bounds = layer.getBounds();
        AppState.map.fitBounds(bounds, {
            padding: [50, 50],
            maxZoom: 17
        });

        // Mettre à jour les filtres
        this.updateNearbyInfra(layer.getBounds().getCenter());
    }

    /**
     * Survol d'une parcelle
     */
    onParcelleHover(e, layer) {
        layer.setStyle({
            weight: 3,
            fillOpacity: 0.6
        });
        layer.bringToFront();
        document.getElementById('map').style.cursor = 'pointer';
    }

    /**
     * Sortie d'une parcelle
     */
    onParcelleOut(e, layer) {
        if (layer !== AppState.selectedParcelle) {
            layer.setStyle(this.getParcelleStyle(layer.feature));
        }
        document.getElementById('map').style.cursor = '';
    }

    /**
     * Style des routes
     */
    getRouteStyle(feature) {
        const type = feature.properties.Type || '';
        const revetement = feature.properties.Revetement || '';
        
        let color = '#7f8c8d';
        let weight = 2;
        
        if (type.includes('CLASSEE')) {
            color = '#e74c3c';
            weight = 4;
        } else if (type.includes('PRINCIPALE')) {
            color = '#f39c12';
            weight = 3;
        } else if (revetement.includes('BITUME')) {
            color = '#34495e';
            weight = 3;
        }

        return {
            color: color,
            weight: weight,
            opacity: 0.8,
            lineCap: 'round',
            lineJoin: 'round'
        };
    }

    /**
     * Style des plans d'eau
     */
    getEauStyle(feature) {
        return {
            color: '#2980b9',
            weight: 2,
            opacity: 0.8,
            fillColor: '#3498db',
            fillOpacity: 0.5
        };
    }

    /**
     * Style des zones inondables
     */
    getInondableStyle(feature) {
        return {
            color: '#e74c3c',
            weight: 2,
            opacity: 0.6,
            fillColor: '#e74c3c',
            fillOpacity: 0.2,
            dashArray: '5, 5'
        };
    }

    /**
     * Icônes pour le réseau électrique
     */
    electriquePointToLayer(feature, latlng) {
        return L.marker(latlng, {
            icon: L.divIcon({
                className: 'electric-icon',
                html: '<i class="fas fa-bolt" style="color: #f1c40f; font-size: 18px;"></i>',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            })
        });
    }

    /**
     * Icônes pour les télécommunications
     */
    telecomPointToLayer(feature, latlng) {
        return L.marker(latlng, {
            icon: L.divIcon({
                className: 'telecom-icon',
                html: '<i class="fas fa-broadcast-tower" style="color: #9b59b6; font-size: 18px;"></i>',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            })
        });
    }

    /**
     * Icônes pour les restaurants
     */
    restaurantPointToLayer(feature, latlng) {
        return L.marker(latlng, {
            icon: L.divIcon({
                className: 'restaurant-icon',
                html: '<i class="fas fa-utensils" style="color: #e74c3c; font-size: 18px;"></i>',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            })
        });
    }

    /**
     * Initialise les modules
     */
    initModules() {
        // Module de recherche
        if (typeof SearchModule !== 'undefined') {
            this.modules.search = new SearchModule(this);
        }

        // Module de statistiques
        if (typeof StatsModule !== 'undefined') {
            this.modules.stats = new StatsModule(this);
        }

        // Module de rapport
        if (typeof ReportModule !== 'undefined') {
            this.modules.report = new ReportModule(this);
        }

        // Module de mesure
        if (typeof MeasureModule !== 'undefined') {
            this.modules.measure = new MeasureModule(this);
        }

        // Module d'export
        if (typeof ExportModule !== 'undefined') {
            this.modules.export = new ExportModule(this);
        }

        console.log('📦 Modules initialisés');
    }

    /**
     * Initialise les événements globaux
     */
    initEvents() {
        // Boutons de la barre d'outils
        document.querySelectorAll('.toolbar-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.onToolbarClick(e));
        });

        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => this.onNavClick(e));
        });

        // Changement de couche de base
        AppState.map.on('baselayerchange', (e) => {
            console.log('Couche de base changée:', e.name);
        });

        // Mouvement de la carte
        AppState.map.on('moveend', () => {
            this.updateCoordinates();
        });

        // Clic sur la carte
        AppState.map.on('click', (e) => {
            if (!AppState.measureMode) {
                this.onMapClick(e);
            }
        });

        // Raccourcis clavier
        document.addEventListener('keydown', (e) => this.onKeyPress(e));

        console.log('⚡ Événements initialisés');
    }

    /**
     * Gestion des clics sur la barre d'outils
     */
    onToolbarClick(e) {
        const btn = e.currentTarget;
        const action = btn.dataset.action;

        switch (action) {
            case 'measure-distance':
                this.toggleMeasure('distance');
                break;
            case 'measure-area':
                this.toggleMeasure('area');
                break;
            case 'print':
                this.printMap();
                break;
            case 'fullscreen':
                this.toggleFullscreen();
                break;
            case 'locate':
                this.locateUser();
                break;
            case 'refresh':
                this.refreshLayers();
                break;
        }
    }

    /**
     * Active/désactive le mode mesure
     */
    toggleMeasure(type) {
        if (AppState.measureMode === type) {
            AppState.measureMode = null;
            document.querySelector(`[data-action="measure-${type}"]`).classList.remove('active');
        } else {
            AppState.measureMode = type;
            document.querySelectorAll('.toolbar-btn').forEach(b => b.classList.remove('active'));
            document.querySelector(`[data-action="measure-${type}"]`).classList.add('active');
            
            if (this.modules.measure) {
                this.modules.measure.start(type);
            }
        }
    }

    /**
     * Charge les statistiques initiales
     */
    async loadStatistics() {
        const parcellesLayer = AppState.layers.parcelles;
        if (!parcellesLayer) return;

        const features = parcellesLayer.toGeoJSON().features;
        
        const stats = {
            totalParcelles: features.length,
            superficieTotal: features.reduce((sum, f) => sum + (f.properties.Superficie || 0), 0),
            proprietaires: new Set(features.map(f => f.properties.Proprio)).size
        };

        // Mettre à jour l'affichage
        document.getElementById('stat-parcelles').textContent = stats.totalParcelles;
        document.getElementById('stat-superficie').textContent = stats.superficieTotal.toFixed(2);
        document.getElementById('stat-proprietaires').textContent = stats.proprietaires;

        console.log('📊 Statistiques chargées:', stats);
    }

    /**
     * Met à jour les coordonnées affichées
     */
    updateCoordinates() {
        const center = AppState.map.getCenter();
        const coordDisplay = document.querySelector('.coordinates-display');
        if (coordDisplay) {
            coordDisplay.innerHTML = `
                <span>Lat: ${center.lat.toFixed(6)}</span> | 
                <span>Lng: ${center.lng.toFixed(6)}</span> |
                <span>Zoom: ${AppState.map.getZoom()}</span>
            `;
        }
    }

    /**
     * Met à jour les infrastructures proches
     */
    updateNearbyInfra(center) {
        // TODO: Implémenter la recherche des infrastructures proches
    }

    /**
     * Notification toast
     */
    notify(title, message, type = 'info') {
        const container = document.querySelector('.toast-container') || this.createToastContainer();
        
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-icon">
                <i class="fas fa-${icons[type]}"></i>
            </div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 5000);
    }

    /**
     * Crée le conteneur de toasts
     */
    createToastContainer() {
        const container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
        return container;
    }

    /**
     * Affiche le loader
     */
    showLoader(message = 'Chargement...') {
        let loader = document.querySelector('.loader-overlay');
        if (!loader) {
            loader = document.createElement('div');
            loader.className = 'loader-overlay';
            loader.innerHTML = `
                <div class="loader-spinner"></div>
                <div class="loader-text">${message}</div>
            `;
            document.body.appendChild(loader);
        }
        loader.style.display = 'flex';
    }

    /**
     * Cache le loader
     */
    hideLoader() {
        const loader = document.querySelector('.loader-overlay');
        if (loader) {
            loader.style.display = 'none';
        }
    }

    /**
     * Raccourcis clavier
     */
    onKeyPress(e) {
        // Échap pour désélectionner
        if (e.key === 'Escape') {
            if (AppState.selectedParcelle) {
                AppState.selectedParcelle.setStyle(this.getParcelleStyle(AppState.selectedParcelle.feature));
                AppState.selectedParcelle = null;
            }
            if (AppState.measureMode) {
                this.toggleMeasure(AppState.measureMode);
            }
        }
        
        // Ctrl+F pour recherche
        if (e.ctrlKey && e.key === 'f') {
            e.preventDefault();
            document.querySelector('.search-input')?.focus();
        }
    }

    /**
     * Impression de la carte
     */
    printMap() {
        window.print();
    }

    /**
     * Plein écran
     */
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    /**
     * Localisation utilisateur
     */
    locateUser() {
        AppState.map.locate({
            setView: true,
            maxZoom: 16
        });

        AppState.map.once('locationfound', (e) => {
            L.marker(e.latlng, {
                icon: L.divIcon({
                    className: 'user-location',
                    html: '<i class="fas fa-user-circle" style="color: #3498db; font-size: 24px;"></i>',
                    iconSize: [30, 30],
                    iconAnchor: [15, 15]
                })
            }).addTo(AppState.map);
            
            this.notify('Localisation', 'Position trouvée', 'success');
        });

        AppState.map.once('locationerror', () => {
            this.notify('Erreur', 'Impossible de vous localiser', 'error');
        });
    }

    /**
     * Rafraîchit les couches
     */
    async refreshLayers() {
        this.showLoader('Rafraîchissement...');
        await this.loadLayers();
        this.hideLoader();
        this.notify('Succès', 'Données mises à jour', 'success');
    }

    /**
     * Gestion navigation
     */
    onNavClick(e) {
        const item = e.currentTarget;
        const section = item.dataset.section;

        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        // Afficher la section correspondante
        this.showSection(section);
    }

    /**
     * Affiche une section
     */
    showSection(section) {
        // Masquer toutes les sections
        document.querySelectorAll('.portail-section').forEach(s => {
            s.style.display = 'none';
        });

        // Afficher la section demandée
        const sectionEl = document.querySelector(`#${section}-section`);
        if (sectionEl) {
            sectionEl.style.display = 'block';
        }
    }

    /**
     * Exporte les données
     */
    exportData(format) {
        if (this.modules.export) {
            this.modules.export.export(format);
        }
    }
}

// Initialiser au chargement du DOM
document.addEventListener('DOMContentLoaded', () => {
    window.geoportail = new Geoportail();
    window.geoportail.init();
});