const BASE_URL = '/api';

async function lireCorpsTexteOuJson(reponse) {
  if (typeof reponse.text === 'function') {
    const texte = await reponse.text();
    if (!texte) return null;
    try {
      return JSON.parse(texte);
    } catch {
      return texte;
    }
  }
  return reponse.json();
}

async function extraireErreur(reponse) {
  let message = `Erreur ${reponse.status}`;
  try {
    const corps = await lireCorpsTexteOuJson(reponse);
    if (typeof corps === 'string') {
      if (!corps.includes('<')) message = corps;
    } else if (corps) {
      // Le backend Spring peut renvoyer { "erreur": "..." } ou { "message": "..." }.
      message = corps.erreur || corps.message || corps.error || message;
    }
  } catch {
    // Corps illisible : on conserve le message par défaut.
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

function construireRequete(filtres = {}) {
  const parametres = new URLSearchParams();
  Object.entries(filtres).forEach(([cle, valeur]) => {
    if (valeur !== null && valeur !== undefined && valeur !== '') {
      parametres.append(cle, valeur);
    }
  });
  const requete = parametres.toString();
  return requete ? `?${requete}` : '';
}

export const api = {
  // Locaux
  listerLocaux: () => appel('/locaux'),
  trouverLocal: (id) => appel(`/locaux/${id}`),
  statistiquesLocal: (id) => appel(`/locaux/${id}/statistiques`),

  // Postes
  listerPostes: (localId) => appel(localId ? `/postes?localId=${localId}` : '/postes'),
  trouverPoste: (id) => appel(`/postes/${id}`),

  // Incidents
  listerIncidents: (filtres = {}) => appel(`/incidents${construireRequete(filtres)}`),
  trouverIncident: (id) => appel(`/incidents/${id}`),
  // Historique horodaté des transitions de statut d'un incident (Feature #1)
  listerHistoriqueIncident: (id) => appel(`/incidents/${id}/historique`),
  creerIncident: (donnees) =>
    appel('/incidents', { method: 'POST', body: JSON.stringify(donnees) }),
  changerStatutIncident: (id, statut) =>
    appel(`/incidents/${id}/statut`, { method: 'PATCH', body: JSON.stringify({ statut }) }),
  assignerTechnicien: (id, technicien) =>
    appel(`/incidents/${id}/assigner`, { method: 'PATCH', body: JSON.stringify({ technicien }) }),
  // Lien et téléchargement du CSV (Feature #6)
  urlExportCsv: (filtres = {}) => `${BASE_URL}/incidents/export${construireRequete(filtres)}`,
  exporterIncidentsCsv: async (filtres = {}) => {
    const reponse = await fetch(api.urlExportCsv(filtres));
    if (!reponse.ok) {
      throw await extraireErreur(reponse);
    }
    return reponse.blob();
  },
};
