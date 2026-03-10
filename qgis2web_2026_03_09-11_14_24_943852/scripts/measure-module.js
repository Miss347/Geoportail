/**
 * ============================================
 * MODULE DE MESURE
 * ============================================
 */

class MeasureModule {
    constructor(portail) {
        this.portail = portail;
        this.activeMeasure = null;
        this.points = [];
        this.measureLayer = null;
        this.tooltip = null;
    }

    /**
     * Démarre une mesure
     */
    start(type) {
        this.activeMeasure = type;
        this.points = [];
        
        // Créer le layer de mesure
        if (!this.measureLayer) {
            this.measureLayer = L.layerGroup().addTo(AppState.map);
        }

        // Changer le curseur
        AppState.map.getContainer().style.cursor = 'crosshair';

        // Attacher les événements
        AppState.map.on('click', (e) => this.onMapClick(e));
        AppState.map.on('mousemove', (e) => this.onMapMove(e));
        AppState.map.on('dblclick', (e) => this.onMapDblClick(e));

        // Afficher les instructions
        this.showInstructions(type);
    }

    /**
     * Arrête la mesure
     */
    stop() {
        this.activeMeasure = null;
        this.points = [];
        
        // Restaurer le curseur
        AppState.map.getContainer().style.cursor = '';

        // Détacher les événements
        AppState.map.off('click');
        AppState.map.off('mousemove');
        AppState.map.off('dblclick');

        // Masquer les instructions
        this.hideInstructions();
    }

    /**
     * Clic sur la carte
     */
    onMapClick(e) {
        this.points.push(e.latlng);
        this.addMarker(e.latlng);

        if (this.points.length > 1) {
            this.drawLine();
        }

        if (this.activeMeasure === 'area' && this.points.length > 2) {
            this.drawPolygon();
        }

        this.updateMeasure();
    }

    /**
     * Mouvement sur la carte
     */
    onMapMove(e) {
        if (this.points.length > 0) {
            this.updatePreview(e.latlng);
        }
    }

    /**
     * Double clic (fin de mesure)
     */
    onMapDblClick(e) {
        if (this.points.length > 1) {
            this.finalizeMeasure();
        }
        this.stop();
    }

    /**
     * Ajoute un marqueur
     */
    addMarker(latlng) {
        const marker = L.circleMarker(latlng, {
            radius: 5,
            color: '#e74c3c',
            fillColor: '#e74c3c',
            fillOpacity: 1
        });

        this.measureLayer.addLayer(marker);
    }

    /**
     * Dessine une ligne
     */
    drawLine() {
        const line = L.polyline(this.points, {
            color: '#e74c3c',
            weight: 2,
            dashArray: '5, 5'
        });

        this.measureLayer.addLayer(line);
    }

    /**
     * Dessine un polygone
     */
    drawPolygon() {
        // Supprimer l'ancien polygone
        this.measureLayer.eachLayer(layer => {
            if (layer instanceof L.Polygon) {
                this.measureLayer.removeLayer(layer);
            }
        });

        const polygon = L.polygon(this.points, {
            color: '#e74c3c',
            fillColor: '#e74c3c',
            fillOpacity: 0.2,
            weight: 2
        });

        this.measureLayer.addLayer(polygon);
    }

    /**
     * Met à jour la mesure affichée
     */
    updateMeasure() {
        let measureText = '';

        if (this.activeMeasure === 'distance' && this.points.length > 1) {
            const distance = this.calculateDistance(this.points);
            measureText = this.formatDistance(distance);
        } else if (this.activeMeasure === 'area' && this.points.length > 2) {
            const area = this.calculateArea(this.points);
            measureText = this.formatArea(area);
        }

        if (measureText && this.points.length > 0) {
            this.showMeasureTooltip(this.points[this.points.length - 1], measureText);
        }
    }

    /**
     * Calcule la distance totale
     */
    calculateDistance(points) {
        let total = 0;
        for (let i = 0; i < points.length - 1; i++) {
            total += points[i].distanceTo(points[i + 1]);
        }
        return total;
    }

