import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import CurrentClimatePage from './pages/CurrentClimatePage';
import PredictionsPage from './pages/PredictionsPage';
import DigitalTwinPage from './pages/DigitalTwinPage';
import SimulatorPage from './pages/SimulatorPage';
import InsightsPage from './pages/InsightsPage';
import DataSourcesPage from './pages/DataSourcesPage';
import AboutPage from './pages/AboutPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/current" element={<CurrentClimatePage />} />
          <Route path="/predictions" element={<PredictionsPage />} />
          <Route path="/digital-twin" element={<DigitalTwinPage />} />
          <Route path="/simulator" element={<SimulatorPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/data-sources" element={<DataSourcesPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
