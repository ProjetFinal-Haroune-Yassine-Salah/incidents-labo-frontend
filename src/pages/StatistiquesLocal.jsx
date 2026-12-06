import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import EntetePage from '../components/EntetePage';
import Chargement, { EtatVide, MessageErreur } from '../components/EtatsAffichage';
import {
  IconeHorloge,
  IconeIncidents,
  IconeLocaux,
  IconePoste,
  IconeRetour,
} from '../components/Icones';

function formaterDuree(heures) {
  if (heures === null || heures === undefined) return '—';
  const valeur = Number(heures);
  if (!Number.isFinite(valeur)) return '—';
  if (valeur === 0) return '0 h';
  if (valeur < 1) return `${Math.round(valeur * 60)} min`;
  return `${valeur.toLocaleString('fr-CA', { maximumFractionDigits: 1 })} h`;
}

export default function StatistiquesLocal() {
  const [parametres, setParametres] = useSearchParams();
  const localId = parametres.get('localId') || '';
  const [locaux, setLocaux] = useState([]);
  const [erreurLocaux, setErreurLocaux] = useState(null);
  const [resultat, setResultat] = useState(null);
  const [erreurStats, setErreurStats] = useState(null);

  useEffect(() => {
    api
      .listerLocaux()
      .then(setLocaux)
      .catch((e) => setErreurLocaux(e.message));
  }, []);

  useEffect(() => {
    if (!localId) return undefined;
    let actif = true;
    api
      .statistiquesLocal(localId)
      .then((donnees) => {
        if (actif) {
          setErreurStats(null);
          setResultat({ localId, donnees });
        }
      })
      .catch((e) => {
        if (actif) setErreurStats({ localId, message: e.message });
      });
    return () => {
      actif = false;
    };
  }, [localId]);

  const localSelectionne = useMemo(
    () => locaux.find((local) => String(local.id) === String(localId)) || null,
    [locaux, localId],
  );

  const statistiques = resultat?.localId === localId ? resultat.donnees : null;
  const erreur =
    (erreurStats?.localId === localId ? erreurStats.message : null) || erreurLocaux;
  const chargement = Boolean(localId) && !statistiques && !erreur;

  function changerLocal(valeur) {
    const nouveauxParametres = new URLSearchParams(parametres);
    if (valeur) nouveauxParametres.set('localId', valeur);
    else nouveauxParametres.delete('localId');
    setErreurStats(null);
    setResultat(null);
    setParametres(nouveauxParametres);
  }

  return (
    <section>
      <EntetePage
        retour={
          <Link to="/" className="lien-retour">
            <IconeRetour taille={16} /> Retour aux locaux
          </Link>
        }
        titre="Statistiques par local"
        sousTitre="Vue d’ensemble des incidents et de la charge de travail par laboratoire."
      />

      <div className="panneau-filtres">
        <div className="panneau-filtres__titre">
          <IconeLocaux />
          <span>Choisir un local</span>
        </div>
        <div className="champs-filtres champs-filtres--large">
          <label>
            Local
            <select value={localId} onChange={(e) => changerLocal(e.target.value)}>
              <option value="">— Sélectionner un local —</option>
              {locaux.map((local) => (
                <option key={local.id} value={local.id}>
                  {local.nom} · {local.batiment}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {!localId && !erreur && (
        <EtatVide
          titre="Aucun local sélectionné"
          message="Choisissez un local pour afficher ses statistiques."
        />
      )}

      {erreur && <MessageErreur message={erreur} />}

      {chargement && <Chargement message="Calcul des statistiques…" />}

      {localId && !chargement && !erreur && statistiques && (
        <>
          <p className="resultats-compteur">
            Données pour <strong>{localSelectionne?.nom || `Local #${localId}`}</strong>
          </p>
          <div className="grille-statistiques">
            <article className="carte-stat carte-stat--primaire">
              <span className="carte-stat__icone"><IconeIncidents /></span>
              <span className="carte-stat__valeur">{statistiques.incidentsOuverts}</span>
              <h2>Incidents ouverts</h2>
              <p>Signalements en attente de résolution dans ce local.</p>
            </article>
            <article className="carte-stat">
              <span className="carte-stat__icone"><IconeHorloge /></span>
              <span className="carte-stat__valeur">
                {formaterDuree(statistiques.tempsMoyenResolutionHeures)}
              </span>
              <h2>Temps moyen de résolution</h2>
              <p>Délai moyen entre le signalement et la clôture.</p>
            </article>
            <article className="carte-stat">
              <span className="carte-stat__icone"><IconePoste /></span>
              <span className="carte-stat__valeur carte-stat__valeur--texte">
                {statistiques.posteLePlusSignale?.numero || '—'}
              </span>
              <h2>Poste le plus signalé</h2>
              <p>
                {statistiques.posteLePlusSignale
                  ? `${statistiques.posteLePlusSignale.nombreIncidents} incident(s) signalé(s) sur ce poste.`
                  : 'Aucun incident enregistré pour ce local.'}
              </p>
            </article>
          </div>
        </>
      )}
    </section>
  );
}
