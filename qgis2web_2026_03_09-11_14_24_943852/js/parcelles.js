// Module Parcelles
const ParcellesModule = (function() {
    'use strict';

    let parcelles = [];
    let selectedParcelle = null;
    let isEditing = false;

    // Initialisation
    function init() {
        loadParcelles();
        initEvents();
        renderList();
    }

    // Charger les données
    function loadParcelles() {
        if (typeof json_Parcelle !== 'undefined') {
            parcelles = json_Parcelle.features.map(f => ({
                ...f.properties,
                geometry: f.geometry
            }));
        }
    }

    // Événements
    function initEvents() {
        // Bouton ajouter
        document.getElementById('addParcelle')?.addEventListener('click', function() {
            openModal();
        });

        // Formulaire
        document.getElementById('parcelleForm')?.addEventListener('submit', function(e) {
            e.preventDefault();
            saveParcelle();
        });

        // Bouton annuler
        document.getElementById('cancelModal')?.addEventListener('click', closeModal);

        // Bouton sauvegarder
        document.getElementById('saveParcelle')?.addEventListener('click', saveParcelle);

        // Fermer modal
        document.querySelector('.modal-close')?.addEventListener('click', closeModal);
    }

    // Afficher la liste
    function renderList() {
        const container = document.getElementById('parcelleList');
        if (!container) return;

        if (parcelles.length === 0) {
            container.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-folder-open"></i>
                    <p>Aucune parcelle enregistrée</p>
                </div>
            `;
            return;
        }

        container.innerHTML = parcelles.slice(0, 50).map(p => `
            <div class="parcelle-item" data-id="${p.ID}">
                <div class="parcelle-item-header">
                    <span class="parcelle-id">${p.ID}</span>
                    <span class="parcelle-surface">${Utils.formatNumber(p.Superficie || 0)} ha</span>
                </div>
                <div class="parcelle-proprio">
                    <i class="fas fa-user"></i> ${p.Proprio || 'Non renseigné'}
                </div>
                <div class="parcelle-actions">
                    <button onclick="ParcellesModule.view('${p.ID}')">
                        <i class="fas fa-eye"></i> Voir
                    </button>
                    <button onclick="ParcellesModule.edit('${p.ID}')">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Voir une parcelle
    function view(id) {
        const parcelle = parcelles.find(p => p.ID === id);
        if (!parcelle) return;

        // Centrer sur la carte
        if (parcelle.geometry) {
            const coords = getGeometryCenter(parcelle.geometry);
            if (coords) {
                MapModule.centerOn(coords[1], coords[0], 16);
            }
        }

        Utils.showToast(`Parcelle ${id} - ${parcelle.Proprio}`, 'info');
    }

    // Modifier une parcelle
    function edit(id) {
        const parcelle = parcelles.find(p => p.ID === id);
        if (!parcelle) return;

        selectedParcelle = parcelle;
        isEditing = true;

        openModal(parcelle);
    }

    // Centrer sur parcelle
    function center(id) {
        view(id);
    }

    // Ouvrir modal
    function openModal(parcelle = null) {
        const modal = document.getElementById('parcelleModal');
        const form = document.getElementById('parcelleForm');

        if (parcelle) {
            document.getElementById('formId').value = parcelle.ID;
            document.getElementById('formProprio').value = parcelle.Proprio || '';
            document.getElementById('formSuperficie').value = parcelle.Superficie || '';
            document.getElementById('formNumP').value = parcelle.Num_P || '';
        } else {
            form.reset();
            document.getElementById('formId').value = generateTempId();
        }

        modal.classList.add('show');
    }

    // Fermer modal
    function closeModal() {
        document.getElementById('parcelleModal').classList.remove('show');
        selectedParcelle = null;
        isEditing = false;
    }

    // Sauvegarder
    function saveParcelle() {
        const form = document.getElementById('parcelleForm');
        const data = {
            ID: document.getElementById('formId').value,
            Proprio: document.getElementById('formProprio').value,
            Superficie: parseFloat(document.getElementById('formSuperficie').value) || 0,
            Num_P: document.getElementById('formNumP').value
        };

        if (!data.Proprio) {
            Utils.showToast('Le propriétaire est requis', 'error');
            return;
        }

        if (isEditing && selectedParcelle) {
            // Mise à jour
            Object.assign(selectedParcelle, data);
            Utils.showToast('Parcelle mise à jour', 'success');
        } else {
            // Nouvelle parcelle
            parcelles.push(data);
            Utils.showToast('Parcelle ajoutée', 'success');
        }

        // Sauvegarder localement
        saveLocal();

        // Rafraîchir affichage
        renderList();
        closeModal();

        // Mettre à jour stats
        StatsModule.update();
    }

    // Supprimer
    function remove(id) {
        if (!confirm('Supprimer cette parcelle ?')) return;

        parcelles = parcelles.filter(p => p.ID !== id);
        saveLocal();
        renderList();
        StatsModule.update();
        Utils.showToast('Parcelle supprimée', 'success');
    }

    // Sauvegarde locale
    function saveLocal() {
        Utils.storage.set('parcelles', parcelles);
    }

    // Charger depuis stockage local
    function loadLocal() {
        const saved = Utils.storage.get('parcelles');
        if (saved && saved.length > 0) {
            parcelles = saved;
        }
    }

    // Générer ID temporaire
    function generateTempId() {
        return 'PN-' + Date.now().toString().slice(-6);
    }

    // Obtenir centre géométrie
    function getGeometryCenter(geometry) {
        if (!geometry) return null;

        let coords = [];
        if (geometry.type === 'Point') {
            return geometry.coordinates;
        } else if (geometry.type === 'Polygon') {
            coords = geometry.coordinates[0];
        } else if (geometry.type === 'MultiPolygon') {
            coords = geometry.coordinates[0][0];
        }

        if (coords.length === 0) return null;

        const sum = coords.reduce((acc, c) => [acc[0] + c[0], acc[1] + c[1]], [0, 0]);
        return [sum[0] / coords.length, sum[1] / coords.length];
    }

    // Mettre à jour liste avec données filtrées
    function updateList(data) {
        const container = document.getElementById('parcelleList');
        if (!container) return;

        const items = data.map(f => f.properties || f);

        container.innerHTML = items.slice(0, 50).map(p => `
            <div class="parcelle-item" data-id="${p.ID}">
                <div class="parcelle-item-header">
                    <span class="parcelle-id">${p.ID}</span>
                    <span class="parcelle-surface">${Utils.formatNumber(p.Superficie || 0)} ha</span>
                </div>
                <div class="parcelle-proprio">
                    <i class="fas fa-user"></i> ${p.Proprio || 'Non renseigné'}
                </div>
            </div>
        `).join('');
    }

    // Obtenir toutes les parcelles
    function getAll() {
        return parcelles;
    }

    // Obtenir par ID
    function getById(id) {
        return parcelles.find(p => p.ID === id);
    }

    return {
        init,
        view,
        edit,
        center,
        remove,
        updateList,
        getAll,
        getById
    };
})();