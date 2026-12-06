import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import ListeIncidents from './ListeIncidents';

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

describe('ListeIncidents', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('affiche les incidents et filtre par statut et priorite', async () => {
    vi.spyOn(api, 'listerIncidents').mockResolvedValue(INCIDENTS_EXEMPLE);

    rendrePage();

    expect(await screen.findByText('Écran noir')).toBeTruthy();
    expect(screen.getByText('Souris lente')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Statut'), { target: { value: 'OUVERT' } });
    expect(screen.getByText('Écran noir')).toBeTruthy();
    expect(screen.queryByText('Souris lente')).toBeNull();

    fireEvent.change(screen.getByLabelText('Priorité'), { target: { value: 'BASSE' } });
    expect(
      screen.getByText('Aucun incident ne correspond aux filtres sélectionnés.'),
    ).toBeTruthy();
  });

  it('exporte le CSV avec les filtres actifs', async () => {
    vi.spyOn(api, 'listerIncidents').mockResolvedValue(INCIDENTS_EXEMPLE);
    const blob = new Blob(['id;description\n'], { type: 'text/csv' });
    const spyExport = vi.spyOn(api, 'exporterIncidentsCsv').mockResolvedValue(blob);
    const createObjectURL = vi.fn(() => 'blob:mock-url');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });
    const spyClick = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    rendrePage();
    await screen.findByText('Écran noir');

    fireEvent.change(screen.getByLabelText('Priorité'), { target: { value: 'HAUTE' } });
    fireEvent.click(screen.getByRole('button', { name: 'Exporter en CSV' }));

    await waitFor(() => {
      expect(spyExport).toHaveBeenCalledWith({ statut: null, priorite: 'HAUTE' });
    });
    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(spyClick).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
  });

  it('affiche une erreur sans masquer la liste si export echoue', async () => {
    vi.spyOn(api, 'listerIncidents').mockResolvedValue(INCIDENTS_EXEMPLE);
    vi.spyOn(api, 'exporterIncidentsCsv').mockRejectedValue(new Error('Serveur indisponible'));

    rendrePage();
    await screen.findByText('Écran noir');

    fireEvent.click(screen.getByRole('button', { name: 'Exporter en CSV' }));

    expect(await screen.findByText(/Serveur indisponible/)).toBeTruthy();
    expect(screen.getByText('Écran noir')).toBeTruthy();
  });
});
