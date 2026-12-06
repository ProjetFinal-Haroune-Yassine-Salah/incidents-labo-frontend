import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import ListeIncidents from './ListeIncidents';

const LOCAUX_EXEMPLE = [
  { id: 1, nom: 'S-021', batiment: 'Sciences' },
  { id: 2, nom: 'R-105Lab', batiment: 'Principal' },
];

const INCIDENTS_EXEMPLE = [
  { id: 1, description: 'Écran noir', priorite: 'HAUTE', statut: 'OUVERT' },
  { id: 2, description: 'Souris lente', priorite: 'BASSE', statut: 'FERME' },
];

function rendrePage() {
  return render(
    <MemoryRouter>
      <ListeIncidents />
    </MemoryRouter>,
  );
}

describe('ListeIncidents avec filtrage et export CSV', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('charge les incidents, applique les filtres API et reinitialise', async () => {
    vi.spyOn(api, 'listerLocaux').mockResolvedValue(LOCAUX_EXEMPLE);
    const spyLister = vi
      .spyOn(api, 'listerIncidents')
      .mockResolvedValueOnce(INCIDENTS_EXEMPLE)
      .mockResolvedValue([INCIDENTS_EXEMPLE[0]]);

    rendrePage();

    expect(await screen.findByText('Écran noir')).toBeTruthy();
    expect(screen.getByText('S-021 · Sciences')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Recherche'), { target: { value: 'Écran' } });
    fireEvent.change(screen.getByLabelText('Local'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Statut'), { target: { value: 'OUVERT' } });
    fireEvent.change(screen.getByLabelText('Priorité'), { target: { value: 'HAUTE' } });
    fireEvent.change(screen.getByLabelText('Signalé à partir du'), {
      target: { value: '2026-12-01' },
    });
    fireEvent.change(screen.getByLabelText('Signalé jusqu’au'), {
      target: { value: '2026-12-06' },
    });

    await waitFor(() => {
      expect(spyLister).toHaveBeenLastCalledWith({
        localId: '1',
        dateDebut: '2026-12-01',
        dateFin: '2026-12-06',
        recherche: 'Écran',
        statut: 'OUVERT',
        priorite: 'HAUTE',
      });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser' }));

    await waitFor(() => {
      expect(spyLister).toHaveBeenLastCalledWith({
        localId: '',
        dateDebut: '',
        dateFin: '',
        recherche: '',
        statut: '',
        priorite: '',
      });
    });
  });

  it('exporte le CSV avec tous les filtres actifs', async () => {
    vi.spyOn(api, 'listerLocaux').mockResolvedValue(LOCAUX_EXEMPLE);
    vi.spyOn(api, 'listerIncidents').mockResolvedValue(INCIDENTS_EXEMPLE);
    const blob = new Blob(['id;description\n'], { type: 'text/csv' });
    const spyExport = vi.spyOn(api, 'exporterIncidentsCsv').mockResolvedValue(blob);
    const createObjectURL = vi.fn(() => 'blob:mock-url');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });
    const spyClick = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    rendrePage();
    await screen.findByText('Écran noir');

    fireEvent.change(screen.getByLabelText('Local'), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('Priorité'), { target: { value: 'HAUTE' } });
    fireEvent.click(screen.getByRole('button', { name: 'Exporter en CSV' }));

    await waitFor(() => {
      expect(spyExport).toHaveBeenCalledWith({
        localId: '2',
        dateDebut: '',
        dateFin: '',
        recherche: '',
        statut: '',
        priorite: 'HAUTE',
      });
    });
    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(spyClick).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
  });

  it('affiche une erreur sans masquer la liste si export echoue et gere erreur initiale', async () => {
    vi.spyOn(api, 'listerLocaux').mockResolvedValue(LOCAUX_EXEMPLE);
    vi.spyOn(api, 'listerIncidents')
      .mockRejectedValueOnce(new Error('Chargement impossible'))
      .mockResolvedValue([]);
    vi.spyOn(api, 'exporterIncidentsCsv').mockRejectedValue(new Error('Serveur indisponible'));

    rendrePage();
    expect(await screen.findByText('Chargement impossible')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByText('Aucun incident')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Exporter en CSV' }));
    expect(await screen.findByText(/Serveur indisponible/)).toBeTruthy();
  });
});
