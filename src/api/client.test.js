import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';

describe('api client', () => {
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

  it('lit le champ erreur, error ou texte brut renvoye par le backend', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: false,
          status: 400,
          text: () => Promise.resolve(JSON.stringify({ erreur: 'Poste introuvable' })),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 409,
          text: () => Promise.resolve(JSON.stringify({ error: 'Conflit statut' })),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 400,
          text: () => Promise.resolve('Requête invalide'),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 503,
          text: () => Promise.resolve('<html>Service Unavailable</html>'),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
          text: () => Promise.resolve(''),
        }),
    );

    await expect(api.listerLocaux()).rejects.toThrow('Poste introuvable');
    await expect(api.trouverLocal(1)).rejects.toThrow('Conflit statut');
    await expect(api.trouverPoste(1)).rejects.toThrow('Requête invalide');
    await expect(api.listerIncidents()).rejects.toThrow('Erreur 503');
    await expect(api.trouverIncident(1)).rejects.toThrow('Erreur 500');
  });

  it('execute les endpoints REST et gere le statut 204', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: () => Promise.resolve([]),
    });
    vi.stubGlobal('fetch', fetchMock);

    await api.listerLocaux();
    await api.trouverLocal(3);
    await api.statistiquesLocal(3);
    await api.listerPostes();
    await api.listerPostes(2);
    await api.trouverPoste(5);
    await api.listerIncidents();
    await api.listerIncidents({ localId: 1, dateDebut: '2026-12-01', recherche: 'ecran' });
    await api.trouverIncident(7);
    await api.listerHistoriqueIncident(7);
    await api.creerIncident({ description: 'Test' });
    await api.changerStatutIncident(7, 'EN_COURS');
    await api.assignerTechnicien(7, 'Alice');

    expect(fetchMock).toHaveBeenCalledWith('/api/locaux/3/statistiques', expect.any(Object));
    expect(fetchMock).toHaveBeenCalledWith('/api/postes?localId=2', expect.any(Object));
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/incidents?localId=1&dateDebut=2026-12-01&recherche=ecran',
      expect.any(Object),
    );
    expect(fetchMock).toHaveBeenCalledWith('/api/incidents/7/historique', expect.any(Object));
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/incidents/7/statut',
      expect.objectContaining({ method: 'PATCH' }),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/incidents/7/assigner',
      expect.objectContaining({ method: 'PATCH' }),
    );

    fetchMock.mockResolvedValueOnce({ ok: true, status: 204 });
    expect(await api.listerIncidents()).toBeNull();
  });
});
