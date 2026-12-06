import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BadgeEtatPoste, BadgePriorite, BadgeStatut } from './Badges';
import EntetePage from './EntetePage';
import Chargement, { EtatVide, MessageErreur } from './EtatsAffichage';
import HistoriqueStatuts from './HistoriqueStatuts';
import {
  IconeAjouter,
  IconeFiltrer,
  IconeFleche,
  IconeHorloge,
  IconeIncidents,
  IconeLocaux,
  IconePoste,
  IconePulse,
  IconeRecherche,
  IconeRetour,
  IconeStatistiques,
  IconeTelecharger,
} from './Icones';

describe('Composants UI LaboPulse', () => {
  afterEach(() => {
    cleanup();
  });

  it('rend les badges avec les libelles attendus', () => {
    render(
      <div>
        <BadgeStatut statut="EN_COURS" />
        <BadgeStatut statut="INCONNU" />
        <BadgePriorite priorite="HAUTE" />
        <BadgePriorite priorite="AUTRE" />
        <BadgeEtatPoste etat="FONCTIONNEL" />
        <BadgeEtatPoste etat="HORS_SERVICE" />
      </div>,
    );

    expect(screen.getByText('En cours')).toBeTruthy();
    expect(screen.getByText('INCONNU')).toBeTruthy();
    expect(screen.getByText('Haute')).toBeTruthy();
    expect(screen.getByText('AUTRE')).toBeTruthy();
    expect(screen.getByText('FONCTIONNEL').className).toContain('badge--succes');
    expect(screen.getByText('HORS_SERVICE').className).toContain('badge--danger');
  });

  it('rend EntetePage avec retour, sous-titre et actions', () => {
    render(
      <EntetePage
        retour={<a href="/locaux">Retour</a>}
        titre="Incidents"
        sousTitre="Liste des signalements"
        actions={<button type="button">Action</button>}
      />,
    );

    expect(screen.getByText('Retour')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Incidents' })).toBeTruthy();
    expect(screen.getByText('Liste des signalements')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Action' })).toBeTruthy();
  });

  it('rend les etats Chargement, MessageErreur avec relance et EtatVide', () => {
    const onReessayer = vi.fn();
    render(
      <div>
        <Chargement message="Patientez…" />
        <MessageErreur message="Erreur réseau" onReessayer={onReessayer} />
        <EtatVide titre="Rien ici" message="Aucun élément" />
      </div>,
    );

    expect(screen.getByText('Patientez…')).toBeTruthy();
    expect(screen.getByText('Erreur réseau')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(onReessayer).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Rien ici')).toBeTruthy();
    expect(screen.getByText('Aucun élément')).toBeTruthy();
  });

  it('rend HistoriqueStatuts vide puis avec transitions', () => {
    const { rerender } = render(<HistoriqueStatuts />);
    expect(screen.getByText('Aucune transition enregistrée.')).toBeTruthy();

    rerender(
      <HistoriqueStatuts
        historique={[
          { statutPrecedent: null, nouveauStatut: 'OUVERT', dateChangement: '2026-12-01T10:00:00Z' },
          { statutPrecedent: 'OUVERT', nouveauStatut: 'ASSIGNE', dateChangement: '2026-12-01T11:00:00Z' },
        ]}
      />,
    );

    expect(screen.getByText('Création')).toBeTruthy();
    expect(screen.getAllByText('Ouvert').length).toBe(2);
    expect(screen.getByText('Assigné')).toBeTruthy();
  });

  it('rend toutes les icones SVG sans erreur', () => {
    const { container } = render(
      <div>
        <IconeLocaux />
        <IconeIncidents />
        <IconeStatistiques />
        <IconeAjouter />
        <IconeFleche />
        <IconeRetour />
        <IconeRecherche />
        <IconeFiltrer />
        <IconePulse />
        <IconeHorloge />
        <IconePoste />
        <IconeTelecharger />
      </div>,
    );
    expect(container.querySelectorAll('svg').length).toBe(12);
  });
});
