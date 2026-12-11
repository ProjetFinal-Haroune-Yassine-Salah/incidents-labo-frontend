# Changelog

Toutes les modifications notables de ce projet sont documentées ici.
Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions selon [SemVer](https://semver.org/lang/fr/).

## [1.1.2] - 2026-12-10

### Corrigé
- Pipeline CI/CD : mise à jour de `sonarqube-scan-action@v6`, notes de release automatiques, nettoyage du workflow — CORRECTIF (PATCH)
- Correction du badge Quality Gate SonarCloud dans `README.md`

## [1.1.1] - 2026-12-07

### Corrigé
- Affichage du nom du local devant chaque poste dans le sélecteur de création d'incident (ex. `S-021 — Poste 1`) — CORRECTIF (PATCH)

## [1.1.0] - 2026-12-07

### Ajouté
- Historique des statuts dans le détail d'un incident (Feature 1) — MINEUR
- Filtres avancés reliés à l'API : local, statut, priorité, période, recherche (Feature 3) — MINEUR
- Tableau de bord des statistiques par local, page `/statistiques` (Feature 4) — MINEUR
- Alerte quand un poste est hors service à la création et dans le détail d'un incident (Feature 5) — MINEUR
- Bouton « Exporter en CSV » qui garde les filtres sélectionnés (Feature 6) — MINEUR

## [1.0.0] - 2026-12-06

### Modifié
- Refonte visuelle et structurelle : identité LaboPulse (nom, logo SVG), thème sombre,
  navigation latérale, composants réutilisables et libellés en français

### Ajouté
- Pipeline CI/CD GitHub Actions : lint, tests Vitest avec couverture, build, SonarCloud, Trivy,
  image multi-arch sur GHCR, Release
- Dockerfile Nginx sans privilèges root (port 8080) et `nginx.conf` pour le routage SPA

### Corrigé
- Les messages d'erreur renvoyés par l'API sont maintenant affichés
- Le numéro de poste n'est plus affiché en double (« Poste Poste 1 »)