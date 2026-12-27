/** Consistent sticky top header shared across all public MeSarva pages. */
import { BrandLogo } from '@/components/ui/BrandLogo';
import { MoonIcon, SunIcon } from '@/components/ui/Icons';
import type { useTheme } from '@/context/ThemeContext';

interface PublicHeaderProps extends ReturnType<typeof useTheme> {
  /** True on `/`, where section links use same-page `#` anchors. */
  home?: boolean;
  /** Optional current pathname to highlight in the center pill nav. */
  current?: string;
  /** When signed in on `/connect`, offer quick links back to the app & connections. */
  signedIn?: boolean;
}

export function PublicHeader({
  theme,
  toggle,
  home = false,
  current = '',
  signedIn = false
}: PublicHeaderProps) {
  const anchor = (id: string) => (home ? `#${id}` : `/#${id}`);
  const navItems = [
    { label: 'How it works', href: anchor('how'), active: false },
    { label: 'Custom agents', href: anchor('agents'), active: current === '/custom-ai-trackers' },
    {
      label: 'Trackers',
      href: anchor('trackers'),
      active: current === '/ai-expense-tracker' || current === '/meal-calorie-tracker'
    },
    { label: 'Connect AI', href: '/connect', active: current === '/connect' },
    { label: 'Privacy', href: anchor('privacy'), active: false }
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-md">
      <div className="landing-width flex items-center justify-between gap-3 py-3.5 sm:py-4">
        <a href="/" aria-label="MeSarva home" className="flex shrink-0 rounded-lg">
          <BrandLogo className="w-32 sm:w-36" />
        </a>

        <nav
          aria-label="About MeSarva"
          className="hidden items-center gap-1 rounded-full border border-line/80 bg-surface/80 px-2 py-1 text-sm font-medium text-ink/80 lg:flex"
        >
          {navItems.map(({ label, href, active }) => (
            <a
              key={label}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`rounded-full px-3.5 py-1.5 transition ${
                active
                  ? 'bg-brand-50 font-semibold text-brand-700'
                  : 'hover:bg-brand-50 hover:text-brand-700'
              }`}
            >
              {label}
            </a>
          ))}
        </nav>

        <nav aria-label="Account" className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-full border border-line/80 bg-surface/80 p-2.5 text-ink/80 transition hover:border-brand-300 hover:text-ink"
          >
            {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
          </button>
          {signedIn ? (
            <>
              <a href="/" className="btn-quiet rounded-full px-3 py-2.5 text-ink">
                Open app
              </a>
              <a
                href="#connections"
                className="btn-primary rounded-full px-5 py-2.5 shadow-card"
              >
                Connections
              </a>
            </>
          ) : (
            <>
              <a href="/login" className="btn-quiet rounded-full px-3 py-2.5 text-ink">
                Sign in
              </a>
              <a
                href="/register"
                className="btn-primary hidden rounded-full px-5 py-2.5 shadow-card sm:inline-flex"
              >
                Get started
              </a>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
