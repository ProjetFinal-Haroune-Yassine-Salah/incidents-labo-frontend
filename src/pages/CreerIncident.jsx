import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import EntetePage from '../components/EntetePage';
import { MessageErreur } from '../components/EtatsAffichage';
import { IconeAjouter, IconeHorloge, IconeRetour } from '../components/Icones';

export default function CreerIncident() {
  const navigate = useNavigate();
  const [parametres] = useSearchParams();
  const [postes, setPostes] = useState([]);
  const [locaux, setLocaux] = useState([]);
  const [description, setDescription] = useState('');
  const [priorite, setPriorite] = useState('MOYENNE');
  const [posteId, setPosteId] = useState(parametres.get('posteId') || '');
  const [technicienAssigne, setTechnicienAssigne] = useState('');
  const [erreur, setErreur] = useState(null);
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    let actif = true;
    Promise.all([api.listerPostes(), api.listerLocaux()])
      .then(([postesCharges, locauxCharges]) => {
        if (!actif) return;
        setPostes(postesCharges);
        setLocaux(locauxCharges);
      })
      .catch((e) => {
        if (actif) setErreur(e.message);
      });
    return () => {
      actif = false;
    };
  }, []);

  async function soumettre(evenement) {
    evenement.preventDefault();
    setErreur(null);
    if (!posteId) {
      setErreur('Veuillez sélectionner un poste.');
      return;
    }
    setEnCours(true);
    try {
      const incident = await api.creerIncident({
        description,
        priorite,
        posteId: Number(posteId),
        technicienAssigne: technicienAssigne || null,
      });
      await navigate(`/incidents/${incident.id}`);
    } catch (e) {
      setErreur(e.message);
    } finally {
      setEnCours(false);
    }
  }

  const locauxParId = Object.fromEntries(locaux.map((l) => [l.id, l.nom]));
  const posteSelectionne = postes.find((p) => String(p.id) === String(posteId));
  const posteEstHorsService = posteSelectionne?.etat === 'HORS_SERVICE';

  return (
    <section>
      <EntetePage
        retour={
          <Link to="/incidents" className="lien-retour">
            <IconeRetour taille={16} /> Retour aux incidents
          </Link>
        }
        titre="Signaler un incident"
        sousTitre="Décrivez le problème rencontré sur un poste du département."
      />

      <div className="grille-formulaire">
        <form className="panneau formulaire" onSubmit={soumettre}>
          <h2>Détails du signalement</h2>
          {erreur && <MessageErreur message={erreur} />}

          <label>
            Description du problème
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={5}
              placeholder="Ex. : l’écran reste noir au démarrage…"
            />
          </label>

          <div className="formulaire__rangee">
            <label>
              Poste concerné
              <select value={posteId} onChange={(e) => setPosteId(e.target.value)} required>
                <option value="">— Sélectionner un poste —</option>
                {postes.map((poste) => {
                  const nomLocal = locauxParId[poste.localId];
                  const libellePoste = nomLocal ? `${nomLocal} — ${poste.numero}` : poste.numero;
                  return (
                    <option key={poste.id} value={poste.id}>
                      {libellePoste} ({poste.etat})
                    </option>
                  );
                })}
              </select>
            </label>
            <label>
              Priorité
              <select value={priorite} onChange={(e) => setPriorite(e.target.value)}>
                <option value="HAUTE">Haute</option>
                <option value="MOYENNE">Moyenne</option>
                <option value="BASSE">Basse</option>
              </select>
            </label>
          </div>

          {posteEstHorsService && (
            <p className="alerte-poste" role="status">
              Attention : ce poste est déjà <strong>HORS_SERVICE</strong>.
            </p>
          )}

          <label>
            Technicien assigné (optionnel)
            <input
              type="text"
              value={technicienAssigne}
              onChange={(e) => setTechnicienAssigne(e.target.value)}
              placeholder="Nom du technicien"
            />
          </label>

          <button type="submit" className="bouton bouton--principal bouton--large" disabled={enCours}>
            <IconeAjouter />
            {enCours ? 'Envoi en cours…' : 'Envoyer le signalement'}
          </button>
        </form>

        <aside className="panneau panneau--conseils">
          <h2>Avant de signaler</h2>
          <ul className="liste-conseils">
            <li>Précisez le local et le numéro du poste concerné.</li>
            <li>Décrivez les symptômes observés et leur fréquence.</li>
            <li>Une priorité haute déclenche une prise en charge rapide.</li>
          </ul>
          <div className="conseil-note">
            <IconeHorloge />
            <p>Vous pourrez suivre et mettre à jour le statut depuis la fiche de l’incident.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
