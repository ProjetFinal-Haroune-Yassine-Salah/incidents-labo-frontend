import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';

describe('api export CSV', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('construit URL sans parametres quand filtres vides', () => {
    expect(api.urlExportCsv()).toBe('/api/incidents/export');
    expect(api.urlExportCsv({ statut: null, priorite: undefined, recherche: '' })).toBe(
      '/api/incidents/export',
    );
  });

  it('construit URL avec filtres valides', () => {
    expect(api.urlExportCsv({ statut: 'OUVERT', priorite: 'HAUTE' })).toBe(
      '/api/incidents/export?statut=OUVERT&priorite=HAUTE',
    );
  });

  it('exporterIncidentsCsv retourne un Blob en cas de succes', async () => {
    const blob = new Blob(['id;description\n'], { type: 'text/csv' });
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        blob: () => Promise.resolve(blob),
      }),
    );

    const resultat = await api.exporterIncidentsCsv({ statut: 'OUVERT' });

    expect(fetch).toHaveBeenCalledWith('/api/incidents/export?statut=OUVERT');
    expect(resultat).toBe(blob);
  });

  it('exporterIncidentsCsv propage le message API en cas erreur', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({ message: 'Export impossible' }),
      }),
    );

    await expect(api.exporterIncidentsCsv()).rejects.toThrow('Export impossible');
  });

  it('exporterIncidentsCsv garde le message HTTP par defaut si corps non JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        json: () => Promise.reject(new Error('invalid json')),
      }),
    );

    await expect(api.exporterIncidentsCsv()).rejects.toThrow('Erreur 502');
  });
});
