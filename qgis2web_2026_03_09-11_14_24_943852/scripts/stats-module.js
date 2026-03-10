/**
 * ============================================
 * MODULE DE STATISTIQUES
 * ============================================
 */

class StatsModule {
    constructor(portail) {
        this.portail = portail;
        this.data = null;
        this.charts = {};
    }

    /**
     * Charge les données statistiques
     */
    async load() {
        const parcellesLayer = AppState.layers.parcelles;
        if (!parcellesLayer) return;

        const features = parcellesLayer.toGeoJSON().features;
        
        this.data = {
            total: features.length,
            superficies: features.map(f => f.properties.Superficie || 0),
            proprietaires: features.map(f => f.properties.Proprio || 'Inconnu'),
            ids: features.map(f => f.properties.ID)
        };

        this.calculateStats();
        this.renderCharts();
    }

    /**
     * Calcule les statistiques
     */
    calculateStats() {
        const sups = this.data.superficies.filter(s => s > 0);
        
        this.data.stats = {
            superficieTotale: sups.reduce((a, b) => a + b, 0),
            superficieMoyenne: sups.length ? sups.reduce((a, b) => a + b, 0) / sups.length : 0,
            superficieMin: Math.min(...sups),
            superficieMax: Math.max(...sups),
            parcellesSansProprietaire: this.data.proprietaires.filter(p => p === 'Inconnu' || !p).length,
            parcellesAvecProprietaire: this.data.proprietaires.filter(p => p && p !== 'Inconnu').length,
            proprietairesUniques: new Set(this.data.proprietaires.filter(p => p && p !== 'Inconnu')).size,
            distributionSuperficie: this.calculateDistribution(sups),
            topProprietaires: this.getTopProprietaires(10)
        };
    }

    /**
     * Distribution par superficie
     */
    calculateDistribution(superficies) {
        const ranges = [
            { label: '< 1 ha', min: 0, max: 1 },
            { label: '1-2 ha', min: 1, max: 2 },
            { label: '2-5 ha', min: 2, max: 5 },
            { label: '5-10 ha', min: 5, max: 10 },
            { label: '> 10 ha', min: 10, max: Infinity }
        ];

        return ranges.map(range => ({
            label: range.label,
            count: superficies.filter(s => s >= range.min && s < range.max).length
        }));
    }

    /**
     * Top propriétaires
     */
    getTopProprietaires(n) {
        const counts = {};
        this.data.proprietaires.forEach(p => {
            if (p && p !== 'Inconnu') {
                counts[p] = (counts[p] || 0) + 1;
            }
        });

        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, n)
            .map(([name, count]) => ({ name, count }));
    }

    /**
     * Rendu des graphiques
     */
    renderCharts() {
        this.renderDistributionChart();
        this.renderProprietairesChart();
        this.updateStatsDisplay();
    }

    /**
     * Graphique de distribution des superficies
     */
    renderDistributionChart() {
        const container = document.querySelector('#distribution-chart');
        if (!container) return;

        const ctx = container.getContext('2d');
        const data = this.data.stats.distributionSuperficie;

        if (this.charts.distribution) {
            this.charts.distribution.destroy();
        }

        this.charts.distribution = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(d => d.label),
                datasets: [{
                    label: 'Nombre de parcelles',
                    data: data.map(d => d.count),
                    backgroundColor: [
                        '#3498db',
                        '#2ecc71',
                        '#9b59b6',
                        '#f39c12',
                        '#e74c3c'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    /**
     * Graphique des propriétaires
     */
    renderProprietairesChart() {
        const container = document.querySelector('#proprietaires-chart');
        if (!container) return;

        const ctx = container.getContext('2d');
        const data = this.data.stats.topProprietaires.slice(0, 5);

        if (this.charts.proprietaires) {
            this.charts.proprietaires.destroy();
        }

        this.charts.proprietaires = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.map(d => d.name),
                datasets: [{
                    data: data.map(d => d.count),
                    backgroundColor: [
                        '#3498db',
                        '#2ecc71',
                        '#9b59b6',
                        '#f39c12',
                        '#e74c3c'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    /**
     * Met à jour l'affichage des stats
     */
    updateStatsDisplay() {
        const stats = this.data.stats;

        // Mettre à jour les cartes de stats
        document.getElementById('stat-total')?.textContent && 
            (document.getElementById('stat-total').textContent = this.data.total);

        document.getElementById('stat-superficie-totale')?.textContent &&
            (document.getElementById('stat-superficie-totale').textContent = 
                stats.superficieTotale.toFixed(2) + ' ha');

        document.getElementById('stat-superficie-moyenne')?.textContent &&
            (document.getElementById('stat-superficie-moyenne').textContent = 
                stats.superficieMoyenne.toFixed(2) + ' ha');

        document.getElementById('stat-proprietaires')?.textContent &&
            (document.getElementById('stat-proprietaires').textContent = stats.proprietairesUniques);
    }

    /**
     * Exporte les statistiques
     */
    exportPDF() {
        // TODO: Implémenter l'export PDF
    }
}