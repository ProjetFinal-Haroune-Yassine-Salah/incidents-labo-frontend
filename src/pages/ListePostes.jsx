import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { BadgeEtatPoste } from '../components/Badges';
import EntetePage from '../components/EntetePage';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import { IconeAjouter, IconeFleche, IconePoste, IconeRetour, IconeStatistiques } from '../components/Icones';

export default function ListePostes() {
  const { localId } = useParams();
  const [local, setLocal] = useState(null);
  const [postes, setPostes] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    Promise.all([api.trouverLocal(localId), api.listerPostes(localId)])
      .then(([localCharge, postesCharges]) => {
        setLocal(localCharge);
        setPostes(postesCharges);
      })
      .catch((e) => setErreur(e.message));
  }, [localId]);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!postes || !local) return <Chargement />;

  const enService = postes.filter((poste) => poste.etat !== 'HORS_SERVICE').length;

  return (
    <section>
      <EntetePage
        retour={
          <Link to="/" className="lien-retour">
            <IconeRetour taille={16} /> Retour aux locaux
          </Link>
        }
        titre={`Postes — ${local.nom}`}
        sousTitre={`${local.batiment} · ${enService}/${postes.length} poste(s) en service`}
        actions={
          <Link to={`/statistiques?localId=${local.id}`} className="bouton">
            <IconeStatistiques />
            Statistiques du local
          </Link>
        }
      />

      {postes.length === 0 ? (
        <p className="etat-info">Aucun poste enregistré pour ce local.</p>
      ) : (
        <ul className="grille-cartes">
          {postes.map((poste) => (
            <li key={poste.id} className="carte carte--poste">
              <div className="carte__haut">
                <span className="carte__icone"><IconePoste /></span>
                <BadgeEtatPoste etat={poste.etat} />
              </div>
              <h2>{poste.numero}</h2>
              <Link
                to={`/incidents/nouveau?posteId=${poste.id}`}
                className="carte__lien carte__lien--neutre"
              >
                Signaler un problème <IconeFleche taille={16} />
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="panneau-action">
        <div>
          <strong>Un autre poste pose problème ?</strong>
          <p>Vous pouvez signaler un incident sans passer par la liste des postes.</p>
        </div>
        <Link to="/incidents/nouveau" className="bouton bouton--principal">
          <IconeAjouter />
          Nouveau signalement
        </Link>
      </div>
    </section>
  );
}
