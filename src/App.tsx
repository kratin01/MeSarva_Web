/** Routes. Everything inside <AppShell> requires a signed-in user. */
import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AgentsProvider } from '@/context/AgentsContext';
import { StatusProvider } from '@/context/StatusContext';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Loading } from '@/components/ui/States';
import { bindNativeBackButton, hideNativeSplash, isNativeApp } from '@/lib/native';
import { articleSlugs } from '@/pages/readingList';
import { LandingPage } from '@/pages/LandingPage';

// Keep route list tiny here so featureGuides copy stays strictly inside the lazy guide chunk.
const PUBLIC_GUIDE_PATHS = [
  '/connect',
  '/connect/approve',
  '/custom-ai-trackers',
  '/ai-expense-tracker',
  '/meal-calorie-tracker',
  ...articleSlugs.map(slug => '/' + slug)
];

// Lazy-load private screens, guide pages and charts so signed-out visitors on `/` stay fast.
const ConnectPage = lazy(() => import('@/pages/ConnectPage').then(m=>({default:m.ConnectPage})));
const ConsentPage = lazy(() => import('@/pages/ConnectPage').then(m=>({default:m.ConsentPage})));
const ArticlePage = lazy(() =>
  import('@/pages/ArticlePage').then((m) => ({ default: m.ArticlePage }))
);
const FeatureGuidePage = lazy(() =>
  import('@/pages/FeatureGuidePage').then((m) => ({ default: m.FeatureGuidePage }))
);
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
  const navigate = useNavigate();
  const native = isNativeApp();
  const isPublicGuide = PUBLIC_GUIDE_PATHS.includes(location.pathname);
  // Skip status polling on signed-out public pages so first-time visitors and crawlers make no API call.
  const pollStatus =
    native || Boolean(user) || (!isPublicGuide && (loading || location.pathname !== '/'));

  useEffect(() => {
    if (!loading) void hideNativeSplash();
  }, [loading]);

  useEffect(() => {
    if (!native) return undefined;
    return bindNativeBackButton(() => {
      if (location.pathname === '/' || location.pathname === '/login') return false;
      if (window.history.length > 1) {
        navigate(-1);
        return true;
      }
      navigate(user ? '/' : '/login', { replace: true });
      return true;
    });
  }, [native, location.pathname, navigate, user]);

  return (
    <StatusProvider enabled={pollStatus}>
      <Suspense fallback={<OpeningScreen />}>
        <Routes>
          <Route path="/connect" element={<ConnectPage />} />
          <Route path="/connect/approve" element={<ConsentPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          {articleSlugs.map(slug => (
            <Route key={slug} path={'/' + slug} element={<ArticlePage slug={slug} />} />
          ))}
          <Route path="/custom-ai-trackers" element={<FeatureGuidePage slug="custom-ai-trackers" />} />
          <Route path="/ai-expense-tracker" element={<FeatureGuidePage slug="ai-expense-tracker" />} />
          <Route path="/meal-calorie-tracker" element={<FeatureGuidePage slug="meal-calorie-tracker" />} />
          <Route path="/hinglish-expense-tracker" element={<Navigate to="/ai-expense-tracker" replace />} />
          <Route path="/indian-meal-calorie-tracker" element={<Navigate to="/meal-calorie-tracker" replace />} />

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
    // Visitors arriving at the web root see the public overview; inside the
    // native mobile app, go straight to sign-in.
    if (location.pathname === '/' && !isNativeApp()) return <LandingPage />;
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
