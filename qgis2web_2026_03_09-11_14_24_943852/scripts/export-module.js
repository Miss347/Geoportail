/**
 * ============================================
 * MODULE D'EXPORT
 * ============================================
 */

class ExportModule {
    constructor(portail) {
        this.portail = portail;
    }

    /**
     * Export en GeoJSON
     */
    exportGeoJSON(features) {
        const geojson = {
            type: 'FeatureCollection',
            features: features
        };

        this.downloadFile(
            JSON.stringify(geojson, null, 2),
            'parcelles_export.geojson',
            'application/geo+json'
        );
    }

    /**
     * Export en CSV
     */
    exportCSV(features) {
        if (!features || features.length === 0) return;

        // Extraire les propriétés
        const headers = Object.keys(features[0].properties);
        const rows = features.map(f => {
            return headers.map(h => {
                const val = f.properties[h];
                // Échapper les guillemets
                return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val;
            }).join(',');
        });

        const csv = [headers.join(','), ...rows].join('\n');

        this.downloadFile(csv, 'parcelles_export.csv', 'text/csv');
    }

    /**
     * Export en Shapefile (via shpwrite)
     */
    async exportShapefile(features) {
        if (typeof shpwrite !== 'undefined') {
            const geojson = {
                type: 'FeatureCollection',
                features: features
            };

            shpwrite.download(geojson);
        } else {
            // Fallback: GeoJSON
            this.exportGeoJSON(features);
        }
    }

    /**
     * Export en Excel
     */
    async exportExcel(features) {
        if (typeof XLSX !== 'undefined') {
            const data = features.map(f => f.properties);
            const ws = XLSX.utils.json_to_sheet(data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Parcelles');
            XLSX.writeFile(wb, 'parcelles_export.xlsx');
        } else {
            // Fallback: CSV
            this.exportCSV(features);
        }
    }

    /**
     * Export de la vue cartographique
     */
    exportMapImage() {
        // Utiliser leaflet-image si disponible
        if (typeof leafletImage !== 'undefined') {
            leafletImage(AppState.map, (err, canvas) => {
                const link = document.createElement('a');
                link.download = 'carte_porto_novo.png';
                link.href = canvas.toDataURL();
                link.click();
            });
        } else {
            // Alternative: capture d'écran via html2canvas
            this.captureMap();
        }
    }

    /**
     * Capture la carte avec html2canvas
     */
    async captureMap() {
        if (typeof html2canvas !== 'undefined') {
            const mapElement = document.getElementById('map');
            const canvas = await html2canvas(mapElement);
            
            const link = document.createElement('a');
            link.download = 'carte_porto_novo.png';
            link.href = canvas.toDataURL();
            link.click();
        }
    }

    /**
     * Télécharge un fichier
     */
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
    }

    /**
     * Menu d'export
     */
    showExportMenu() {
        const menu = document.createElement('div');
        menu.className = 'export-menu';
        menu.innerHTML = `
            <h3>Exporter les données</h3>
            <div class="export-options">
                <button onclick="window.geoportail.modules.export.exportGeoJSON(AppState.layers.parcelles.toGeoJSON().features)">
                    <i class="fas fa-file-code"></i> GeoJSON
                </button>
                <button onclick="window.geoportail.modules.export.exportCSV(AppState.layers.parcelles.toGeoJSON().features)">
                    <i class="fas fa-file-csv"></i> CSV
                </button>
                <button onclick="window.geoportail.modules.export.exportExcel(AppState.layers.parcelles.toGeoJSON().features)">
                    <i class="fas fa-file-excel"></i> Excel
                </button>
                <button onclick="window.geoportail.modules.export.exportMapImage()">
                    <i class="fas fa-image"></i> Image PNG
                </button>
            </div>
        `;

        // Afficher dans un modal
        this.portail.showModal(menu);
    }
}