    /**
     * Calcule la surface
     */
    calculateArea(points) {
        if (points.length < 3) return 0;

        // Utiliser la formule de Shoelace
        const coords = points.map(p => [p.lng, p.lat]);
        coords.push(coords[0]); // Fermer le polygone

        let area = 0;
        for (let i = 0; i < coords.length - 1; i++) {
            area += coords[i][0] * coords[i + 1][1];
            area -= coords[i + 1][0] * coords[i][1];
        }

        area = Math.abs(area / 2);

        // Convertir en mètres carrés (approximatif pour petites surfaces)
        // Pour être précis, il faut projeter en UTM
        const lat = points[0].lat;
        const metersPerDegree = 111319.9 * Math.cos(lat * Math.PI / 180);
        area = area * metersPerDegree * metersPerDegree;

        return area;
    }

    /**
     * Formate la distance
     */
    formatDistance(meters) {
        if (meters < 1000) {
            return `${meters.toFixed(1)} m`;
        } else {
            return `${(meters / 1000).toFixed(2)} km`;
        }
    }

    /**
     * Formate la surface
     */
    formatArea(sqMeters) {
        if (sqMeters < 10000) {
            return `${sqMeters.toFixed(1)} m²`;
        } else {
            const hectares = sqMeters / 10000;
            return `${hectares.toFixed(3)} ha`;
        }
    }

    /**
     * Affiche le tooltip de mesure
     */
    showMeasureTooltip(latlng, text) {
        if (!this.tooltip) {
            this.tooltip = L.tooltip({
                permanent: true,
                className: 'measure-tooltip'
            });
        }

        this.tooltip
            .setLatLng(latlng)
            .setContent(text)
            .addTo(AppState.map);
    }

    /**
     * Affiche les instructions
     */
    showInstructions(type) {
        const instructions = type === 'distance'
            ? 'Cliquez pour ajouter des points. Double-cliquez pour terminer.'
            : 'Cliquez pour ajouter des sommets. Double-cliquez pour fermer le polygone.';

        // Créer ou afficher le panneau d'instructions
        let panel = document.querySelector('.measure-instructions');
        if (!panel) {
            panel = document.createElement('div');
            panel.className = 'measure-instructions';
            document.body.appendChild(panel);
        }

        panel.innerHTML = `
            <i class="fas fa-ruler"></i>
            <span>${instructions}</span>
            <button onclick="window.geoportail.modules.measure.stop()">Annuler</button>
        `;
        panel.style.display = 'flex';
    }

    /**
     * Masque les instructions
     */
    hideInstructions() {
        const panel = document.querySelector('.measure-instructions');
        if (panel) {
            panel.style.display = 'none';
        }
    }

    /**
     * Finalise la mesure
     */
    finalizeMeasure() {
        if (this.activeMeasure === 'distance') {
            const distance = this.calculateDistance(this.points);
            this.addLabel(this.points[this.points.length - 1], this.formatDistance(distance));
        } else if (this.activeMeasure === 'area') {
            const area = this.calculateArea(this.points);
            const center = L.latLng(
                this.points.reduce((sum, p) => sum + p.lat, 0) / this.points.length,
                this.points.reduce((sum, p) => sum + p.lng, 0) / this.points.length
            );
            this.addLabel(center, this.formatArea(area));
        }
    }

    /**
     * Ajoute une étiquette
     */
    addLabel(latlng, text) {
        const label = L.divIcon({
            className: 'measure-label',
            html: `<span>${text}</span>`,
            iconSize: [100, 20],
            iconAnchor: [50, 10]
        });

        L.marker(latlng, { icon: label }).addTo(this.measureLayer);
    }

    /**
     * Efface toutes les mesures
     */
    clear() {
        if (this.measureLayer) {
            this.measureLayer.clearLayers();
        }
        if (this.tooltip) {
            AppState.map.removeLayer(this.tooltip);
        }
    }
}