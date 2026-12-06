export default function Chargement({ message = 'Chargement des données…' }) {
  return (
    <div className="etat etat--chargement" role="status">
      <span className="etat__animation" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

export function MessageErreur({ message, onReessayer }) {
  return (
    <div className="etat etat--erreur" role="alert">
      <strong>Impossible de charger cette vue</strong>
      <p>{message}</p>
      {onReessayer && (
        <button type="button" className="bouton" onClick={onReessayer}>
          Réessayer
        </button>
      )}
    </div>
  );
}

export function EtatVide({ titre = 'Aucun résultat', message }) {
  return (
    <div className="etat etat--vide">
      <strong>{titre}</strong>
      {message && <p>{message}</p>}
    </div>
  );
}
