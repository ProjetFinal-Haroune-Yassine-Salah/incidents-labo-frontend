import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import ListeLocaux from './ListeLocaux';
import ListePostes from './ListePostes';

describe('ListeLocaux et ListePostes', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('affiche la liste des locaux avec le compteur adapte', async () => {
    vi.spyOn(api, 'listerLocaux').mockResolvedValue([
      { id: 1, nom: 'S-021', batiment: 'Sciences' },
      { id: 2, nom: 'R-105Lab', batiment: 'Principal' },
    ]);

    render(
      <MemoryRouter>
        <ListeLocaux />
      </MemoryRouter>,
    );

    expect(screen.getByText('Chargement des données…')).toBeTruthy();
    expect(await screen.findByText('2 locaux suivis')).toBeTruthy();
    expect(screen.getByText('S-021')).toBeTruthy();
    expect(screen.getByText('R-105Lab')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Statistiques' })[0].getAttribute('href')).toBe(
      '/statistiques?localId=1',
    );
  });

  it('affiche un message erreur quand le chargement des locaux echoue', async () => {
    vi.spyOn(api, 'listerLocaux').mockRejectedValue(new Error('API inaccessible'));

    render(
      <MemoryRouter>
        <ListeLocaux />
      </MemoryRouter>,
    );

    expect(await screen.findByText('API inaccessible')).toBeTruthy();
  });

  it('affiche les postes sans doublon Poste et avec leur etat', async () => {
    vi.spyOn(api, 'trouverLocal').mockResolvedValue({
      id: 1,
      nom: 'S-021',
      batiment: 'Sciences',
    });
    vi.spyOn(api, 'listerPostes').mockResolvedValue([
      { id: 10, numero: 'Poste 1', etat: 'FONCTIONNEL' },
      { id: 11, numero: 'Poste 2', etat: 'HORS_SERVICE' },
    ]);

    render(
      <MemoryRouter initialEntries={['/locaux/1/postes']}>
        <Routes>
          <Route path="/locaux/:localId/postes" element={<ListePostes />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Postes — S-021')).toBeTruthy();
    expect(screen.getByText('Sciences · 1/2 poste(s) en service')).toBeTruthy();
    expect(screen.getByText('Poste 1')).toBeTruthy();
    expect(screen.queryByText('Poste Poste 1')).toBeNull();
    expect(screen.getByText('HORS_SERVICE')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Signaler un problème' })[0].getAttribute('href')).toBe(
      '/incidents/nouveau?posteId=10',
    );
    expect(screen.getByRole('link', { name: 'Statistiques du local' }).getAttribute('href')).toBe(
      '/statistiques?localId=1',
    );
  });

  it('affiche etat vide ou erreur pour les postes', async () => {
    vi.spyOn(api, 'trouverLocal').mockResolvedValue({ id: 2, nom: 'S-028', batiment: 'Sciences' });
    vi.spyOn(api, 'listerPostes').mockResolvedValue([]);

    render(
      <MemoryRouter initialEntries={['/locaux/2/postes']}>
        <Routes>
          <Route path="/locaux/:localId/postes" element={<ListePostes />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Aucun poste enregistré pour ce local.')).toBeTruthy();

    cleanup();
    vi.spyOn(api, 'trouverLocal').mockRejectedValue(new Error('Local introuvable'));
    render(
      <MemoryRouter initialEntries={['/locaux/99/postes']}>
        <Routes>
          <Route path="/locaux/:localId/postes" element={<ListePostes />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByText('Local introuvable')).toBeTruthy();
  });
});
