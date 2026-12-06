import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { BadgePriorite, BadgeStatut } from '../components/Badges';
import EntetePage from '../components/EntetePage';
import Chargement, { EtatVide, MessageErreur } from '../components/EtatsAffichage';
import {
  IconeAjouter,
  IconeFiltrer,
  IconeFleche,
  IconeTelecharger,
} from '../components/Icones';
import { LIBELLES_PRIORITE, LIBELLES_STATUT } from '../libelles';

const STATUTS = Object.keys(LIBELLES_STATUT);
const PRIORITES = Object.keys(LIBELLES_PRIORITE);

const FILTRES_INITIAUX = {
  localId: '',
  dateDebut: '',
  dateFin: '',
  recherche: '',
  statut: 'TOUS',
  priorite: 'TOUTES',
};

export default function ListeIncidents() {
  const [incidents, setIncidents] = useState(null);
  const [locaux, setLocaux] = useState([]);
  const [filtres, setFiltres] = useState(FILTRES_INITIAUX);
  const [erreur, setErreur] = useState(null);
  const [erreurExport, setErreurExport] = useState(null);
  const [exportEnCours, setExportEnCours] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [tentative, setTentative] = useState(0);

  useEffect(() => {
    api
      .listerLocaux()
      .then(setLocaux)
      .catch((e) => setErreur(e.message));
  }, []);

  // Paramètres transmis à GET /api/incidents?... ; les valeurs « tous » sont omises.
  const filtresServeur = useMemo(
    () => ({
      localId: filtres.localId,
      dateDebut: filtres.dateDebut,
      dateFin: filtres.dateFin,
      recherche: filtres.recherche.trim(),
      statut: filtres.statut === 'TOUS' ? '' : filtres.statut,
      priorite: filtres.priorite === 'TOUTES' ? '' : filtres.priorite,
    }),
    [filtres],
  );

  useEffect(() => {
    let actif = true;
    const minuteur = setTimeout(() => {
      setChargement(true);
      setErreur(null);
      api
        .listerIncidents(filtresServeur)
        .then((donnees) => {
          if (actif) setIncidents(donnees);
        })
        .catch((e) => {
          if (actif) setErreur(e.message);
        })
        .finally(() => {
          if (actif) setChargement(false);
        });
    }, 200);
    return () => {
      actif = false;
      clearTimeout(minuteur);
    };
  }, [filtresServeur, tentative]);

  function mettreAJourFiltre(cle, valeur) {
    setFiltres((precedents) => ({ ...precedents, [cle]: valeur }));
  }

  function reinitialiser() {
    setFiltres(FILTRES_INITIAUX);
  }

  async function telechargerCsv() {
    setErreurExport(null);
    setExportEnCours(true);
    try {
      const blob = await api.exporterIncidentsCsv(filtresServeur);
      const url = URL.createObjectURL(blob);
      const lien = document.createElement('a');
      lien.href = url;
      lien.download = 'incidents.csv';
      document.body.appendChild(lien);
      lien.click();
      lien.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      setErreurExport(e.message);
    } finally {
      setExportEnCours(false);
    }
  }

  const filtresActifs = Object.keys(FILTRES_INITIAUX).some(
    (cle) => filtres[cle] !== FILTRES_INITIAUX[cle],
  );

  if (erreur && !incidents) {
    return (
      <MessageErreur
        message={erreur}
        onReessayer={() => setTentative((valeur) => valeur + 1)}
      />
    );
  }
  if (!incidents) return <Chargement />;

  return (
    <section>
      <EntetePage
        titre="Incidents"
        sousTitre="Suivez les signalements du signalement initial jusqu’à la clôture."
        actions={
          <>
            <button
              type="button"
              className="bouton"
              onClick={telechargerCsv}
              disabled={exportEnCours}
            >
              <IconeTelecharger taille={18} />
              {exportEnCours ? 'Export…' : 'Exporter en CSV'}
            </button>
            <Link to="/incidents/nouveau" className="bouton bouton--principal">
              <IconeAjouter />
              Signaler un incident
            </Link>
          </>
        }
      />

      {erreurExport && <MessageErreur message={erreurExport} />}

      <div className="panneau-filtres">
        <div className="panneau-filtres__titre">
          <IconeFiltrer />
          <span>Filtres avancés</span>
          {filtresActifs && (
            <button type="button" className="bouton--texte" onClick={reinitialiser}>
              Réinitialiser
            </button>
          )}
        </div>
        <div className="champs-filtres">
          <label>
            Recherche
            <input
              type="search"
              value={filtres.recherche}
              onChange={(e) => mettreAJourFiltre('recherche', e.target.value)}
              placeholder="Description ou technicien"
            />
          </label>
          <label>
            Local
            <select
              value={filtres.localId}
              onChange={(e) => mettreAJourFiltre('localId', e.target.value)}
            >
              <option value="">Tous les locaux</option>
              {locaux.map((local) => (
                <option key={local.id} value={local.id}>
                  {local.nom} · {local.batiment}
                </option>
              ))}
            </select>
          </label>
          <label>
            Statut
            <select
              value={filtres.statut}
              onChange={(e) => mettreAJourFiltre('statut', e.target.value)}
            >
              <option value="TOUS">Tous les statuts</option>
              {STATUTS.map((statut) => (
                <option key={statut} value={statut}>
                  {LIBELLES_STATUT[statut]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Priorité
            <select
              value={filtres.priorite}
              onChange={(e) => mettreAJourFiltre('priorite', e.target.value)}
            >
              <option value="TOUTES">Toutes les priorités</option>
              {PRIORITES.map((priorite) => (
                <option key={priorite} value={priorite}>
                  {LIBELLES_PRIORITE[priorite]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Signalé à partir du
            <input
              type="date"
              value={filtres.dateDebut}
              max={filtres.dateFin || undefined}
              onChange={(e) => mettreAJourFiltre('dateDebut', e.target.value)}
            />
          </label>
          <label>
            Signalé jusqu’au
            <input
              type="date"
              value={filtres.dateFin}
              min={filtres.dateDebut || undefined}
              onChange={(e) => mettreAJourFiltre('dateFin', e.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="resultats-compteur">
        {incidents.length} incident{incidents.length > 1 ? 's' : ''} affiché
        {incidents.length > 1 ? 's' : ''}
        {chargement && <span className="resultats-compteur__maj"> · mise à jour…</span>}
        {erreur && <span className="resultats-compteur__erreur"> · {erreur}</span>}
      </div>

      {incidents.length === 0 ? (
        <EtatVide
          titre="Aucun incident"
          message="Aucun incident ne correspond aux filtres sélectionnés."
        />
      ) : (
        <ul className="liste-incidents">
          {incidents.map((incident) => (
            <li key={incident.id} className="ligne-incident">
              <Link to={`/incidents/${incident.id}`} className="ligne-incident__lien">
                <span className="ligne-incident__id">#{incident.id}</span>
                <span className="ligne-incident__description">{incident.description}</span>
                <span className="ligne-incident__badges">
                  <BadgePriorite priorite={incident.priorite} />
                  <BadgeStatut statut={incident.statut} />
                </span>
                <IconeFleche taille={18} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
