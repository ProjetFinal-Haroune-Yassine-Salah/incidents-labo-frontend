import { LIBELLES_PRIORITE, LIBELLES_STATUT } from '../libelles';

export function BadgeStatut({ statut }) {
  return <span className={`badge badge--statut-${statut?.toLowerCase()}`}>{LIBELLES_STATUT[statut] || statut}</span>;
}

export function BadgePriorite({ priorite }) {
  return (
    <span className={`badge badge--priorite-${priorite?.toLowerCase()}`}>
      {LIBELLES_PRIORITE[priorite] || priorite}
    </span>
  );
}

export function BadgeEtatPoste({ etat }) {
  const horsService = etat === 'HORS_SERVICE';
  return <span className={`badge ${horsService ? 'badge--danger' : 'badge--succes'}`}>{etat}</span>;
}
