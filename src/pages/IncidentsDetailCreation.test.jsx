import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import CreerIncident from './CreerIncident';
import DetailIncident from './DetailIncident';

describe('CreerIncident et DetailIncident', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('preselectionne le poste via query param, alerte si HORS_SERVICE et soumet', async () => {
    vi.spyOn(api, 'listerPostes').mockResolvedValue([
      { id: 1, numero: 'Poste 1', etat: 'FONCTIONNEL', localId: 1 },
      { id: 2, numero: 'Poste 2', etat: 'HORS_SERVICE', localId: 1 },
    ]);
    vi.spyOn(api, 'listerLocaux').mockResolvedValue([
      { id: 1, nom: 'S-021', batiment: 'S' },
    ]);
    const spyCreer = vi.spyOn(api, 'creerIncident').mockResolvedValue({ id: 42 });

    render(
      <MemoryRouter initialEntries={['/incidents/nouveau?posteId=2']}>
        <Routes>
          <Route path="/incidents/nouveau" element={<CreerIncident />} />
          <Route path="/incidents/:id" element={<p>Page détail 42</p>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText(/ce poste est déjà/i)).toBeTruthy();
    expect(screen.getByText('S-021 — Poste 2 (HORS_SERVICE)')).toBeTruthy();
    expect(screen.queryByText('Poste Poste 2 (HORS_SERVICE)')).toBeNull();

    fireEvent.change(screen.getByLabelText('Description du problème'), {
      target: { value: 'Écran noir' },
    });
    fireEvent.change(screen.getByLabelText('Priorité'), {
      target: { value: 'HAUTE' },
    });
    fireEvent.change(screen.getByLabelText('Technicien assigné (optionnel)'), {
      target: { value: 'Samir' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Envoyer le signalement' }));

    await waitFor(() => {
      expect(spyCreer).toHaveBeenCalledWith({
        description: 'Écran noir',
        priorite: 'HAUTE',
        posteId: 2,
        technicienAssigne: 'Samir',
      });
    });
    expect(await screen.findByText('Page détail 42')).toBeTruthy();
  });

  it('affiche erreur si soumission sans poste ou echec API', async () => {
    vi.spyOn(api, 'listerPostes').mockResolvedValue([
      { id: 1, numero: 'Poste 1', etat: 'FONCTIONNEL' },
    ]);
    vi.spyOn(api, 'listerLocaux').mockResolvedValue([]);
    vi.spyOn(api, 'creerIncident').mockRejectedValue(new Error('Poste requis'));

    const { container } = render(
      <MemoryRouter initialEntries={['/incidents/nouveau']}>
        <CreerIncident />
      </MemoryRouter>,
    );

    await screen.findByText('Poste 1 (FONCTIONNEL)');
    fireEvent.change(screen.getByLabelText('Description du problème'), {
      target: { value: 'Clavier cassé' },
    });
    fireEvent.submit(container.querySelector('form'));
    expect(await screen.findByText('Veuillez sélectionner un poste.')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Poste concerné'), { target: { value: '1' } });
    fireEvent.submit(container.querySelector('form'));
    expect(await screen.findByText('Poste requis')).toBeTruthy();
  });

  it('affiche une erreur si le chargement initial des postes echoue', async () => {
    vi.spyOn(api, 'listerPostes').mockRejectedValue(new Error('Erreur réseau postes'));
    vi.spyOn(api, 'listerLocaux').mockResolvedValue([]);

    render(
      <MemoryRouter initialEntries={['/incidents/nouveau']}>
        <CreerIncident />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Erreur réseau postes')).toBeTruthy();
  });

  it('affiche detail incident, alerte HORS_SERVICE, historique et met a jour le statut', async () => {
    vi.spyOn(api, 'trouverIncident').mockResolvedValue({
      id: 9,
      description: 'Ne démarre plus',
      priorite: 'HAUTE',
      statut: 'OUVERT',
      posteId: 3,
      dateSignalement: '2026-12-01T12:00:00Z',
      technicienAssigne: null,
    });
    vi.spyOn(api, 'trouverPoste').mockResolvedValue({
      id: 3,
      numero: 'Poste 3',
      etat: 'HORS_SERVICE',
    });
    const spyHist = vi
      .spyOn(api, 'listerHistoriqueIncident')
      .mockResolvedValueOnce([
        { statutPrecedent: null, nouveauStatut: 'OUVERT', dateChangement: '2026-12-01T12:00:00Z' },
      ])
      .mockResolvedValueOnce([
        { statutPrecedent: null, nouveauStatut: 'OUVERT', dateChangement: '2026-12-01T12:00:00Z' },
        { statutPrecedent: 'OUVERT', nouveauStatut: 'EN_COURS', dateChangement: '2026-12-01T13:00:00Z' },
      ]);
    vi.spyOn(api, 'changerStatutIncident').mockResolvedValue({
      id: 9,
      description: 'Ne démarre plus',
      priorite: 'HAUTE',
      statut: 'EN_COURS',
      posteId: 3,
      dateSignalement: '2026-12-01T12:00:00Z',
      technicienAssigne: null,
    });

    render(
      <MemoryRouter initialEntries={['/incidents/9']}>
        <Routes>
          <Route path="/incidents/:id" element={<DetailIncident />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Incident #9')).toBeTruthy();
    expect(screen.getByText(/basculement automatique/i)).toBeTruthy();
    expect(screen.getByText('Création')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'EN_COURS' }));
    await waitFor(() => {
      expect(spyHist).toHaveBeenCalledTimes(2);
    });
    expect(await screen.findAllByText('En cours')).toHaveLength(3);
  });

  it('desactive les boutons si incident FERME et gere les erreurs', async () => {
    vi.spyOn(api, 'trouverIncident').mockRejectedValueOnce(new Error('Introuvable'));

    render(
      <MemoryRouter initialEntries={['/incidents/99']}>
        <Routes>
          <Route path="/incidents/:id" element={<DetailIncident />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Introuvable')).toBeTruthy();

    vi.spyOn(api, 'trouverIncident').mockResolvedValue({
      id: 10,
      description: 'Résolu et clos',
      priorite: 'BASSE',
      statut: 'FERME',
      posteId: 1,
      dateSignalement: '2026-12-01T12:00:00Z',
      technicienAssigne: 'Nadia',
    });
    vi.spyOn(api, 'trouverPoste').mockResolvedValue({
      id: 1,
      numero: 'Poste 1',
      etat: 'FONCTIONNEL',
    });
    vi.spyOn(api, 'listerHistoriqueIncident').mockResolvedValue([]);

    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByText(/Incident fermé/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'OUVERT' }).disabled).toBe(true);
  });
});
