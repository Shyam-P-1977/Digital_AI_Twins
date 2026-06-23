import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import ParticleBackground from './ParticleBackground';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-background relative">
      <ParticleBackground />
      <Sidebar />
      <main className="ml-[260px] min-h-screen p-6 relative z-10 transition-all">
        <Outlet />
      </main>
    </div>
  );
}
