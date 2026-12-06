import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { BadgePriorite, BadgeStatut } from '../components/Badges';
import EntetePage from '../components/EntetePage';
import Chargement, { EtatVide, MessageErreur } from '../components/EtatsAffichage';
import { IconeAjouter, IconeFleche, IconeIncidents, IconeTelecharger } from '../components/Icones';
import { LIBELLES_PRIORITE, LIBELLES_STATUT } from '../libelles';

const STATUTS = Object.keys(LIBELLES_STATUT);
const PRIORITES = Object.keys(LIBELLES_PRIORITE);

export default function ListeIncidents() {
  const [incidents, setIncidents] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [erreurExport, setErreurExport] = useState(null);
  const [exportEnCours, setExportEnCours] = useState(false);
  const [filtreStatut, setFiltreStatut] = useState('TOUS');
  const [filtrePriorite, setFiltrePriorite] = useState('TOUTES');

  useEffect(() => {
    api
      .listerIncidents()
      .then(setIncidents)
      .catch((e) => setErreur(e.message));
  }, []);

  const incidentsFiltres = useMemo(() => {
    if (!incidents) return [];
    return incidents.filter((incident) => {
      const okStatut = filtreStatut === 'TOUS' || incident.statut === filtreStatut;
      const okPriorite = filtrePriorite === 'TOUTES' || incident.priorite === filtrePriorite;
      return okStatut && okPriorite;
    });
  }, [incidents, filtreStatut, filtrePriorite]);

  async function telechargerCsv() {
    setErreurExport(null);
    setExportEnCours(true);
    try {
      const blob = await api.exporterIncidentsCsv({
        statut: filtreStatut === 'TOUS' ? null : filtreStatut,
        priorite: filtrePriorite === 'TOUTES' ? null : filtrePriorite,
      });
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

  if (erreur) return <MessageErreur message={erreur} />;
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
          <IconeIncidents />
          <span>Filtres rapides</span>
        </div>
        <div className="champs-filtres">
          <label>
            Statut
            <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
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
            <select value={filtrePriorite} onChange={(e) => setFiltrePriorite(e.target.value)}>
              <option value="TOUTES">Toutes les priorités</option>
              {PRIORITES.map((priorite) => (
                <option key={priorite} value={priorite}>
                  {LIBELLES_PRIORITE[priorite]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="resultats-compteur">
        {incidentsFiltres.length} incident{incidentsFiltres.length > 1 ? 's' : ''} affiché
        {incidentsFiltres.length > 1 ? 's' : ''}
      </div>

      {incidentsFiltres.length === 0 ? (
        <EtatVide
          titre="Aucun incident"
          message="Aucun incident ne correspond aux filtres sélectionnés."
        />
      ) : (
        <ul className="liste-incidents">
          {incidentsFiltres.map((incident) => (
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
