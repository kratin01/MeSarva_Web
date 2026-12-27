/** Public SEO feature guide pages, prerendered at build time without API calls. */
import { useEffect, useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { BrandLogo } from '@/components/ui/BrandLogo';
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  MoonIcon,
  SendIcon,
  ShieldCheckIcon,
  SparkIcon,
  SunIcon
} from '@/components/ui/Icons';
import { FEATURE_GUIDES, FEATURE_GUIDES_BY_SLUG } from './featureGuides';
import type { FeatureGuide } from './featureGuides';
import './landing.css';

export function FeatureGuidePage({ slug }: { slug: FeatureGuide['slug'] }) {
  const guide = FEATURE_GUIDES_BY_SLUG[slug];
  useEffect(() => {
    document.title = guide.metaTitle;
  }, [guide.metaTitle]);
  return <FeatureGuideView guide={guide} {...useTheme()} />;
}

export function FeatureGuideView({
  guide,
  theme,
  toggle
}: { guide: FeatureGuide } & ReturnType<typeof useTheme>) {
  const [selected, setSelected] = useState(0);
  const [answered, setAnswered] = useState(false);
  const example = guide.examples[selected] ?? guide.examples[0];
  const related = FEATURE_GUIDES.filter((item) => item.slug !== guide.slug);

  return (
    <div className="landing min-h-screen bg-canvas text-ink">
      <header className="border-b border-line">
        <div className="landing-width flex items-center justify-between gap-3 py-4 sm:py-5">
          <a href="/" aria-label="MeSarva home" className="flex rounded-lg">
            <BrandLogo className="w-32 sm:w-40" />
          </a>
          <nav aria-label="Guides" className="hidden gap-7 text-sm font-medium text-ink/80 lg:flex">
            {FEATURE_GUIDES.map((item) => (
              <a
                key={item.slug}
                href={item.path}
                aria-current={item.slug === guide.slug ? 'page' : undefined}
                className={item.slug === guide.slug ? 'text-brand-600' : 'hover:text-brand-600'}
              >
                {item.shortTitle}
              </a>
            ))}
            <a className="hover:text-brand-600" href="/#demo">
              Demo
            </a>
          </nav>
          <nav aria-label="Account" className="flex items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={toggle}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-full p-3 transition hover:bg-brand-100"
            >
              {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            </button>
            <a href="/login" className="btn-quiet px-2 py-3 text-ink">
              Sign in
            </a>
            <a
              href="/register"
              className="btn-primary hidden rounded-full px-5 py-3 sm:inline-flex"
            >
              Get started
            </a>
          </nav>
        </div>
      </header>

      <main>
        <section className="landing-width py-10 sm:py-16 lg:py-20">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-ink/70 sm:text-sm">
            <a href="/" className="hover:text-brand-600 hover:underline">
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-ink">{guide.shortTitle}</span>
          </nav>

          <div className="max-w-3xl">
            <p className="landing-label">{guide.eyebrow}</p>
            <h1 className="mt-4 text-[clamp(2.1rem,8vw,3.85rem)] font-semibold leading-[1.08] tracking-[-0.055em]">
              {guide.h1}
            </h1>
            <p className="mt-6 text-base leading-relaxed text-ink/80 sm:text-lg sm:leading-relaxed">
              {guide.lead}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href="/register"
                className="btn-primary rounded-full px-6 py-3.5 text-sm sm:px-7 sm:text-base"
              >
                {guide.ctaLabel} <ChevronRightIcon className="h-4 w-4" />
              </a>
              <a
                href="/#demo"
                className="btn-quiet rounded-full px-3 py-3.5 text-sm text-ink sm:text-base"
              >
                Watch the 68-second walkthrough <ChevronRightIcon className="h-4 w-4" />
              </a>
            </div>
            <a
              href="/privacy.html"
              className="mt-3 inline-flex items-center gap-1.5 rounded py-2 text-xs font-medium text-brand-700 hover:underline sm:text-sm"
            >
              <ShieldCheckIcon className="h-4 w-4 shrink-0" />
              Encrypted at rest · Read who can access your data
              <ChevronRightIcon className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
        </section>

        <section
          aria-labelledby="guide-highlights-title"
          className="border-y border-line bg-surface py-12 sm:py-20"
        >
          <div className="landing-width">
            <h2 id="guide-highlights-title" className="landing-title">
              {guide.highlightsTitle}
            </h2>
            <ul className="mt-8 grid grid-cols-1 gap-8 sm:mt-12 lg:grid-cols-3">
              {guide.highlights.map((item) => (
                <li key={item.title} className="rounded-2xl border border-line bg-canvas p-6">
                  <h3 className="flex items-start gap-2.5 text-lg font-semibold tracking-tight">
                    <CheckIcon className="mt-1 h-5 w-5 shrink-0 text-brand-600" />
                    <span>{item.title}</span>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink/75 sm:text-base">
                    {item.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="guide-examples-title" className="landing-width py-14 sm:py-22">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div>
              <h2 id="guide-examples-title" className="landing-title">
                {guide.examplesTitle}
              </h2>
              <p className="mt-4 leading-relaxed text-ink/80 sm:text-lg">{guide.examplesIntro}</p>
              <div
                className="mt-6 flex flex-wrap gap-2"
                role="group"
                aria-label="Choose a guide example"
              >
                {guide.examples.map((item, index) => (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={index === selected}
                    onClick={() => {
                      setSelected(index);
                      setAnswered(false);
                    }}
                    className="landing-agent-tab rounded-full border px-4 py-2 text-xs font-medium transition sm:text-sm"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              aria-label="Interactive guide example"
              className="landing-example min-w-0 rounded-3xl p-5 sm:p-8"
            >
              <div className="flex items-center justify-between gap-2 text-xs opacity-80">
                <span className="font-semibold">In MeSarva Assistant</span>
                <span>Sample data</span>
              </div>
              <div aria-live="polite" aria-atomic="true">
                <p className="landing-message ml-auto mt-5 max-w-[90%] rounded-2xl rounded-br-sm px-4 py-3 text-sm font-medium sm:px-5 sm:text-base">
                  {example.message}
                </p>
                <p className="mt-4 flex items-center gap-2 text-xs font-medium opacity-90 sm:text-sm">
                  <SparkIcon className="h-4 w-4 shrink-0" />
                  {example.summary}
                </p>
                <dl className="mt-3 divide-y divide-line rounded-2xl rounded-tl-sm bg-surface px-4 py-1 text-ink shadow-card">
                  {example.entries.map(({ label, value }) => (
                    <div
                      key={label}
                      className="flex flex-wrap items-center justify-between gap-2 py-3"
                    >
                      <dt className="text-xs text-ink/75 sm:text-sm">{label}</dt>
                      <dd className="text-sm font-semibold tabular-nums sm:text-base">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <button
                type="button"
                className="landing-question mt-4 flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left text-sm font-medium transition"
                aria-expanded={answered}
                aria-controls="guide-sample-answer"
                onClick={() => setAnswered(!answered)}
              >
                {example.question}
                {answered ? (
                  <ChevronDownIcon className="h-4 w-4 shrink-0" />
                ) : (
                  <SendIcon className="h-4 w-4 shrink-0" />
                )}
              </button>
              <p
                id="guide-sample-answer"
                aria-live="polite"
                hidden={!answered}
                className="mt-3 text-sm leading-relaxed"
              >
                {example.answer}
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="guide-ideas-title"
          className="border-t border-line bg-surface py-14 sm:py-20"
        >
          <div className="landing-width">
            <h2 id="guide-ideas-title" className="landing-title">
              {guide.ideasTitle}
            </h2>
            <ul className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
              {guide.ideas.map((idea) => (
                <li key={idea.name} className="rounded-2xl border border-line bg-canvas p-5">
                  <h3 className="text-base font-semibold tracking-tight sm:text-lg">{idea.name}</h3>
                  <p className="mt-1 text-xs font-medium text-brand-700">{idea.stats}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink/75">{idea.sample}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="faq" aria-labelledby="guide-faq-title" className="landing-width py-14 sm:py-20">
          <div className="mx-auto max-w-3xl">
            <h2 id="guide-faq-title" className="landing-title">
              Common questions
            </h2>
            <div className="mt-6 divide-y divide-line border-y border-line">
              {guide.faqs.map(({ q, a }) => (
                <details key={q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink sm:text-base">
                    <span>{q}</span>
                    <ChevronDownIcon className="h-4 w-4 shrink-0 text-ink/60 transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink/75 sm:text-base">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="guide-more-title"
          className="border-t border-line bg-surface py-12 sm:py-16"
        >
          <div className="landing-width flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 id="guide-more-title" className="text-xl font-semibold tracking-tight sm:text-2xl">
                Explore more of MeSarva
              </h2>
              <p className="mt-1 text-sm text-ink/75 sm:text-base">
                One quiet account covers your money, meals, investments, renewals and custom agents.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium text-brand-700">
                <a href="/" className="hover:underline">
                  MeSarva overview
                </a>
                <a href="/#guides" className="hover:underline">All guides</a>
                <a href="/about" className="hover:underline">About MeSarva</a>
                {related.map((item) => (
                  <a key={item.slug} href={item.path} className="hover:underline">
                    {item.shortTitle}
                  </a>
                ))}
                <a href="/privacy.html" className="hover:underline">
                  Data protection
                </a>
              </div>
            </div>
            <a
              href="/register"
              className="btn-primary shrink-0 rounded-full px-6 py-3.5 text-sm sm:text-base"
            >
              Create free account <ChevronRightIcon className="h-4 w-4" />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="landing-width flex flex-wrap items-center justify-between gap-6 py-8 text-sm">
          <a href="/" className="flex rounded-lg" aria-label="Back to MeSarva home">
            <BrandLogo className="w-32" />
          </a>
          <p className="text-xs text-ink/70">
            © {new Date().getFullYear()} MeSarva
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-5 font-medium">
            <a href="/" className="hover:underline">
              Home
            </a>
            <a href="/privacy.html" className="hover:underline">
              Data protection
            </a>
            <a href="/login" className="hover:underline">
              Sign in
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
