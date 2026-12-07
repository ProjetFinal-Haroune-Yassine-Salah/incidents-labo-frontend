import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { BadgeEtatPoste, BadgePriorite, BadgeStatut } from '../components/Badges';
import EntetePage from '../components/EntetePage';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import HistoriqueStatuts from '../components/HistoriqueStatuts';
import { IconeHorloge, IconePoste, IconeRetour } from '../components/Icones';

const STATUTS = ['OUVERT', 'ASSIGNE', 'EN_COURS', 'RESOLU', 'FERME'];

export default function DetailIncident() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [poste, setPoste] = useState(null);
  const [historique, setHistorique] = useState([]);
  const [erreur, setErreur] = useState(null);
  const [erreurAction, setErreurAction] = useState(null);
  const [miseAJour, setMiseAJour] = useState(false);

  const charger = useCallback(() => {
    api
      .trouverIncident(id)
      .then((incidentCharge) =>
        Promise.all([
          api.trouverPoste(incidentCharge.posteId),
          api.listerHistoriqueIncident(id),
        ]).then(([posteCharge, historiqueCharge]) => ({
          incidentCharge,
          posteCharge,
          historiqueCharge,
        })),
      )
      .then(({ incidentCharge, posteCharge, historiqueCharge }) => {
        setErreur(null);
        setIncident(incidentCharge);
        setPoste(posteCharge);
        setHistorique(historiqueCharge);
      })
      .catch((e) => setErreur(e.message));
  }, [id]);

  useEffect(() => {
    charger();
  }, [charger]);

  async function changerStatut(nouveauStatut) {
    setErreurAction(null);
    setMiseAJour(true);
    try {
      const resultat = await api.changerStatutIncident(id, nouveauStatut);
      setIncident(resultat);
      const historiqueAJour = await api.listerHistoriqueIncident(id);
      setHistorique(historiqueAJour);
    } catch (e) {
      setErreurAction(e.message);
    } finally {
      setMiseAJour(false);
    }
  }

  if (erreur && !incident) {
    return (
      <MessageErreur
        message={erreur}
        onReessayer={() => {
          setErreur(null);
          charger();
        }}
      />
    );
  }
  if (!incident) return <Chargement />;

  const estFerme = incident.statut === 'FERME';
  const posteEstHorsService = poste?.etat === 'HORS_SERVICE';

  return (
    <section>
      <EntetePage
        retour={
          <Link to="/incidents" className="lien-retour">
            <IconeRetour taille={16} /> Retour aux incidents
          </Link>
        }
        titre={`Incident #${incident.id}`}
        sousTitre={incident.description}
        actions={<BadgeStatut statut={incident.statut} />}
      />

      {posteEstHorsService && (
        <p className="alerte-poste" role="status">
          Ce poste est actuellement <strong>HORS_SERVICE</strong> (basculement automatique si le seuil
          d’incidents de priorité HAUTE est atteint).
        </p>
      )}

      <div className="grille-detail">
        <div className="panneau">
          <h2>Fiche de l’incident</h2>
          <dl className="fiche-details">
            <dt>Priorité</dt>
            <dd><BadgePriorite priorite={incident.priorite} /></dd>
            <dt>Statut</dt>
            <dd><BadgeStatut statut={incident.statut} /></dd>
            <dt>Poste</dt>
            <dd>
              <span className="valeur-avec-icone">
                <IconePoste taille={16} />
                {poste ? `${poste.numero} — ` : ''}
                {poste ? <BadgeEtatPoste etat={poste.etat} /> : 'Poste introuvable'}
              </span>
            </dd>
            <dt>Signalé le</dt>
            <dd>
              <span className="valeur-avec-icone">
                <IconeHorloge taille={16} />
                {new Date(incident.dateSignalement).toLocaleString('fr-CA')}
              </span>
            </dd>
            <dt>Technicien assigné</dt>
            <dd>{incident.technicienAssigne || 'Aucun'}</dd>
          </dl>
        </div>

        <div className="panneau panneau--actions">
          <h2>Changer le statut</h2>
          <p className="sous-titre">La transition est enregistrée par l’API.</p>
          {erreurAction && <p className="resultats-compteur__erreur" role="alert">{erreurAction}</p>}
          <div className="actions-statut">
            {STATUTS.map((statut) => (
              <button
                key={statut}
                type="button"
                className={`bouton${statut === incident.statut ? ' bouton--actif' : ''}`}
                disabled={statut === incident.statut || estFerme || miseAJour}
                onClick={() => changerStatut(statut)}
              >
                {statut}
              </button>
            ))}
          </div>
          {estFerme && (
            <p className="etat-info">Incident fermé : le statut ne peut plus être modifié.</p>
          )}
        </div>
      </div>

      <HistoriqueStatuts historique={historique} />
    </section>
  );
}
