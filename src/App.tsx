/** Routes. Everything inside <AppShell> requires a signed-in user. */
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AgentsProvider } from '@/context/AgentsContext';
import { StatusProvider } from '@/context/StatusContext';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Loading } from '@/components/ui/States';
import { LandingPage } from '@/pages/LandingPage';

// Lazy-load private screens and charts so signed-out visitors on `/` do not download them.
const AuthPage = lazy(() => import('@/pages/AuthPage').then((m) => ({ default: m.AuthPage })));
const AppShell = lazy(() => import('@/components/layout/AppShell').then((m) => ({ default: m.AppShell })));
const DashboardPage = lazy(() => import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const ChatPage = lazy(() => import('@/pages/ChatPage').then((m) => ({ default: m.ChatPage })));
const CustomAgentPage = lazy(() => import('@/pages/CustomAgentPage').then((m) => ({ default: m.CustomAgentPage })));
const ExpensesPage = lazy(() => import('@/pages/ExpensesPage').then((m) => ({ default: m.ExpensesPage })));
const HealthPage = lazy(() => import('@/pages/HealthPage').then((m) => ({ default: m.HealthPage })));
const InvestmentsPage = lazy(() => import('@/pages/InvestmentsPage').then((m) => ({ default: m.InvestmentsPage })));
const SubscriptionsPage = lazy(() => import('@/pages/SubscriptionsPage').then((m) => ({ default: m.SubscriptionsPage })));
const ReviewPage = lazy(() => import('@/pages/ReviewPage').then((m) => ({ default: m.ReviewPage })));
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const AdminPage = lazy(() => import('@/pages/AdminPage').then((m) => ({ default: m.AdminPage })));

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

function OpeningScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <BrandLogo />
      <Loading label="Opening MeSarva" />
    </div>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();
  const location = useLocation();
  // Skip status polling on the public homepage so first-time visitors and crawlers make no API call.
  const pollStatus = Boolean(user) || loading || location.pathname !== '/';

  return (
    <StatusProvider enabled={pollStatus}>
      <Suspense fallback={<OpeningScreen />}>
        <Routes>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />

          <Route
            element={
              <RequireAuth>
                <AgentsProvider>
                  <AppShell />
                </AgentsProvider>
              </RequireAuth>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="expenses" element={<ExpensesPage />} />
            <Route path="health" element={<HealthPage />} />
            <Route path="investments" element={<InvestmentsPage />} />
            <Route path="subscriptions" element={<SubscriptionsPage />} />
            <Route path="review" element={<ReviewPage />} />
            <Route path="a/:slug" element={<CustomAgentPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="admin" element={<AdminPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </StatusProvider>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <OpeningScreen />;

  if (!user) {
    // Visitors arriving at the root should learn what the app is before being asked to sign in.
    if (location.pathname === '/') return <LandingPage />;
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
