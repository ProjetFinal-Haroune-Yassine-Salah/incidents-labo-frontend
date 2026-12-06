export default function EntetePage({ titre, sousTitre, actions, retour }) {
  return (
    <header className="entete-page">
      <div>
        {retour && <div className="entete-page__retour">{retour}</div>}
        <h1>{titre}</h1>
        {sousTitre && <p className="sous-titre">{sousTitre}</p>}
      </div>
      {actions && <div className="entete-page__actions">{actions}</div>}
    </header>
  );
}
