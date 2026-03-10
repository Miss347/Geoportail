/**
 * ============================================
 * MODULE DE RECHERCHE AVANCÉE
 * ============================================
 */

class SearchModule {
    constructor(portail) {
        this.portail = portail;
        this.results = [];
        this.filters = {
            text: '',
            superficieMin: null,
            superficieMax: null,
            proprietaire: '',
            numParcelle: ''
        };
        this.init();
    }

    /**
     * Initialise le module
     */
    init() {
        this.bindEvents();
        this.createFilterOptions();
    }

    /**
     * Attache les événements
     */
    bindEvents() {
        // Recherche textuelle
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.addEventListener('input', 
                this.debounce((e) => this.onSearch(e.target.value), 300)
            );
        }

        // Bouton recherche
        const searchBtn = document.querySelector('.search-btn');
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.executeSearch());
        }

        // Tags de recherche rapide
        document.querySelectorAll('.search-tag').forEach(tag => {
            tag.addEventListener('click', (e) => this.onTagClick(e));
        });

        // Filtres
        document.querySelectorAll('.filter-input, .filter-select').forEach(input => {
            input.addEventListener('change', () => this.applyFilters());
        });

        // Boutons reset/apply
        document.querySelector('.btn-filter.apply')?.addEventListener('click', () => this.applyFilters());
        document.querySelector('.btn-filter.reset')?.addEventListener('click', () => this.resetFilters());
    }

    /**
     * Crée les options de filtre
     */
    createFilterOptions() {
        const parcellesLayer = AppState.layers.parcelles;
        if (!parcellesLayer) return;

        const features = parcellesLayer.toGeoJSON().features;

        // Liste des propriétaires uniques
        const proprietaires = [...new Set(
            features.map(f => f.properties.Proprio).filter(Boolean)
        )].sort();

        const proprietaireSelect = document.querySelector('#filter-proprietaire');
        if (proprietaireSelect && proprietaires.length) {
            proprietaireSelect.innerHTML = '<option value="">Tous les propriétaires</option>';
            proprietaires.forEach(p => {
                proprietaireSelect.innerHTML += `<option value="${p}">${p}</option>`;
            });
        }

        // Statistiques de superficie
        const superficies = features.map(f => f.properties.Superficie || 0).filter(s => s > 0);
        const minSup = Math.min(...superficies);
        const maxSup = Math.max(...superficies);

        const minInput = document.querySelector('#filter-superficie-min');
        const maxInput = document.querySelector('#filter-superficie-max');
        
        if (minInput) minInput.placeholder = minSup.toFixed(2);
        if (maxInput) maxInput.placeholder = maxSup.toFixed(2);
    }

    /**
     * Recherche textuelle
     */
    onSearch(text) {
        this.filters.text = text.toLowerCase();
        this.executeSearch();
    }

    /**
     * Exécute la recherche
     */
    executeSearch() {
        const parcellesLayer = AppState.layers.parcelles;
        if (!parcellesLayer) return;

        const features = parcellesLayer.toGeoJSON().features;
        
        this.results = features.filter(feature => {
            const props = feature.properties;
            
            // Filtre textuel
            if (this.filters.text) {
                const searchText = [
                    props.ID,
                    props.Proprio,
                    props.Num_P,
                    props.Superficie?.toString()
                ].filter(Boolean).join(' ').toLowerCase();
                
                if (!searchText.includes(this.filters.text)) {
                    return false;
                }
            }

            // Filtre propriétaire
            if (this.filters.proprietaire && props.Proprio !== this.filters.proprietaire) {
                return false;
            }

            // Filtre superficie min
            if (this.filters.superficieMin !== null) {
                if ((props.Superficie || 0) < this.filters.superficieMin) {
                    return false;
                }
            }

            // Filtre superficie max
            if (this.filters.superficieMax !== null) {
                if ((props.Superficie || 0) > this.filters.superficieMax) {
                    return false;
                }
            }

            // Filtre numéro parcelle
            if (this.filters.numParcelle) {
                if (!props.Num_P?.includes(this.filters.numParcelle)) {
                    return false;
                }
            }

            return true;
        });

        this.displayResults();
        this.highlightResults();
    }

    /**
     * Applique les filtres
     */
    applyFilters() {
        // Récupérer les valeurs des filtres
        this.filters.proprietaire = document.querySelector('#filter-proprietaire')?.value || '';
        this.filters.superficieMin = parseFloat(document.querySelector('#filter-superficie-min')?.value) || null;
        this.filters.superficieMax = parseFloat(document.querySelector('#filter-superficie-max')?.value) || null;
        this.filters.numParcelle = document.querySelector('#filter-num-parcelle')?.value || '';

        this.executeSearch();
    }

    /**
     * Réinitialise les filtres
     */
    resetFilters() {
        this.filters = {
            text: '',
            superficieMin: null,
            superficieMax: null,
            proprietaire: '',
            numParcelle: ''
        };

        // Réinitialiser les champs
        document.querySelector('.search-input').value = '';
        document.querySelector('#filter-proprietaire').value = '';
        document.querySelector('#filter-superficie-min').value = '';
        document.querySelector('#filter-superficie-max').value = '';
        document.querySelector('#filter-num-parcelle').value = '';

        this.executeSearch();
    }

    /**
     * Affiche les résultats
     */
    displayResults() {
        const resultsContainer = document.querySelector('.results-panel');
        if (!resultsContainer) return;

        const count = this.results.length;
        const header = `
            <div class="results-header">
                <span class="results-count">${count} parcelle${count !== 1 ? 's' : ''} trouvée${count !== 1 ? 's' : ''}</span>
                <div class="results-sort">
                    <button class="sort-btn active" data-sort="id">ID</button>
                    <button class="sort-btn" data-sort="superficie">Superficie</button>
                    <button class="sort-btn" data-sort="proprietaire">Propriétaire</button>
                </div>
            </div>
        `;

        if (count === 0) {
            resultsContainer.innerHTML = `
                ${header}
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <p>Aucune parcelle ne correspond à votre recherche</p>
                </div>
            `;
            return;
        }

        const cards = this.results.map(feature => this.createResultCard(feature)).join('');
        
        resultsContainer.innerHTML = header + `<div class="results-list">${cards}</div>`;

        // Attacher les événements aux cartes
        resultsContainer.querySelectorAll('.parcelle-card').forEach(card => {
            card.addEventListener('click', () => this.onResultClick(card.dataset.id));
        });

        // Boutons de tri
        resultsContainer.querySelectorAll('.sort-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.sortResults(e.target.dataset.sort));
        });
    }

    /**
     * Crée une carte de résultat
     */
    createResultCard(feature) {
        const props = feature.properties;
        return `
            <div class="parcelle-card" data-id="${props.ID}">
                <div class="card-header">
                    <span class="card-id">${props.ID || 'N/A'}</span>
                    <span class="card-status">${props.Num_P || 'Sans numéro'}</span>
                </div>
                <div class="card-body">
                    <div class="card-info">
                        <div class="info-item">
                            <span class="info-label">Propriétaire</span>
                            <span class="info-value">${props.Proprio || 'Non renseigné'}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Superficie</span>
                            <span class="info-value">${props.Superficie || 0} ha</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Clic sur un résultat
     */
    onResultClick(id) {
        const parcellesLayer = AppState.layers.parcelles;
        if (!parcellesLayer) return;

        parcellesLayer.eachLayer(layer => {
            if (layer.feature.properties.ID === id) {
                // Simuler un clic sur la couche
                layer.fire('click');
            }
        });
    }

    /**
     * Trie les résultats
     */
    sortResults(sortBy) {
        switch (sortBy) {
            case 'superficie':
                this.results.sort((a, b) => (b.properties.Superficie || 0) - (a.properties.Superficie || 0));
                break;
            case 'proprietaire':
                this.results.sort((a, b) => 
                    (a.properties.Proprio || '').localeCompare(b.properties.Proprio || '')
                );
                break;
            default:
                this.results.sort((a, b) => (a.properties.ID || '').localeCompare(b.properties.ID || ''));
        }

        this.displayResults();

        // Mettre à jour les boutons
        document.querySelectorAll('.sort-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.sort === sortBy);
        });
    }

    /**
     * Met en surbrillance les résultats sur la carte
     */
    highlightResults() {
        const parcellesLayer = AppState.layers.parcelles;
        if (!parcellesLayer) return;

        const resultIds = new Set(this.results.map(f => f.properties.ID));

        parcellesLayer.eachLayer(layer => {
            const id = layer.feature.properties.ID;
            
            if (resultIds.has(id)) {
                layer.setStyle({
                    fillOpacity: 0.6,
                    weight: 2
                });
            } else {
                layer.setStyle({
                    fillOpacity: 0.2,
                    weight: 1
                });
            }
        });
    }

    /**
     * Gestion des tags de recherche rapide
     */
    onTagClick(e) {
        const tag = e.currentTarget;
        const filter = tag.dataset.filter;
        const value = tag.dataset.value;

        // Toggle actif
        document.querySelectorAll('.search-tag').forEach(t => t.classList.remove('active'));
        tag.classList.add('active');

        // Appliquer le filtre
        switch (filter) {
            case 'superficie':
                if (value === 'small') {
                    this.filters.superficieMax = 1;
                } else if (value === 'medium') {
                    this.filters.superficieMin = 1;
                    this.filters.superficieMax = 5;
                } else if (value === 'large') {
                    this.filters.superficieMin = 5;
                }
                break;
        }

        this.executeSearch();
    }

    /**
     * Utilitaire debounce
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}