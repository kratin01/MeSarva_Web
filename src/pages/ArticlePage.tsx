import { useEffect } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { ChevronRightIcon, MoonIcon, SunIcon } from '@/components/ui/Icons';
import { articles } from './articles';
import { readingList, type ArticleSlug } from './readingList';
import './landing.css';

export function ArticlePage({ slug }: { slug: ArticleSlug }) {
  useEffect(() => { document.title = articles[slug].title; }, [slug]);
  return <ArticleView slug={slug} {...useTheme()} />;
}

export function ArticleView({
  slug, theme, toggle
}: { slug: ArticleSlug } & ReturnType<typeof useTheme>) {
  const page = articles[slug];
  const about = slug === 'about';
  return (
    <div className="landing min-h-screen bg-canvas text-ink">
      <header className="border-b border-line">
        <div className="landing-width flex items-center justify-between gap-2 py-4">
          <a href="/" aria-label="MeSarva home"><BrandLogo className="w-28 sm:w-36" /></a>
          <nav aria-label="Account" className="flex items-center gap-1 sm:gap-4">
            <button type="button" onClick={toggle} className="rounded-full p-3 hover:bg-brand-100"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
              {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            </button>
            <a href="/login" className="btn-quiet text-sm">Sign in</a>
            <a href="/register" className="btn-primary hidden rounded-full px-5 py-3 sm:inline-flex">Get started</a>
          </nav>
        </div>
      </header>
      <main className="landing-width py-10 sm:py-16">
        <article>
          <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap gap-2 text-sm text-ink/75">
            <a href="/" className="hover:underline">MeSarva</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{readingList[slug]}</span>
          </nav>
          <h1 className="landing-display max-w-4xl text-[clamp(2.15rem,6vw,4.25rem)] font-semibold leading-[1.08] tracking-tight">{page.heading}</h1>
          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
            <div className="max-w-2xl space-y-9">
              {page.sections.map(([heading, text]) => (
                <section key={heading}>
                  <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{heading}</h2>
                  <p className="mt-3 text-base leading-7 text-ink/80 sm:text-lg sm:leading-8">{text}</p>
                </section>
              ))}
              {about && (
                <nav aria-label="Project source" className="flex flex-wrap gap-5 font-medium text-brand-700 underline">
                  <a href="https://github.com/kratin01/MeSarva_Web">Web app on GitHub</a>
                  <a href="https://github.com/kratin01/MeSarva">API on GitHub</a>
                </nav>
              )}
            </div>
            <aside className="row-start-1 rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8 lg:sticky lg:top-6 lg:col-start-2">
              <p className="landing-label">Example</p>
              <p className="landing-display mt-5 text-2xl font-medium leading-snug">{page.example}</p>
              <p className="mt-5 border-t border-line pt-5 leading-7 text-ink/80">{page.caption}</p>
              <a className="btn-primary mt-6 rounded-full px-5 py-3 text-sm" href="/#demo">
                Watch the MeSarva demo <ChevronRightIcon className="h-4 w-4" />
              </a>
            </aside>
          </div>
        </article>
        <nav aria-label="Related guides" className="mt-12 flex flex-wrap gap-x-7 gap-y-4 border-t border-line pt-7 font-medium text-brand-700">
          {page.next.map(key => <a key={key} href={'/' + key} className="hover:underline">{readingList[key]}</a>)}
          <a href="/#guides" className="hover:underline">All guides</a>
          <a href="/privacy.html" className="hover:underline">Who can access my data?</a>
        </nav>
      </main>
    </div>
  );
}
