import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import App from './App';
import { articleSlugs } from './pages/readingList';

const auth = vi.hoisted(() => ({ user: null as null | { _id: string }, loading: false }));
const statusProps = vi.hoisted(() => ({ enabled: undefined as boolean | undefined }));
const nativeState = vi.hoisted(() => ({ native: false }));

vi.mock('@/lib/native', () => ({
  isNativeApp: () => nativeState.native,
  hideNativeSplash: vi.fn(),
  bindNativeBackButton: () => () => {}
}));

vi.mock('@/context/AuthContext', () => ({
  AuthProvider: ({ children }: { children: ReactNode }) => children,
  useAuth: () => auth
}));
vi.mock('@/context/StatusContext', () => ({
  StatusProvider: ({ children, enabled }: { children: ReactNode; enabled?: boolean }) => {
    statusProps.enabled = enabled;
    return children;
  }
}));
vi.mock('@/context/AgentsContext', () => ({
  AgentsProvider: ({ children }: { children: ReactNode }) => children
}));
vi.mock('@/components/layout/AppShell', async () => {
  const { Outlet } = await import('react-router-dom');
  return { AppShell: () => <Outlet /> };
});
vi.mock('@/pages/LandingPage', () => ({ LandingPage: () => <p>Landing page</p> }));
vi.mock('@/pages/ArticlePage', () => ({
  ArticlePage: ({ slug }: { slug: string }) => <p>Article {slug}</p>
}));
vi.mock('@/pages/FeatureGuidePage', () => ({
  FeatureGuidePage: ({ slug }: { slug: string }) => <p>Guide {slug}</p>
}));
vi.mock('@/pages/AuthPage', () => ({ AuthPage: ({ mode }: { mode: string }) => <p>{mode} page</p> }));
vi.mock('@/pages/DashboardPage', () => ({ DashboardPage: () => <p>Dashboard</p> }));
vi.mock('@/pages/ExpensesPage', () => ({ ExpensesPage: () => <p>Expenses</p> }));

const visit = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );

beforeEach(() => {
  auth.user = null;
  auth.loading = false;
  statusProps.enabled = undefined;
  nativeState.native = false;
});
afterEach(cleanup);

it('shows the landing page at the root to signed-out visitors without polling status', () => {
  visit('/');
  expect(screen.getByText('Landing page')).toBeTruthy();
  expect(statusProps.enabled).toBe(false);
});

it('renders public SEO guide pages for signed-out visitors without polling status', async () => {
  visit('/custom-ai-trackers');
  expect(await screen.findByText('Guide custom-ai-trackers')).toBeTruthy();
  expect(statusProps.enabled).toBe(false);
});

it.each(articleSlugs)('serves /%s without login or polling', async slug => {
  visit('/' + slug);
  expect(await screen.findByText('Article ' + slug)).toBeTruthy();
  expect(statusProps.enabled).toBe(false);
});

it('still asks signed-out visitors to sign in for private pages', async () => {
  visit('/expenses');
  expect(await screen.findByText('login page')).toBeTruthy();
  expect(statusProps.enabled).toBe(true);
});

it('keeps the dashboard at the root for signed-in users', async () => {
  auth.user = { _id: 'user' };
  visit('/');
  expect(await screen.findByText('Dashboard')).toBeTruthy();
  expect(screen.queryByText('Landing page')).toBeNull();
  expect(statusProps.enabled).toBe(true);
});

it('waits for the session check before choosing a page', () => {
  auth.loading = true;
  visit('/');
  expect(screen.getByText(/Opening MeSarva/)).toBeTruthy();
});

it('sends signed-out users directly to sign-in inside the native mobile app', async () => {
  nativeState.native = true;
  visit('/');
  expect(await screen.findByText('login page')).toBeTruthy();
  expect(screen.queryByText('Landing page')).toBeNull();
});
