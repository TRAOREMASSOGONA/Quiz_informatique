"use strict";

// Clé utilisée pour enregistrer l'historique
const CLE_HISTORIQUE = "quiz_historique";

// 1. Enregistrer une tentative
export function enregistrerTentative(theme, score, total = 10) {

    // Récupérer les anciennes tentatives
    const historique = recupererHistorique();

    // Créer un objet représentant la nouvelle tentative
    const tentative = {
        id: Date.now(),
        theme: theme,
        score: score,
        total: total,
        date: new Date().toISOString()
    };

    // Ajouter la tentative à l'historique
    historique.push(tentative);

    try {
        // Sauvegarder le tableau dans le navigateur
        localStorage.setItem(
            CLE_HISTORIQUE,
            JSON.stringify(historique)
        );

        return true;

    } catch (erreur) {
        console.error("Impossible d'enregistrer la tentative :", erreur);
        return false;
    }
}


// 2. Récupérer l'historique
export function recupererHistorique() {

    try {
        const donnees = localStorage.getItem(CLE_HISTORIQUE);

        // Si aucun historique n'existe
        if (donnees === null) {
            return [];
        }

        const historique = JSON.parse(donnees);

        return Array.isArray(historique) ? historique : [];

    } catch (erreur) {
        console.error("Erreur lors de la récupération :", erreur);
        return [];
    }
}

// 3. Supprimer l'historique
export function supprimerHistorique() {

    localStorage.removeItem(CLE_HISTORIQUE);

}