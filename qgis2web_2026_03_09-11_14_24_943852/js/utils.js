// Module utilitaire
const Utils = (function() {
    'use strict';

    // Formatage des nombres
    function formatNumber(num, decimals = 2) {
        return Number(num).toLocaleString('fr-FR', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        });
    }

    // Formatage surface en hectares
    function formatSurface(m2) {
        const ha = m2 / 10000;
        if (ha >= 1) {
            return formatNumber(ha) + ' ha';
        }
        return formatNumber(m2) + ' m²';
    }

    // Formatage coordonnées
    function formatCoords(lng, lat) {
        return `${lng.toFixed(5)}, ${lat.toFixed(5)}`;
    }

    // Debounce
    function debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }

    // Throttle
    function throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Générateur ID unique
    function generateId() {
        return 'id_' + Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Stockage local
    const storage = {
        set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (e) {
                console.error('Erreur stockage:', e);
                return false;
            }
        },
        get(key, defaultValue = null) {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch (e) {
                console.error('Erreur lecture stockage:', e);
                return defaultValue;
            }
        },
        remove(key) {
            localStorage.removeItem(key);
        }
    };

    // Calcul distance entre 2 points (Haversine)
    function calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371000; // Rayon terre en mètres
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * 
                  Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    // Calcul surface polygone
    function calculateArea(coords) {
        if (!coords || coords.length < 3) return 0;
        
        let area = 0;
        const n = coords.length;
        
        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            area += coords[i][0] * coords[j][1];
            area -= coords[j][0] * coords[i][1];
        }
        
        // Conversion en mètres carrés (approximation)
        const lat = coords[0][1];
        const latRad = lat * Math.PI / 180;
        const metersPerDegLat = 111320;
        const metersPerDegLng = 111320 * Math.cos(latRad);
        
        area = Math.abs(area / 2) * metersPerDegLat * metersPerDegLng;
        return area;
    }

    // Toast notifications
    function showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: 'fa-check-circle',
            warning: 'fa-exclamation-triangle',
            error: 'fa-times-circle',
            info: 'fa-info-circle'
        };
        
        toast.innerHTML = `
            <i class="fas ${icons[type]}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Export CSV
    function exportCSV(data, filename) {
        if (!data || !data.length) return;
        
        const headers = Object.keys(data[0]);
        const csv = [
            headers.join(';'),
            ...data.map(row => headers.map(h => `"${row[h] || ''}"`).join(';'))
        ].join('\n');
        
        downloadFile(csv, filename + '.csv', 'text/csv;charset=utf-8;');
    }

    // Téléchargement fichier
    function downloadFile(content, filename, mimeType = 'application/json') {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Filtrage tableau
    function filterArray(arr, filters) {
        return arr.filter(item => {
            return Object.keys(filters).every(key => {
                if (!filters[key]) return true;
                const value = item[key]?.toString().toLowerCase() || '';
                return value.includes(filters[key].toLowerCase());
            });
        });
    }

    // Groupement tableau par propriété
    function groupBy(arr, key) {
        return arr.reduce((groups, item) => {
            const val = item[key];
            groups[val] = groups[val] || [];
            groups[val].push(item);
            return groups;
        }, {});
    }

    return {
        formatNumber,
        formatSurface,
        formatCoords,
        debounce,
        throttle,
        generateId,
        storage,
        calculateDistance,
        calculateArea,
        showToast,
        exportCSV,
        downloadFile,
        filterArray,
        groupBy
    };
})();