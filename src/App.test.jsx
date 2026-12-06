import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { api } from './api/client';

describe('App et BarreNavigation', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('affiche la barre laterale LaboPulse et la barre superieure', async () => {
    vi.spyOn(api, 'listerLocaux').mockResolvedValue([{ id: 1, nom: 'S-021', batiment: 'Sciences' }]);

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText('Suivi des postes en direct')).toBeTruthy();
    expect(screen.getAllByText('LaboPulse').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('link', { name: 'Locaux' }).className).toContain('lien-nav--actif');
    expect(screen.getByRole('link', { name: 'Signaler un incident' }).getAttribute('href')).toBe(
      '/incidents/nouveau',
    );
    expect(await screen.findByText('S-021')).toBeTruthy();
  });

  it('active le lien Incidents sur la route /incidents', async () => {
    vi.spyOn(api, 'listerLocaux').mockResolvedValue([]);
    vi.spyOn(api, 'listerIncidents').mockResolvedValue([]);

    render(
      <MemoryRouter initialEntries={['/incidents']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Incidents' }).className).toContain('lien-nav--actif');
    expect(await screen.findByRole('heading', { name: 'Incidents' })).toBeTruthy();
  });

  it('rend la page Statistiques sur la route /statistiques', async () => {
    vi.spyOn(api, 'listerLocaux').mockResolvedValue([]);

    render(
      <MemoryRouter initialEntries={['/statistiques']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Statistiques' }).className).toContain(
      'lien-nav--actif',
    );
    expect(await screen.findByRole('heading', { name: 'Statistiques par local' })).toBeTruthy();
  });
});
