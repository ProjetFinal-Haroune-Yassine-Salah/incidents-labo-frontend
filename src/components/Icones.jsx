/** Jeu d'icônes SVG internes : aucune dépendance externe, couleur héritée (currentColor). */
function Icone({ children, taille = 20 }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function IconeLocaux(props) {
  return (
    <Icone {...props}>
      <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
      <path d="M16 9h2a2 2 0 0 1 2 2v10" />
      <path d="M2 21h20M8 7h4M8 11h4M8 15h4" />
    </Icone>
  );
}

export function IconeIncidents(props) {
  return (
    <Icone {...props}>
      <path d="M12 3 2.5 20h19L12 3Z" />
      <path d="M12 9v5M12 17h.01" />
    </Icone>
  );
}

export function IconeStatistiques(props) {
  return (
    <Icone {...props}>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </Icone>
  );
}

export function IconeAjouter(props) {
  return (
    <Icone {...props}>
      <path d="M12 5v14M5 12h14" />
    </Icone>
  );
}

export function IconeFleche(props) {
  return (
    <Icone {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Icone>
  );
}

export function IconeRetour(props) {
  return (
    <Icone {...props}>
      <path d="M19 12H5M11 18l-6-6 6-6" />
    </Icone>
  );
}

export function IconeRecherche(props) {
  return (
    <Icone {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </Icone>
  );
}

export function IconeFiltrer(props) {
  return (
    <Icone {...props}>
      <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />
    </Icone>
  );
}

export function IconePulse(props) {
  return (
    <Icone {...props}>
      <path d="M2 12h4l3-8 5 16 3-8h5" />
    </Icone>
  );
}

export function IconeHorloge(props) {
  return (
    <Icone {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Icone>
  );
}

export function IconePoste(props) {
  return (
    <Icone {...props}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </Icone>
  );
}

export function IconeTelecharger(props) {
  return (
    <Icone {...props}>
      <path d="M12 3v12M7 10l5 5 5-5M4 19h16" />
    </Icone>
  );
}
