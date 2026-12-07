import { Route, Routes } from 'react-router-dom';
import BarreNavigation from './components/BarreNavigation';
import { IconePulse } from './components/Icones';
import ListeLocaux from './pages/ListeLocaux';
import ListePostes from './pages/ListePostes';
import ListeIncidents from './pages/ListeIncidents';
import StatistiquesLocal from './pages/StatistiquesLocal';
import CreerIncident from './pages/CreerIncident';
import DetailIncident from './pages/DetailIncident';

export default function App() {
  return (
    <div className="application">
      <BarreNavigation />
      <div className="espace-travail">
        <header className="barre-superieure">
          <span className="barre-superieure__etat">
            <span className="pastille pastille--vie" aria-hidden="true" />
            Suivi des postes en direct
          </span>
          <span className="barre-superieure__marque">
            <IconePulse taille={16} />
            LaboPulse
          </span>
        </header>
        <main className="contenu-principal">
          <Routes>
            <Route path="/" element={<ListeLocaux />} />
            <Route path="/locaux/:localId/postes" element={<ListePostes />} />
            <Route path="/incidents" element={<ListeIncidents />} />
            <Route path="/statistiques" element={<StatistiquesLocal />} />
            <Route path="/incidents/nouveau" element={<CreerIncident />} />
            <Route path="/incidents/:id" element={<DetailIncident />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
