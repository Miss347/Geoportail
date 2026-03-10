/**
 * ============================================
 * MODULE DE RAPPORTS ET CERTIFICATS
 * ============================================
 */

class ReportModule {
    constructor(portail) {
        this.portail = portail;
        this.templates = {};
    }

    /**
     * Génère une fiche parcelle
     */
    generateFicheParcelle(feature) {
        const props = feature.properties;
        const date = new Date().toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        return `
            <div class="fiche-parcelle">
                <header class="fiche-header">
                    <img src="assets/img/logo-commune.png" alt="Logo Commune" class="logo">
                    <div class="header-text">
                        <h1>RÉPUBLIQUE DU BÉNIN</h1>
                        <h2>COMMUNE DE PORTO-NOVO</h2>
                        <p class="subtitle">Direction des Affaires Foncières</p>
                    </div>
                </header>

                <section class="fiche-title">
                    <h3>FICHE DE RENSEIGNEMENT FONCIER</h3>
                    <p class="fiche-ref">N° ${props.Num_P || 'En attente'}</p>
                </section>

                <section class="fiche-body">
                    <div class="section">
                        <h4><i class="fas fa-map-marked-alt"></i> Identification de la Parcelle</h4>
                        <table>
                            <tr>
                                <td>Identifiant:</td>
                                <td><strong>${props.ID || 'Non attribué'}</strong></td>
                            </tr>
                            <tr>
                                <td>Numéro de plan:</td>
                                <td>${props.Num_P || 'Non attribué'}</td>
                            </tr>
                            <tr>
                                <td>Superficie:</td>
                                <td>${props.Superficie || 0} hectare(s)</td>
                            </tr>
                        </table>
                    </div>

                    <div class="section">
                        <h4><i class="fas fa-user"></i> Propriétaire</h4>
                        <table>
                            <tr>
                                <td>Nom et Prénom:</td>
                                <td><strong>${props.Proprio || 'Non renseigné'}</strong></td>
                            </tr>
                        </table>
                    </div>

                    <div class="section">
                        <h4><i class="fas fa-info-circle"></i> Observations</h4>
                        <p>Cette fiche est délivrée pour servir et valoir ce que de droit.</p>
                    </div>
                </section>

                <footer class="fiche-footer">
                    <div class="signature-block">
                        <p>Porto-Novo, le ${date}</p>
                        <p class="signature">Le Maire</p>
                        <p class="signature-line">_____________________</p>
                    </div>
                    <div class="stamp">
                        <div class="cachet">CACHET</div>
                    </div>
                </footer>
            </div>
        `;
    }

    /**
     * Génère un certificat de non-appartenance
     */
    generateCertificatNonAppartenance(feature) {
        const props = feature.properties;
        const date = new Date().toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        return `
            <div class="certificat">
                <header class="certificat-header">
                    <img src="assets/img/logo-commune.png" alt="Logo">
                    <div>
                        <h1>RÉPUBLIQUE DU BÉNIN</h1>
                        <h2>COMMUNE DE PORTO-NOVO</h2>
                        <p>Fraternité - Justice - Travail</p>
                    </div>
                </header>

                <div class="certificat-title">
                    <h3>CERTIFICAT DE NON-APPARTENANCE</h3>
                </div>

                <div class="certificat-body">
                    <p class="intro">
                        Le Maire de la Commune de Porto-Novo soussigné certifie que :
                    </p>

                    <p class="beneficiaire">
                        <strong>${props.Proprio || 'Le demandeur'}</strong>
                    </p>

                    <p>
                        N'est pas inscrit sur la liste des propriétaires de terrains domaniaux 
                        de la Commune de Porto-Novo.
                    </p>

                    <p>
                        Ce certificat est délivré pour faire valoir ce que de droit.
                    </p>
                </div>

                <footer class="certificat-footer">
                    <div class="date">
                        <p>Porto-Novo, le ${date}</p>
                    </div>
                    <div class="signature">
                        <p>Le Maire</p>
                        <p class="signature-line">_____________________</p>
                    </div>
                    <div class="cachet">
                        <div class="cachet-circle">CACHET</div>
                    </div>
                </footer>
            </div>
        `;
    }

    /**
     * Imprime la fiche
     */
    printFiche(feature) {
        const content = this.generateFicheParcelle(feature);
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Fiche Parcelle - ${feature.properties.ID}</title>
                <link rel="stylesheet" href="style/portail.css">
                <style>
                    body { padding: 20px; }
                    .fiche-parcelle {
                        max-width: 800px;
                        margin: 0 auto;
                        background: white;
                        padding: 40px;
                        border: 2px solid #2c3e50;
                    }
                    @media print {
                        body { padding: 0; }
                    }
                </style>
            </head>
            <body>
                ${content}
            </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    }

    /**
     * Exporte en PDF (via html2pdf)
     */
    async exportPDF(feature, type = 'fiche') {
        const content = type === 'fiche' 
            ? this.generateFicheParcelle(feature)
            : this.generateCertificatNonAppartenance(feature);

        // Utiliser html2pdf si disponible
        if (typeof html2pdf !== 'undefined') {
            const element = document.createElement('div');
            element.innerHTML = content;
            document.body.appendChild(element);

            const opt = {
                margin: 10,
                filename: `${type}_${feature.properties.ID}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2 },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            await html2pdf().set(opt).from(element).save();
            element.remove();
        } else {
            // Fallback: impression
            this.printFiche(feature);
        }
    }
}