const BASE_URL = '/api';

async function extraireErreur(reponse) {
  let message = `Erreur ${reponse.status}`;
  try {
    const corps = await reponse.json();
    message = corps.message || message;
  } catch {
    // Le corps n'était pas du JSON, on garde le message par défaut.
  }
  return new Error(message);
}

async function traiterReponse(reponse) {
  if (!reponse.ok) {
    throw await extraireErreur(reponse);
  }
  if (reponse.status === 204) {
    return null;
  }
  return reponse.json();
}

async function appel(chemin, options = {}) {
  const reponse = await fetch(`${BASE_URL}${chemin}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  return traiterReponse(reponse);
}

export const api = {
  // Locaux
  listerLocaux: () => appel('/locaux'),
  trouverLocal: (id) => appel(`/locaux/${id}`),

  // Postes
  listerPostes: (localId) => appel(localId ? `/postes?localId=${localId}` : '/postes'),
  trouverPoste: (id) => appel(`/postes/${id}`),

  // Incidents
  listerIncidents: () => appel('/incidents'),
  trouverIncident: (id) => appel(`/incidents/${id}`),
  // Historique horodaté des transitions de statut d'un incident (Feature #1)
  listerHistoriqueIncident: (id) => appel(`/incidents/${id}/historique`),
  creerIncident: (donnees) =>
    appel('/incidents', { method: 'POST', body: JSON.stringify(donnees) }),
  changerStatutIncident: (id, statut) =>
    appel(`/incidents/${id}/statut`, { method: 'PATCH', body: JSON.stringify({ statut }) }),
  assignerTechnicien: (id, technicien) =>
    appel(`/incidents/${id}/assigner`, { method: 'PATCH', body: JSON.stringify({ technicien }) }),
  // Lien de téléchargement du CSV (Feature 6)
  urlExportCsv: (filtres = {}) => {
    const params = new URLSearchParams();
    Object.entries(filtres).forEach(([cle, valeur]) => {
      if (valeur !== null && valeur !== undefined && valeur !== '') {
        params.append(cle, valeur);
      }
    });
    const requete = params.toString();
    return `${BASE_URL}/incidents/export${requete ? `?${requete}` : ''}`;
  },
  exporterIncidentsCsv: async (filtres = {}) => {
    const reponse = await fetch(api.urlExportCsv(filtres));
    if (!reponse.ok) {
      throw await extraireErreur(reponse);
    }
    return reponse.blob();
  },
};
