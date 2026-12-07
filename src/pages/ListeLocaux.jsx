import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import EntetePage from '../components/EntetePage';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import { IconeAjouter, IconeFleche, IconeLocaux, IconeStatistiques } from '../components/Icones';

export default function ListeLocaux() {
  const [locaux, setLocaux] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    api
      .listerLocaux()
      .then(setLocaux)
      .catch((e) => setErreur(e.message));
  }, []);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!locaux) return <Chargement />;

  return (
    <section>
      <EntetePage
        titre="Locaux"
        sousTitre="Choisissez un local pour examiner ses postes ou consulter ses statistiques."
        actions={
          <Link to="/incidents/nouveau" className="bouton bouton--principal">
            <IconeAjouter />
            Signaler un incident
          </Link>
        }
      />

      <div className="panneau-intro">
        <span className="panneau-intro__icone"><IconeLocaux /></span>
        <div>
          <strong>
            {locaux.length} {locaux.length > 1 ? 'locaux suivis' : 'local suivi'}
          </strong>
          <p>Chaque carte donne accès aux postes du local et à son tableau de bord d’incidents.</p>
        </div>
      </div>

      <ul className="grille-cartes">
        {locaux.map((local) => (
          <li key={local.id} className="carte carte--local">
            <Link to={`/locaux/${local.id}/postes`} className="carte__corps">
              <span className="carte__icone"><IconeLocaux /></span>
              <h2>{local.nom}</h2>
              <p className="carte__meta">{local.batiment}</p>
              <span className="carte__lien">
                Voir les postes <IconeFleche taille={16} />
              </span>
            </Link>
            <Link to={`/statistiques?localId=${local.id}`} className="carte__action-secondaire">
              <IconeStatistiques taille={16} />
              Statistiques
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
