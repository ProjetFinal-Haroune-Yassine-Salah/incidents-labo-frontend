import { Link, NavLink } from 'react-router-dom';
import { IconeAjouter, IconeIncidents, IconeLocaux, IconeStatistiques } from './Icones';

const liens = [
  { to: '/', libelle: 'Locaux', Icone: IconeLocaux, fin: true },
  { to: '/incidents', libelle: 'Incidents', Icone: IconeIncidents },
  { to: '/statistiques', libelle: 'Statistiques', Icone: IconeStatistiques },
];

export default function BarreNavigation() {
  return (
    <aside className="sidebare">
      <Link to="/" className="marque">
        <img src="/logo.svg" alt="" className="marque__logo" />
        <span className="marque__texte">
          <strong>LaboPulse</strong>
          <small>Suivi des incidents</small>
        </span>
      </Link>

      <p className="sidebare__legende">Espace de travail</p>
      <nav className="sidebare__nav">
        {liens.map(({ to, libelle, Icone, fin }) => (
          <NavLink
            key={to}
            to={to}
            end={fin}
            className={({ isActive }) => `lien-nav${isActive ? ' lien-nav--actif' : ''}`}
          >
            <Icone />
            <span>{libelle}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebare__pied">
        <Link to="/incidents/nouveau" className="bouton bouton--principal bouton--large">
          <IconeAjouter />
          Signaler un incident
        </Link>
        <p className="sidebare__mention">Département d’informatique · Cégep</p>
      </div>
    </aside>
  );
}
