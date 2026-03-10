// Module Carte
const MapModule = (function() {
    'use strict';

    let map = null;
    let layers = {};
    let drawnItems = null;
    let measureControl = null;

    // Configuration tuiles de base
    const baseLayers = {
        osm: L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }),
        satellite: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: '© Esri',
            maxZoom: 19
        }),
        topo: L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenTopoMap',
            maxZoom: 17
        })
    };

    // Couleurs par type de couche
    const layerColors = {
        parcelles: { color: '#2d6a4f', weight: 2, fillOpacity: 0.3 },
        routes: { color: '#6c757d', weight: 3 },
        plan_eau: { color: '#0099cc', weight: 2, fillOpacity: 0.5 },
        zone_inondable: { color: '#dc3545', weight: 1, fillOpacity: 0.2, dashArray: '5,5' },
        reseau_electrique: { color: '#ffc107', weight: 2 },
        restaurants: { color: '#e85d04', radius: 8 }
    };

    // Initialisation
    function init(containerId, options = {}) {
        const defaultCenter = [6.5, 2.6];
        const defaultZoom = 13;

        map = L.map(containerId, {
            center: options.center || defaultCenter,
            zoom: options.zoom || defaultZoom,
            zoomControl: false,
            attributionControl: true
        });

        // Ajouter couche de base par défaut
        baseLayers.osm.addTo(map);

        // Groupe pour dessins
        drawnItems = new L.FeatureGroup();
        map.addLayer(drawnItems);

        // Initialiser les contrôles
        initControls();
        initEvents();

        return map;
    }

    // Contrôles personnalisés
    function initControls() {
        // Contrôle zoom personnalisé
        const ZoomControl = L.Control.extend({
            options: { position: 'topright' },
            onAdd: function() {
                return L.DomUtil.create('div', 'custom-zoom');
            }
        });
    }

    // Événements carte
    function initEvents() {
        // Affichage coordonnées au mouvement
        map.on('mousemove', function(e) {
            const coordX = document.getElementById('coordX');
            const coordY = document.getElementById('coordY');
            if (coordX && coordY) {
                coordX.textContent = e.latlng.lng.toFixed(5);
                coordY.textContent = e.latlng.lat.toFixed(5);
            }
        });

        // Mise à jour échelle
        map.on('zoomend', updateScale);
        updateScale();
    }

    // Mise à jour échelle
    function updateScale() {
        const scaleBar = document.getElementById('scaleBar');
        if (!scaleBar) return;

        const zoom = map.getZoom();
        const scales = {
            10: '50 km',
            11: '30 km',
            12: '15 km',
            13: '8 km',
            14: '4 km',
            15: '2 km',
            16: '1 km',
            17: '500 m',
            18: '200 m',
            19: '100 m'
        };
        scaleBar.textContent = `Échelle: ${scales[zoom] || 'N/A'}`;
    }

    // Charger une couche GeoJSON
    function loadLayer(name, data, style) {
        if (layers[name]) {
            map.removeLayer(layers[name]);
        }

        const layerStyle = style || layerColors[name] || { color: '#3388ff' };

        layers[name] = L.geoJSON(data, {
            style: function(feature) {
                return {
                    color: layerStyle.color,
                    weight: layerStyle.weight || 2,
                    opacity: layerStyle.opacity || 1,
                    fillColor: layerStyle.color,
                    fillOpacity: layerStyle.fillOpacity || 0.3,
                    dashArray: layerStyle.dashArray
                };
            },
            pointToLayer: function(feature, latlng) {
                if (layerStyle.radius) {
                    return L.circleMarker(latlng, {
                        radius: layerStyle.radius,
                        ...layerStyle
                    });
                }
                return L.marker(latlng);
            },
            onEachFeature: function(feature, layer) {
                // Popup personnalisé
                const popupContent = createPopupContent(name, feature);
                if (popupContent) {
                    layer.bindPopup(popupContent, {
                        className: 'custom-popup',
                        maxWidth: 300
                    });
                }

                // Événements survol
                layer.on({
                    mouseover: highlightFeature,
                    mouseout: resetHighlight
                });
            }
        }).addTo(map);

        return layers[name];
    }

    // Créer contenu popup
    function createPopupContent(layerName, feature) {
        const props = feature.properties;
        let html = '<div class="popup-parcelle">';

        switch(layerName) {
            case 'parcelles':
                html += `
                    <div class="popup-title">Parcelle ${props.ID || 'N/A'}</div>
                    <div class="popup-info"><strong>Propriétaire:</strong> ${props.Proprio || 'Non renseigné'}</div>
                    <div class="popup-info"><strong>Superficie:</strong> ${Utils.formatSurface((props.Superficie || 0) * 10000)}</div>
                    <div class="popup-info"><strong>Numéro:</strong> ${props.Num_P || 'N/A'}</div>
                    <div class="popup-actions">
                        <button class="popup-btn" onclick="ParcellesModule.edit('${props.ID}')">Modifier</button>
                        <button class="popup-btn" onclick="ParcellesModule.center('${props.ID}')">Centrer</button>
                    </div>
                `;
                break;
            case 'restaurants':
                html += `
                    <div class="popup-title">${props.name || 'Restaurant'}</div>
                    <div class="popup-info"><strong>Type:</strong> Restaurant</div>
                    ${props.phone ? `<div class="popup-info"><strong>Tél:</strong> ${props.phone}</div>` : ''}
                `;
                break;
            case 'plan_eau':
                html += `
                    <div class="popup-title">Plan d'eau</div>
                    <div class="popup-info">${props.name || props.NAME1_ || 'Non nommé'}</div>
                `;
                break;
            case 'routes':
                html += `
                    <div class="popup-title">Infrastructure routière</div>
                    <div class="popup-info"><strong>Type:</strong> ${props.Type || 'Route'}</div>
                    <div class="popup-info"><strong>Revêtement:</strong> ${props.Revetement || 'N/A'}</div>
                `;
                break;
            default:
                html += `<div class="popup-title">${layerName}</div>`;
        }

        html += '</div>';
        return html;
    }

    // Surbrillance au survol
    function highlightFeature(e) {
        const layer = e.target;
        layer.setStyle({
            weight: 4,
            color: '#fff',
            fillOpacity: 0.6
        });
        layer.bringToFront();
    }

    // Réinitialiser style
    function resetHighlight(e) {
        const layerName = e.target.feature?.layerName || 'default';
        if (layers[layerName]) {
            layers[layerName].resetStyle(e.target);
        }
    }

    // Toggle couche
    function toggleLayer(name, show) {
        if (layers[name]) {
            if (show) {
                layers[name].addTo(map);
            } else {
                map.removeLayer(layers[name]);
            }
        }
    }

    // Zoom sur couche
    function zoomToLayer(name) {
        if (layers[name]) {
            map.fitBounds(layers[name].getBounds(), { padding: [20, 20] });
        }
    }

    // Centrer sur coordonnées
    function centerOn(lat, lng, zoom) {
        map.setView([lat, lng], zoom || map.getZoom());
    }

    // Mesure de distance
    function startMeasureDistance() {
        if (measureControl) {
            map.removeControl(measureControl);
        }
        // Implémentation mesure simplifiée
        let points = [];
        let line = null;

        map.on('click', function(e) {
            points.push(e.latlng);
            if (points.length > 1) {
                if (line) map.removeLayer(line);
                line = L.polyline(points, { color: '#ffc107', weight: 3 }).addTo(map);
                
                const dist = Utils.calculateDistance(
                    points[points.length-2].lat, points[points.length-2].lng,
                    e.latlng.lat, e.latlng.lng
                );
                
                Utils.showToast(`Distance: ${Utils.formatNumber(dist)} m`, 'info');
            }
        });

        map.once('contextmenu', function() {
            map.off('click');
            Utils.showToast('Mesure terminée', 'success');
        });

        Utils.showToast('Cliquez pour mesurer, clic droit pour terminer', 'info');
    }

    // Export carte
    function exportImage() {
        // Utilisation de html2canvas ou leaflet-image
        Utils.showToast('Export en cours...', 'info');
    }

    // Getters
    function getMap() { return map; }
    function getLayer(name) { return layers[name]; }
    function getAllLayers() { return layers; }

    // Public API
    return {
        init,
        loadLayer,
        toggleLayer,
        zoomToLayer,
        centerOn,
        startMeasureDistance,
        exportImage,
        getMap,
        getLayer,
        getAllLayers,
        baseLayers
    };
})();