import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import HistoriqueStatuts from '../components/HistoriqueStatuts';

const STATUTS = ['OUVERT', 'ASSIGNE', 'EN_COURS', 'RESOLU', 'FERME'];

export default function DetailIncident() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [poste, setPoste] = useState(null);
  const [historique, setHistorique] = useState([]);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    let annule = false;

    async function chargerDonnees() {
      try {
        const incidentCharge = await api.trouverIncident(id);
        const [posteCharge, historiqueCharge] = await Promise.all([
          api.trouverPoste(incidentCharge.posteId),
          api.listerHistoriqueIncident(id),
        ]);
        if (!annule) {
          setIncident(incidentCharge);
          setPoste(posteCharge);
          setHistorique(historiqueCharge);
        }
      } catch (e) {
        if (!annule) setErreur(e.message);
      }
    }

    chargerDonnees();
    return () => {
      annule = true;
    };
  }, [id]);

  async function changerStatut(nouveauStatut) {
    setErreur(null);
    try {
      const miseAJour = await api.changerStatutIncident(id, nouveauStatut);
      const historiqueAJour = await api.listerHistoriqueIncident(id);
      setIncident(miseAJour);
      setHistorique(historiqueAJour);
    } catch (e) {
      setErreur(e.message);
    }
  }

  if (erreur && !incident) return <MessageErreur message={erreur} />;
  if (!incident) return <Chargement />;

  const estFerme = incident.statut === 'FERME';
  const posteEstHorsService = poste?.etat === 'HORS_SERVICE';

  return (
    <section>
      <Link to="/incidents" className="lien-retour">
        ← Retour aux incidents
      </Link>
      <h1>Incident #{incident.id}</h1>
      {erreur && <MessageErreur message={erreur} />}
      <p className="description-incident">{incident.description}</p>

      {posteEstHorsService && (
        <p className="alerte-poste" role="status">
          Ce poste est actuellement <strong>HORS_SERVICE</strong> (basculement automatique si le seuil
          d’incidents de priorité HAUTE est atteint).
        </p>
      )}

      <dl className="fiche-details">
        <dt>Priorité</dt>
        <dd>{incident.priorite}</dd>
        <dt>Statut</dt>
        <dd>{incident.statut}</dd>
        <dt>Poste</dt>
        <dd>
          {poste ? (
            <>
              {poste.numero}{' '}
              <span className={`badge badge--${posteEstHorsService ? 'danger' : 'succes'}`}>
                {poste.etat}
              </span>
            </>
          ) : (
            '—'
          )}
        </dd>
        <dt>Signalé le</dt>
        <dd>{new Date(incident.dateSignalement).toLocaleString('fr-CA')}</dd>
        <dt>Technicien assigné</dt>
        <dd>{incident.technicienAssigne || 'Aucun'}</dd>
      </dl>

      <div className="actions-statut">
        <p>Changer le statut :</p>
        {STATUTS.map((statut) => (
          <button
            key={statut}
            className="bouton"
            disabled={statut === incident.statut || estFerme}
            onClick={() => changerStatut(statut)}
          >
            {statut}
          </button>
        ))}
      </div>
      {estFerme && (
        <p className="etat-info">Incident fermé : le statut ne peut plus être modifié.</p>
      )}

      <HistoriqueStatuts historique={historique} />
    </section>
  );
}
