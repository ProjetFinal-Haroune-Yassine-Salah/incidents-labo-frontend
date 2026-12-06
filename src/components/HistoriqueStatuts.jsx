function formaterDate(dateIso) {
  return new Date(dateIso).toLocaleString('fr-CA');
}

/** Affiche la liste chronologique des changements de statut d'un incident. */
export default function HistoriqueStatuts({ historique }) {
  return (
    <div className="section-historique">
      <h2>Historique des statuts</h2>
      {historique.length === 0 ? (
        <p className="etat-info">Aucune transition enregistrée.</p>
      ) : (
        <ul className="chronologie-statuts">
          {historique.map((entree, index) => (
            <li key={`${entree.dateChangement}-${index}`} className="chronologie-statuts__item">
              <span className="chronologie-statuts__transition">
                {entree.statutPrecedent ? `${entree.statutPrecedent} → ` : 'Création → '}
                <strong>{entree.nouveauStatut}</strong>
              </span>
              <span className="chronologie-statuts__date">{formaterDate(entree.dateChangement)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
