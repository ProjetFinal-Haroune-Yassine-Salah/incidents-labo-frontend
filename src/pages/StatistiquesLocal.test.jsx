import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import StatistiquesLocal from './StatistiquesLocal';

const LOCAUX_EXEMPLE = [
  { id: 1, nom: 'S-021', batiment: 'Sciences' },
  { id: 2, nom: 'R-105Lab', batiment: 'Principal' },
];

describe('StatistiquesLocal', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('affiche etat vide puis charge les statistiques lors de la selection', async () => {
    vi.spyOn(api, 'listerLocaux').mockResolvedValue(LOCAUX_EXEMPLE);
    vi.spyOn(api, 'statistiquesLocal').mockResolvedValue({
      incidentsOuverts: 4,
      tempsMoyenResolutionHeures: 0.5,
      posteLePlusSignale: { numero: 'Poste 7', nombreIncidents: 3 },
    });

    render(
      <MemoryRouter initialEntries={['/statistiques']}>
        <StatistiquesLocal />
      </MemoryRouter>,
    );

    expect(screen.getByText('Aucun local sélectionné')).toBeTruthy();
    expect(await screen.findByText('S-021 · Sciences')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Local'), { target: { value: '1' } });

    expect(await screen.findByText('4')).toBeTruthy();
    expect(screen.getByText('30 min')).toBeTruthy();
    expect(screen.getByText('Poste 7')).toBeTruthy();
    expect(screen.getByText('3 incident(s) signalé(s) sur ce poste.')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Local'), { target: { value: '' } });
    expect(await screen.findByText('Aucun local sélectionné')).toBeTruthy();
  });

  it('formate duree nulle, zero ou en heures et gere absence de poste signale', async () => {
    vi.spyOn(api, 'listerLocaux').mockResolvedValue(LOCAUX_EXEMPLE);
    vi.spyOn(api, 'statistiquesLocal')
      .mockResolvedValueOnce({
        incidentsOuverts: 0,
        tempsMoyenResolutionHeures: 2.5,
        posteLePlusSignale: null,
      })
      .mockResolvedValueOnce({
        incidentsOuverts: 0,
        tempsMoyenResolutionHeures: 0,
        posteLePlusSignale: null,
      })
      .mockResolvedValueOnce({
        incidentsOuverts: 1,
        tempsMoyenResolutionHeures: null,
        posteLePlusSignale: null,
      });

    render(
      <MemoryRouter initialEntries={['/statistiques?localId=2']}>
        <StatistiquesLocal />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/2[,.]5\s*h/)).toBeTruthy();
    expect(screen.getByText('Aucun incident enregistré pour ce local.')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Local'), { target: { value: '1' } });
    expect(await screen.findByText('0 h')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Local'), { target: { value: '2' } });
    expect(await screen.findAllByText('—')).toHaveLength(2);
  });

  it('affiche une erreur quand API statistiques echoue', async () => {
    vi.spyOn(api, 'listerLocaux').mockResolvedValue(LOCAUX_EXEMPLE);
    vi.spyOn(api, 'statistiquesLocal').mockRejectedValue(new Error('Endpoint indisponible'));

    render(
      <MemoryRouter initialEntries={['/statistiques?localId=1']}>
        <StatistiquesLocal />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Endpoint indisponible')).toBeTruthy();
  });
});
