# LaboPulse — incidents-labo-frontend

![Frontend CI/CD](https://github.com/ProjetFinal-Haroune-Yassine-Salah/incidents-labo-frontend/actions/workflows/ci.yml/badge.svg)
[![Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=ProjetFinal-Haroune-Yassine-Salah_incidents-labo-frontend&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=ProjetFinal-Haroune-Yassine-Salah_incidents-labo-frontend)

**LaboPulse** est l'interface React (Vite) de suivi des incidents sur les postes informatiques des laboratoires du Cégep :
consulter les locaux et leurs postes, signaler un incident, suivre sa résolution et voir les statistiques par local.
Elle consomme l'API REST du [backend](https://github.com/ProjetFinal-Haroune-Yassine-Salah/incidents-labo-backend) — aucune donnée simulée.

## Architecture

```
Navigateur ──► Ingress NGINX (AKS)
                 ├── /      ──► frontend LaboPulse (fichiers statiques, Nginx, port 8080)
                 └── /api   ──► backend Spring Boot (port 8080)
```

Le frontend appelle toujours l'API en chemin relatif (`/api/...`) : aucune URL de backend n'est codée en dur.

- **En développement** : le proxy de `vite.config.js` redirige `/api` vers `http://localhost:8080`.
- **En production** : l'Ingress route `/api` vers le service du backend et `/` vers le frontend.

| Dossier / fichier | Rôle |
|---|---|
| `src/api/client.js` | Client HTTP centralisé (`fetch`) : appels à l'API, filtres, export CSV |
| `src/pages` | Pages de l'application |
| `src/components` | Composants réutilisables (navigation latérale, en-têtes, badges, icônes, historique, états de chargement/erreur) |
| `src/libelles.js` | Libellés français des statuts, priorités et états |
| `src/index.css` | Thème sombre LaboPulse (variables CSS) et styles globaux |
| `*.test.jsx` | Tests Vitest + Testing Library |

## Pages

| Route | Page | Description |
|---|---|---|
| `/` | Locaux | Liste des locaux |
| `/locaux/:localId/postes` | Postes | Postes d'un local et leur état (fonctionnel / hors service) |
| `/incidents` | Incidents | Filtres (local, statut, priorité, dates, recherche) et export CSV |
| `/incidents/nouveau` | Signaler | Formulaire de création, alerte si le poste est hors service |
| `/incidents/:id` | Détail | Changement de statut et historique des statuts |
| `/statistiques` | Statistiques | Tableau de bord des incidents par local |

## Démarrer en local

Démarrer d'abord le backend (`./mvnw spring-boot:run`), puis :

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:5173`.

## Qualité

```bash
npm run lint            # oxlint
npm test                # tests Vitest
npm run test:coverage   # tests + couverture (coverage/lcov.info, envoyée à SonarCloud)
npm run build           # fichiers statiques dans dist/
```

## CI/CD

Le pipeline `.github/workflows/ci.yml` s'exécute sur chaque PR et push vers `main`/`develop` :

1. `npm ci` → lint → tests avec couverture → build → analyse SonarCloud
2. Image Docker (Nginx) construite à partir de `dist/` et scannée par Trivy
3. Sur `main` et sur un tag `vX.Y.Z` : image multi-arch (amd64/arm64) publiée sur GHCR
   (`ghcr.io/projetfinal-haroune-yassine-salah/incidents-labo-frontend`) et Release GitHub sur un tag

## Docker

L'image ne recompile rien : elle copie `dist/` dans `nginx:alpine`. Nginx tourne sans les droits root
sur le port **8080**, et `nginx.conf` renvoie toutes les routes vers `index.html` pour que React Router
fonctionne quand on recharge une page.

```bash
npm run build
docker build -t incidents-labo-frontend .
docker run -p 8080:8080 incidents-labo-frontend
```

## Déploiement sur AKS

Le frontend est déployé avec le backend par le chart Helm `helm/incidents-labo` du
[dépôt backend](https://github.com/ProjetFinal-Haroune-Yassine-Salah/incidents-labo-backend) :

```bash
helm upgrade --install incidents-labo ./helm/incidents-labo --set frontend.image.tag=<version>
kubectl get ingress
```

## Gitflow

`main` (versions publiées) ← `release/*` ← `develop` ← `feature/*`. Chaque changement passe par une PR
revue par un coéquipier, avec un CI vert. Voir [CHANGELOG.md](CHANGELOG.md).
