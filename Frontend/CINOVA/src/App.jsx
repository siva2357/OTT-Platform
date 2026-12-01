import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { SidebarRail } from './components/SidebarRail';
import { TitleDetailModal } from './components/TitleDetailModal';
import { VideoPlayerModal } from './components/VideoPlayerModal';
import { Toast } from './components/Toast';
import { HomePage } from './pages/HomePage';
import { BrowsePage } from './pages/BrowsePage';
import { SearchPage } from './pages/SearchPage';
import { ProfilesPage } from './pages/ProfilesPage';
import { PlansPage } from './pages/PlansPage';
import { MySpacePage } from './pages/MySpacePage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { SettingsPage } from './pages/SettingsPage';

const STANDALONE_ROUTES = ['/login', '/signup', '/auth', '/profiles'];

function AppShell() {
  const location = useLocation();
  const isStandalone = STANDALONE_ROUTES.some((p) => location.pathname.startsWith(p));

  return (
    <div className="min-h-screen bg-[#06070B] text-white overflow-x-hidden">
      {!isStandalone && <SidebarRail />}

      <main className={isStandalone ? '' : 'md:pl-[80px]'}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/browse/:category" element={<BrowsePage />} />
          <Route path="/my-space" element={<MySpacePage />} />
          <Route path="/plans" element={<PlansPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/profiles" element={<ProfilesPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/auth" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Global Interactive OTT Overlays */}
      <TitleDetailModal />
      <VideoPlayerModal />
      <Toast />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
