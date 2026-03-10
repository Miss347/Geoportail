// Module Sidebar
const SidebarModule = (function() {
    'use strict';

    let isCollapsed = false;
    let activePanel = 'layers';

    // Initialisation
    function init() {
        initNavigation();
        initLayerGroups();
        initToggle();
    }

    // Navigation entre panneaux
    function initNavigation() {
        const navItems = document.querySelectorAll('.nav-item');

        navItems.forEach(item => {
            item.addEventListener('click', function() {
                const panelName = this.dataset.panel;
                switchPanel(panelName);

                // Mobile: fermer sidebar après sélection
                if (window.innerWidth < 1024) {
                    toggle();
                }
            });
        });
    }

    // Changer de panneau
    function switchPanel(panelName) {
        activePanel = panelName;

        // Mettre à jour navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.panel === panelName);
        });

        // Afficher le bon panneau
        document.querySelectorAll('.panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === `panel-${panelName}`);
        });
    }

    // Groupes de couches collapsibles
    function initLayerGroups() {
        const groupHeaders = document.querySelectorAll('.layer-group-header');

        groupHeaders.forEach(header => {
            header.addEventListener('click', function() {
                const group = this.closest('.layer-group');
                group.classList.toggle('collapsed');
            });
        });
    }

    // Toggle sidebar
    function initToggle() {
        const toggleBtn = document.getElementById('menuToggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', toggle);
        }

        // Fermer en cliquant sur la carte (mobile)
        document.getElementById('map')?.addEventListener('click', function() {
            if (window.innerWidth < 1024 && !isCollapsed) {
                toggle();
            }
        });
    }

    function toggle() {
        isCollapsed = !isCollapsed;
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('collapsed', isCollapsed);

        // Redimensionner carte
        setTimeout(() => {
            if (MapModule.getMap()) {
                MapModule.getMap().invalidateSize();
            }
        }, 300);
    }

    // Ouvrir sidebar
    function open() {
        if (isCollapsed) toggle();
    }

    // Fermer sidebar
    function close() {
        if (!isCollapsed) toggle();
    }

    return {
        init,
        switchPanel,
        toggle,
        open,
        close,
        isCollapsed: () => isCollapsed,
        getActivePanel: () => activePanel
    };
})();