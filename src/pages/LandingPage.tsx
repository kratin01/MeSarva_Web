/** Public content is also rendered at build time without account or API state. */
import { useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { PublicHeader } from '@/components/layout/PublicHeader';
import {
  BookIcon, ChatIcon, CheckIcon, ChevronDownIcon, ChevronRightIcon, DropletIcon,
  DumbbellIcon, LeafIcon, MicIcon, MoonIcon, RepeatIcon, SendIcon, ShieldCheckIcon,
  SparkIcon, TrendIcon, UploadIcon, WalletIcon
} from '@/components/ui/Icons';
import { articleSlugs, readingList } from './readingList';
import './landing.css';

const steps = [
  {
    num: '01',
    icon: MicIcon,
    title: 'Tell MeSarva what happened',
    text: 'Speak or type naturally in any language. MeSarva understands and replies in the same language.'
  },
  {
    num: '02',
    icon: SparkIcon,
    title: 'The right agents pick it up',
    text: 'One message can log a meal, an expense, an investment or an entry in your own custom agent.'
  },
  {
    num: '03',
    icon: ChatIcon,
    title: 'Ask about your day',
    text: '“How much did I spend on food?” MeSarva checks your records and answers in your language.'
  }
];

const features = [
  {
    icon: SparkIcon,
    title: 'Custom AI agents',
    href: '/custom-ai-trackers',
    badge: 'Signature USP',
    featured: true,
    iconBg: 'bg-[#8E7CC3]/15 text-[#6853A8] dark:text-[#C5B6F2]',
    text: 'Build your own tracker agent in seconds for workouts, reading, sleep or anything else. It listens in chat straight away.'
  },
  {
    icon: WalletIcon,
    title: 'Expenses',
    href: '/ai-expense-tracker',
    iconBg: 'bg-expense/15 text-[#A56738] dark:text-[#E2A87C]',
    text: 'See where your money went this month, from the morning commute to the weekend grocery run.'
  },
  {
    icon: LeafIcon,
    title: 'Meals',
    href: '/meal-calorie-tracker',
    iconBg: 'bg-health/15 text-brand-700',
    text: 'Log home cooking or restaurant meals from any cuisine with calorie and protein estimates against your daily goals.'
  },
  {
    icon: TrendIcon,
    title: 'Investments',
    iconBg: 'bg-invest/15 text-[#496A8E] dark:text-[#9AB7D8]',
    text: 'Keep your recurring contributions, shares, funds and gold together. Compare live prices with what you paid.'
  },
  {
    icon: RepeatIcon,
    title: 'Subscriptions',
    iconBg: 'bg-[#A8829E]/15 text-[#875D7C] dark:text-[#D5B0CB]',
    text: 'Check when your gym or streaming plan renews and how much you pay each month.'
  },
  {
    icon: UploadIcon,
    title: 'Bills and statements',
    href: '/receipt-scanner',
    iconBg: 'bg-[#C4924A]/15 text-[#946B2B] dark:text-[#DFB575]',
    text: 'Upload a receipt or bank statement. Review the entries and choose which ones to save.'
  }
];

export const LANDING_FAQS = [
  {
    q: 'How do custom tracker agents work?',
    a: 'In Settings, give your agent a name, an icon, up to 6 stats with units (such as Distance in km or Pages read) and short plain-language instructions. It joins your sidebar immediately with its own totals and chart, and starts logging whenever you mention it in chat.'
  },
  {
    q: 'Can I write or speak in any language?',
    a: 'Yes. Type or speak naturally in whatever language you prefer, or even mix two languages in one sentence. MeSarva understands your message, logs the right entries and replies in the same language.'
  },
  {
    q: 'Does MeSarva estimate calories and protein for everyday meals?',
    a: 'Yes. Home-cooked meals, snacks and restaurant dishes from any cuisine are logged with estimated calories, protein, carbs and fat against daily targets worked out from your body profile.'
  },
  {
    q: 'Can I import bank statements or bills instead of typing?',
    a: 'Yes. Upload a bank statement PDF or CSV, or a photo of a bill. MeSarva reads the entries and lets you review and choose which rows to save.'
  },
  {
    q: 'Can I use MeSarva from ChatGPT, Claude or Gemini?',
    a: 'Yes. Connect ChatGPT, Claude or Gemini CLI to the MeSarva MCP server. You choose which assistants can read your records, log entries or create trackers. Each one works with the same MeSarva account. Custom connector availability depends on your plan and workspace.'
  },
  {
    q: 'Can I use my own AI API key?',
    a: 'Yes. You can connect your own key in Settings from supported providers including Google Gemini, OpenAI, Anthropic Claude, Groq, OpenRouter and DeepSeek.'
  }
];

export function LandingPage() {
  return <LandingPageView {...useTheme()} />;
}

export function LandingPageView({ theme, toggle }: ReturnType<typeof useTheme>) {
  return (
    <div className="landing min-h-screen bg-canvas text-ink">
      <PublicHeader theme={theme} toggle={toggle} home />

      <main>
        {/* ACT 1: Centered commanding product hero + floating live split-workspace */}
        <div className="landing-hero-wrap overflow-hidden">
          <div aria-hidden="true" className="landing-hero-grid pointer-events-none absolute inset-0" />
          <section className="landing-width relative pb-14 pt-12 sm:pb-24 sm:pt-16 lg:pt-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="landing-label">Personal tracking &amp; custom AI agents · Any language</p>
              <h1 className="landing-display mt-6 text-[clamp(2rem,8.9vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
                MeSarva{' '}
                <span className="landing-hero-accent block">Your AI life tracker</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink/75 sm:text-xl sm:leading-relaxed">
                Speak or type naturally in any language. MeSarva logs your expenses, meals, investments and subscriptions, lets you build custom AI tracker agents, and turns one message into live dashboards.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                <a
                  href="/register"
                  className="btn-primary rounded-full px-7 py-3.5 text-sm shadow-lift max-[360px]:px-4 max-[360px]:text-xs sm:px-8 sm:text-base"
                >
                  Get started <ChevronRightIcon className="h-4 w-4" />
                </a>
                <a
                  href="#demo"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/90 px-6 py-3.5 text-sm font-medium text-ink shadow-sm transition hover:border-brand-300 hover:bg-surface max-[360px]:px-4 max-[360px]:text-xs sm:text-base"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-brand-600">
                    <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <path d="M10 7.5 17 12l-7 4.5Z" fill="currentColor" />
                  </svg>
                  Watch the demo
                </a>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-ink/70 sm:text-sm">
                <a href="#privacy" className="inline-flex items-center gap-1.5 font-medium text-brand-700 hover:underline">
                  <ShieldCheckIcon className="h-4 w-4 shrink-0" />
                  Your chats and entries are encrypted
                  <ChevronRightIcon className="h-3.5 w-3.5 shrink-0" />
                </a>
                <span className="text-ink/60">
                  Free to start · Voice &amp; chat ·{' '}
                  <a href="/connect" className="font-medium text-brand-700 hover:underline">
                    Optional MCP for ChatGPT, Claude &amp; Gemini
                  </a>
                </span>
              </div>
            </div>

            <div className="mx-auto mt-10 max-w-5xl sm:mt-14">
              <SampleEntry />
            </div>
          </section>
        </div>

        {/* ACT 2: Full-width Deep Botanical Cinema Stage for the V2 walkthrough */}
        <section id="how" aria-labelledby="how-title" className="landing-cinema py-16 sm:py-24">
          <div className="landing-width">
            <div className="mx-auto max-w-2xl text-center">
              <p className="landing-label-dark">68-second real walkthrough</p>
              <h2 id="how-title" className="landing-title mt-4 text-[#FAF8F2]">How it works</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#D2E6DC]/80 sm:text-base">
                Watch a live account go from sign-up to multi-agent logging, a custom Workouts tracker and every updated dashboard.
              </p>
            </div>

            <div className="mx-auto mt-10 max-w-4xl scroll-mt-24 sm:mt-12" id="demo">
              <ProductFilm />
            </div>

            <ol className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-4 sm:mt-12 lg:grid-cols-3">
              {steps.map(({ num, icon: Icon, title, text }) => (
                <li key={title} className="landing-cinema-step rounded-2xl p-5 backdrop-blur-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#9AE3C3]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="landing-display text-xs font-semibold tracking-[0.16em] text-[#9AE3C3]/70">
                      {num}
                    </span>
                  </div>
                  <h3 className="landing-display mt-4 text-lg font-semibold tracking-tight text-[#FAF8F2]">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#D2E6DC]/75">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ACT 3: Signature USP Custom AI Agent Studio */}
        <CustomAgentsShowcase />

        {/* ACT 4: True 12-column Asymmetrical Visual Bento Grid */}
        <TrackersBento />

        {/* ACT 4B: Optional USP — Connect External AI Assistants via MCP */}
        <ConnectAiUsp />

        {/* ACT 5: Privacy Vault */}
        <Privacy />

        {/* ACT 6: 2-Column Editorial FAQ */}
        <Faq />

        {/* ACT 7: Bold Deep-Botanical Closing CTA */}
        <section aria-labelledby="start-title" className="landing-width py-14 sm:py-24">
          <div className="landing-cta-dark relative isolate overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-14 sm:py-20">
            <svg
              aria-hidden="true"
              viewBox="0 0 420 420"
              className="pointer-events-none absolute -left-24 -bottom-24 -z-10 h-80 w-80 text-[#9AE3C3]/10"
            >
              <circle cx="210" cy="210" r="190" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="210" cy="210" r="135" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <p className="landing-label-dark">Ready in under a minute</p>
            <h2 id="start-title" className="landing-title mt-4 text-[#FAF8F2]">What did you do today?</h2>
            <p className="mx-auto mt-3 max-w-xl leading-relaxed text-[#D8EBE1]/85 sm:text-lg">
              Start with lunch, your commute or build your own tracker agent in under a minute.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-[#9AE3C3] px-7 py-3.5 text-sm font-semibold text-[#0B2822] shadow-lift transition hover:bg-[#B2EED4] sm:text-base"
              >
                Create an account <ChevronRightIcon className="h-4 w-4" />
              </a>
              <a
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-medium text-[#FAF8F2] transition hover:bg-white/15 sm:text-base"
              >
                Sign in
              </a>
            </div>
          </div>
        </section>
        <section id="guides" aria-labelledby="guides-title" className="landing-width py-14 sm:py-20">
          <h2 id="guides-title" className="landing-title">MeSarva guides</h2>
          <nav aria-label="Guides" className="mt-6 grid gap-x-9 sm:grid-cols-2 lg:grid-cols-3">
            {articleSlugs.map(slug => (
              <a key={slug} href={'/' + slug}
                className="flex items-center justify-between gap-3 border-b border-line py-4 font-medium hover:text-brand-600">
                {readingList[slug]} <ChevronRightIcon className="h-4 w-4" />
              </a>
            ))}
          </nav>
        </section>
      </main>

      <footer className="border-t border-line bg-surface/70">
        <div className="landing-width flex flex-wrap items-center justify-between gap-6 py-9 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <a href="/" className="flex rounded-lg" aria-label="Back to MeSarva home"><BrandLogo className="w-32" /></a>
            <p className="text-xs text-ink/65">© {new Date().getFullYear()} MeSarva</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-5 font-medium text-ink/80">
            <a href="/connect" className="hover:text-brand-600 hover:underline">Connect via MCP</a>
            <a href="/custom-ai-trackers" className="hover:text-brand-600 hover:underline">Custom AI trackers</a>
            <a href="/ai-expense-tracker" className="hover:text-brand-600 hover:underline">Expense tracker</a>
            <a href="/meal-calorie-tracker" className="hover:text-brand-600 hover:underline">Meal tracker</a>
            <a href="#privacy" className="hover:text-brand-600 hover:underline">Data protection</a>
            <a href="/login" className="hover:text-brand-600 hover:underline">Sign in</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function TrackersBento() {
  return (
    <section id="trackers" aria-labelledby="trackers-title" className="border-b border-line bg-surface py-16 sm:py-24">
      <div className="landing-width">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="landing-label">Built-in + extensible</p>
            <h2 className="landing-title mt-4" id="trackers-title">What you can track in MeSarva</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/75 sm:text-base">
              Six focused areas under one quiet roof, each with live charts, natural search and downloadable reports.
            </p>
          </div>
          <a href="/register" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
            Explore your workspace <ChevronRightIcon className="h-4 w-4" />
          </a>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 lg:grid-cols-12">
          {/* 1. Custom AI agents — 7 cols featured */}
          <li className="landing-bento-card landing-bento-featured flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8E7CC3]/15 text-[#6853A8] dark:text-[#C5B6F2]">
                  <SparkIcon className="h-5 w-5" />
                </span>
                <span className="landing-plum-chip rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide">
                  Signature USP
                </span>
              </div>
              <h3 className="landing-display mt-5 text-2xl font-semibold tracking-tight text-ink">
                Custom AI agents
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/75 sm:text-base">
                {features[0].text}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  { label: 'Runs', val: '14 km', tint: 'bg-[#8E7CC3]/12 text-[#5B479A] dark:text-[#CFC2F5]' },
                  { label: 'Books', val: '32 pages', tint: 'bg-brand-50 text-brand-700' },
                  { label: 'Water', val: '2.2 L', tint: 'bg-invest/15 text-[#426286] dark:text-[#9AB7D8]' },
                  { label: 'Sleep', val: '7.5 hrs', tint: 'bg-expense/15 text-[#945A2D] dark:text-[#E2A87C]' }
                ].map((chip) => (
                  <div key={chip.label} className="rounded-xl border border-line bg-surface/90 px-3 py-2.5">
                    <p className="text-[11px] text-ink/60">{chip.label}</p>
                    <p className={`mt-1 inline-block rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums ${chip.tint}`}>
                      {chip.val}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <a
              href="/custom-ai-trackers"
              className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
            >
              Learn more <ChevronRightIcon className="h-3.5 w-3.5" />
            </a>
          </li>

          {/* 2. Expenses — 5 cols */}
          <li className="landing-bento-card flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-5">
            <div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-expense/15 text-[#A56738] dark:text-[#E2A87C]">
                <WalletIcon className="h-5 w-5" />
              </span>
              <h3 className="landing-display mt-5 text-2xl font-semibold tracking-tight text-ink">Expenses</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/75 sm:text-base">{features[1].text}</p>
              <div className="mt-5 rounded-2xl border border-line bg-canvas p-4">
                <div className="flex items-center justify-between text-xs font-medium text-ink/70">
                  <span>Category split</span>
                  <span className="font-semibold tabular-nums text-ink">₹330 today</span>
                </div>
                <div className="mt-2.5 flex h-2.5 overflow-hidden rounded-full bg-line">
                  <span className="w-[76%] bg-[#C08457]" />
                  <span className="w-[24%] bg-[#6B87A8]" />
                </div>
                <div className="mt-2.5 flex justify-between text-[11px] text-ink/65">
                  <span>Food · 76%</span>
                  <span>Transport · 24%</span>
                </div>
              </div>
            </div>
            <a
              href="/ai-expense-tracker"
              className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
            >
              Learn more <ChevronRightIcon className="h-3.5 w-3.5" />
            </a>
          </li>

          {/* 3. Meals — 5 cols */}
          <li className="landing-bento-card flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-5">
            <div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-health/15 text-brand-700">
                <LeafIcon className="h-5 w-5" />
              </span>
              <h3 className="landing-display mt-5 text-2xl font-semibold tracking-tight text-ink">Meals</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/75 sm:text-base">{features[2].text}</p>
              <div className="mt-5 space-y-2.5 rounded-2xl border border-line bg-canvas p-4">
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-ink/70">Daily energy estimate</span>
                    <span className="font-semibold tabular-nums text-ink">520 / 2,000 kcal</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line">
                    <span className="block h-full w-[32%] rounded-full bg-[#4E7C6B]" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-ink/70">Protein estimate</span>
                    <span className="font-semibold tabular-nums text-ink">34 g / 90 g</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line">
                    <span className="block h-full w-[38%] rounded-full bg-[#6B87A8]" />
                  </div>
                </div>
              </div>
            </div>
            <a
              href="/meal-calorie-tracker"
              className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
            >
              Learn more <ChevronRightIcon className="h-3.5 w-3.5" />
            </a>
          </li>

          {/* 4. Bills and statements — 7 cols */}
          <li className="landing-bento-card flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-7">
            <div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C4924A]/15 text-[#946B2B] dark:text-[#DFB575]">
                <UploadIcon className="h-5 w-5" />
              </span>
              <h3 className="landing-display mt-5 text-2xl font-semibold tracking-tight text-ink">
                Bills and statements
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/75 sm:text-base">{features[5].text}</p>
              <div className="mt-5 rounded-2xl border border-line bg-canvas p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5 text-xs">
                  <span className="font-semibold text-ink">statement.pdf · Review before saving</span>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-semibold text-brand-700">3 rows extracted</span>
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
                  {[
                    ['Grocery run', '$42'],
                    ['Internet bill', '$55'],
                    ['Transit pass', '$28']
                  ].map(([name, amt]) => (
                    <div key={name} className="flex items-center justify-between rounded-xl border border-line bg-surface px-3 py-2">
                      <span className="inline-flex items-center gap-1.5 text-ink/80">
                        <CheckIcon className="h-3.5 w-3.5 text-brand-600" />
                        {name}
                      </span>
                      <span className="font-semibold tabular-nums text-ink">{amt}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <a href="/receipt-scanner" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
              Review a receipt <ChevronRightIcon className="h-3.5 w-3.5" />
            </a>
          </li>

          {/* 5. Investments — 6 cols */}
          <li className="landing-bento-card flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-6">
            <div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-invest/15 text-[#496A8E] dark:text-[#9AB7D8]">
                <TrendIcon className="h-5 w-5" />
              </span>
              <h3 className="landing-display mt-5 text-2xl font-semibold tracking-tight text-ink">Investments</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/75 sm:text-base">{features[3].text}</p>
            </div>
            <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-line bg-canvas px-4 py-3.5">
              <div>
                <p className="text-xs text-ink/60">Index fund · Monthly</p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums text-ink">$500</p>
              </div>
              <svg aria-hidden="true" viewBox="0 0 120 38" className="h-9 w-28 text-[#6B87A8]">
                <path
                  d="M4 32 C 22 30, 34 24, 52 20 C 70 16, 88 12, 116 4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="116" cy="4" r="3" fill="currentColor" />
              </svg>
            </div>
            <a href="/investment-tracker" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
              Track contributions <ChevronRightIcon className="h-3.5 w-3.5" />
            </a>
          </li>

          {/* 6. Subscriptions — 6 cols */}
          <li className="landing-bento-card flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-6">
            <div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A8829E]/15 text-[#875D7C] dark:text-[#D5B0CB]">
                <RepeatIcon className="h-5 w-5" />
              </span>
              <h3 className="landing-display mt-5 text-2xl font-semibold tracking-tight text-ink">Subscriptions</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/75 sm:text-base">{features[4].text}</p>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-canvas px-4 py-3.5">
              <div>
                <p className="text-sm font-semibold text-ink">Spotify · Music</p>
                <p className="text-xs text-ink/60">Renews monthly · ₹1,428 / year</p>
              </div>
              <span className="rounded-full bg-[#A8829E]/15 px-3 py-1 text-xs font-semibold tabular-nums text-[#875D7C] dark:text-[#D5B0CB]">
                ₹119 / mo
              </span>
            </div>
            <a href="/subscription-tracker" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
              Compare renewals <ChevronRightIcon className="h-3.5 w-3.5" />
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}

const AGENT_BLUEPRINTS = [
  {
    name: 'Workouts',
    slug: 'workouts',
    icon: DumbbellIcon,
    stats: ['Distance (km)', 'Duration (mins)'],
    instructions: 'Log runs, gym sessions and cycling workouts with distance and duration.',
    message: 'Ran 5 km in 28 mins this morning.',
    saved: [
      { label: 'Distance', value: '5 km' },
      { label: 'Duration', value: '28 mins' }
    ]
  },
  {
    name: 'Books',
    slug: 'books',
    icon: BookIcon,
    stats: ['Title (text)', 'Pages (pages)'],
    instructions: 'Record the book title and pages whenever I mention reading.',
    message: 'Read 32 pages of Atomic Habits before bed.',
    saved: [
      { label: 'Title', value: 'Atomic Habits' },
      { label: 'Pages', value: '32 pages' }
    ]
  },
  {
    name: 'Hydration',
    slug: 'hydration',
    icon: DropletIcon,
    stats: ['Water (ml)', 'Glasses (count)'],
    instructions: 'Track water intake whenever I mention glasses or litres.',
    message: 'Drank 3 glasses of water, about 750 ml.',
    saved: [
      { label: 'Water', value: '750 ml' },
      { label: 'Glasses', value: '3' }
    ]
  },
  {
    name: 'Sleep',
    slug: 'sleep',
    icon: MoonIcon,
    stats: ['Hours (hrs)', 'Quality (text)'],
    instructions: 'Log how long I slept and how rested I felt in the morning.',
    message: 'Slept 7.5 hrs last night, felt well rested.',
    saved: [
      { label: 'Hours', value: '7.5 hrs' },
      { label: 'Quality', value: 'Well rested' }
    ]
  }
];

function CustomAgentsShowcase() {
  const [active, setActive] = useState(0);
  const blueprint = AGENT_BLUEPRINTS[active];
  const Icon = blueprint.icon;

  return (
    <section id="agents" aria-labelledby="agents-title" className="landing-usp-band border-b border-line scroll-mt-20 py-16 sm:py-24">
      <div className="landing-width">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="landing-label">Only in MeSarva · Build your own AI tracker</p>
            <h2 id="agents-title" className="landing-title mt-4">
              Create your own tracker agent in seconds.
            </h2>
            <p className="mt-4 leading-relaxed text-ink/75 sm:text-lg">
              Expenses, meals, investments and subscriptions come built in. Want to track workouts, books, water or sleep too? Design your own agent in Settings and it starts working in chat straight away.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/register"
              className="btn-primary inline-flex rounded-full px-6 py-3.5 text-sm shadow-lift sm:text-base"
            >
              Build your first agent <ChevronRightIcon className="h-4 w-4" />
            </a>
            <a
              href="/custom-ai-trackers"
              className="btn-quiet rounded-full border border-line bg-surface/80 px-4 py-3 text-sm font-medium text-brand-700 hover:border-brand-300 sm:text-base"
            >
              Explore custom agent examples <ChevronRightIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* 3-pane interactive Custom Agent Studio */}
        <div
          aria-label="Custom agent preview"
          className="landing-agent-card mt-10 rounded-3xl border p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/80 pb-5">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a custom agent example">
              {AGENT_BLUEPRINTS.map((item, index) => {
                const TabIcon = item.icon;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    aria-pressed={index === active}
                    onClick={() => setActive(index)}
                    className="landing-agent-tab inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition sm:text-sm"
                  >
                    <TabIcon className="h-3.5 w-3.5" />
                    {item.name}
                  </button>
                );
              })}
            </div>
            <span className="landing-plum-chip rounded-full px-3 py-1 text-xs font-semibold">
              Interactive blueprint
            </span>
          </div>

          <div aria-live="polite" aria-atomic="true" className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* Pane 1: Define in Settings */}
            <div className="flex flex-col justify-between rounded-2xl border border-line bg-canvas p-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink/50">
                  01 · Define in Settings
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <span className="landing-plum-chip flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="landing-display text-base font-semibold text-ink sm:text-lg">{blueprint.name}</p>
                    <p className="text-xs text-ink/60">Sidebar page · /a/{blueprint.slug}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {blueprint.stats.map((stat) => (
                    <span key={stat} className="landing-agent-chip rounded-full px-2.5 py-1 text-xs font-medium">
                      {stat}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-4 rounded-xl border border-line/70 bg-surface px-3.5 py-2.5 text-xs leading-relaxed text-ink/75 sm:text-sm">
                “{blueprint.instructions}”
              </p>
            </div>

            {/* Pane 2: Say it in chat */}
            <div className="landing-example flex flex-col justify-between rounded-2xl p-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#A8DEC7]/75">
                  02 · Say it in chat
                </p>
                <p className="landing-message ml-auto mt-5 max-w-[92%] rounded-2xl rounded-br-sm px-4 py-3 text-sm font-medium leading-relaxed sm:text-base">
                  {blueprint.message}
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-white/10 bg-white/10 px-3.5 py-3 text-xs text-[#E5F4EC]">
                <p className="inline-flex items-center gap-1.5 font-semibold text-[#9AE3C3]">
                  <SparkIcon className="h-3.5 w-3.5" />
                  {blueprint.name} agent ran automatically
                </p>
                <p className="mt-1 opacity-80">Parsed plain words directly into your custom schema.</p>
              </div>
            </div>

            {/* Pane 3: Live tracker page */}
            <div className="flex flex-col justify-between rounded-2xl border border-line bg-canvas p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink/50">
                    03 · Saved to /a/{blueprint.slug}
                  </p>
                  <span className="h-2 w-2 rounded-full bg-brand-500" aria-hidden="true" />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3">
                  {blueprint.saved.map(({ label, value }) => (
                    <div key={label} className="rounded-xl border border-line bg-surface px-3.5 py-3">
                      <dt className="text-xs text-ink/60">{label}</dt>
                      <dd className="landing-display mt-1 text-base font-semibold tabular-nums text-ink sm:text-lg">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="mt-4 rounded-xl border border-line bg-surface px-3.5 py-2.5">
                <div className="flex items-center justify-between text-[11px] text-ink/60">
                  <span>Weekly trend</span>
                  <span className="font-medium text-brand-700">Totals &amp; chart live</span>
                </div>
                <svg aria-hidden="true" viewBox="0 0 220 40" className="mt-1.5 h-8 w-full text-[#8E7CC3]">
                  <path
                    d="M4 34 L 40 28 L 76 30 L 112 20 L 148 22 L 184 12 L 216 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="216" cy="6" r="3.5" fill="currentColor" />
                </svg>
              </div>
            </div>
          </div>

          <ul className="mt-6 grid grid-cols-1 gap-3 border-t border-line/80 pt-5 text-xs font-medium text-ink/85 sm:text-sm lg:grid-cols-3">
            {[
              'Pick a name, an icon and up to 10 fields (numbers, text, dates or dropdowns).',
              'Write short plain-English instructions so the assistant recognises your messages.',
              'Get a dedicated sidebar page with totals, status filters, charts and Excel export.'
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function ConnectAiUsp() {
  return (
    <section
      id="connect-ai"
      aria-labelledby="connect-ai-title"
      className="border-b border-line bg-canvas py-14 sm:py-20"
    >
      <div className="landing-width">
        <div className="landing-agent-card grid grid-cols-1 items-center gap-8 rounded-3xl border p-6 sm:p-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div className="min-w-0">
            <p className="landing-label">Works with your favourite AI · MeSarva MCP</p>
            <h2 id="connect-ai-title" className="landing-title mt-4">
              Already use ChatGPT, Claude or Gemini CLI? Connect them too.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink/75 sm:text-base sm:leading-relaxed">
              MeSarva works completely on its own with built-in chat, voice and live dashboards. When you want to check totals or log an entry from another AI assistant, connect it to the same encrypted account via MCP and choose exactly what it can access.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="/connect"
                className="btn-primary rounded-full px-6 py-3 text-sm shadow-card sm:text-base"
              >
                Set up Connect AI <ChevronRightIcon className="h-4 w-4" />
              </a>
              <span className="text-xs text-ink/60 sm:text-sm">
                Scoped OAuth · Disconnect anytime in Settings
              </span>
            </div>
          </div>

          <div className="min-w-0 space-y-3.5 rounded-2xl border border-line bg-canvas p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold uppercase tracking-[0.1em] text-brand-700">
                One remote MCP server
              </span>
              <span className="text-ink/60">ChatGPT · Claude · Gemini CLI</span>
            </div>
            <div className="landing-example rounded-xl px-4 py-3 font-mono text-xs text-[#E7FAF1] sm:text-sm">
              https://mesarva.com/mcp
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
              {[
                ['Read', 'Summaries & history'],
                ['Log', 'Expenses, meals & habits'],
                ['Agents', 'Create custom trackers'],
                ['Chat', 'Run your MeSarva AI']
              ].map(([scope, desc]) => (
                <div key={scope} className="rounded-xl border border-line bg-surface px-3 py-2.5">
                  <p className="font-semibold text-brand-700">{scope}</p>
                  <p className="mt-0.5 text-ink/65">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Privacy() {
  return (
    <section id="privacy" aria-labelledby="privacy-title" className="landing-width scroll-mt-24 pt-14 sm:pt-20">
      <div className="landing-privacy relative isolate grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl px-6 py-10 sm:p-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:p-16">
        <svg
          aria-hidden="true"
          viewBox="0 0 420 420"
          className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 text-[#9AE3C3]/10"
        >
          <circle cx="210" cy="210" r="190" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="210" cy="210" r="140" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="210" cy="210" r="90" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <div>
          <div className="landing-lock mb-5 flex h-12 w-12 items-center justify-center rounded-2xl">
            <ShieldCheckIcon className="h-6 w-6" />
          </div>
          <h2 id="privacy-title" className="landing-title text-[#FAF8F2]">How we protect your data</h2>
          <p className="mt-4 leading-relaxed text-[#E3EFE9]/85 sm:text-lg">
            We encrypt your chats, expenses, investments, meals and tracker entries before saving them.
          </p>
          <a
            href="/privacy.html"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-[#A5EBD0] transition hover:bg-white/15"
          >
            Who can access my data? <ChevronRightIcon className="h-4 w-4 shrink-0" />
          </a>
        </div>
        <ul className="space-y-3.5 text-sm font-medium sm:text-base">
          {[
            'Other users can’t see your records.',
            'Your chats and entries stay off the admin dashboard.',
            'We keep the encryption key separate from the database.'
          ].map((point) => (
            <li key={point} className="landing-privacy-row flex items-start gap-3.5 rounded-2xl px-4 py-4 text-[#FAF8F2]">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#9AE3C3]/15 text-[#9AE3C3]">
                <CheckIcon className="h-4 w-4" />
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="landing-width pt-16 sm:pt-24">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
        <div>
          <p className="landing-label">Quick answers</p>
          <h2 id="faq-title" className="landing-title mt-4">Common questions</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink/75 sm:text-base">
            Everything about multilingual logging, everyday meal estimates, bank statement imports, custom agents and using your own AI key.
          </p>
        </div>
        <div className="space-y-3">
          {LANDING_FAQS.map(({ q, a }) => (
            <details
              key={q}
              className="group rounded-2xl border border-line bg-surface px-5 py-4 transition open:border-brand-300/80 open:shadow-card"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink sm:text-base">
                <span>{q}</span>
                <ChevronDownIcon className="h-4 w-4 shrink-0 text-ink/55 transition group-open:rotate-180 group-open:text-brand-600" />
              </summary>
              <p className="mt-3 border-t border-line/70 pt-3 text-sm leading-relaxed text-ink/75 sm:text-base">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

const examples = [
  {
    label: 'Lunch',
    question: 'How much did I spend on food?',
    answer: 'You spent $14 on lunch.',
    message: 'Had a grilled chicken bowl for lunch, spent $14.',
    agents: ['Expense Agent', 'Health Agent'],
    activeNav: 'Health',
    kpiA: { label: 'Spent today', value: 'USD 14', note: 'Food category' },
    kpiB: { label: 'Estimated meal', value: '~480 kcal', note: '36 g protein est.' },
    curve: 'M6 48 C 44 46, 78 44, 118 36 C 156 28, 190 22, 234 10',
    bars: [
      { name: 'Food', pct: '100%', tone: 'bg-[#C08457]' },
      { name: 'Daily energy', pct: '24%', tone: 'bg-[#4E7C6B]' }
    ],
    entries: [
      { label: 'Food expense', value: '$14', icon: WalletIcon, tint: 'bg-expense/15 text-ink' },
      { label: 'Lunch', value: 'Grilled chicken bowl', icon: LeafIcon, tint: 'bg-health/15 text-brand-700' }
    ]
  },
  {
    label: 'Auto & chai (Hinglish)',
    question: 'Aaj total kitna kharcha hua?',
    answer: 'Aaj aapne total ₹120 kharch kiye: ₹80 auto aur ₹40 chai.',
    message: 'Auto ko ₹80 diye aur ₹40 ki chai pi.',
    agents: ['Expense Agent'],
    activeNav: 'Expenses',
    kpiA: { label: 'Spent today', value: '₹120', note: '2 transactions split' },
    kpiB: { label: 'Top category', value: 'Transport', note: '67% of today' },
    curve: 'M6 50 C 48 48, 86 38, 126 30 C 168 24, 198 18, 234 14',
    bars: [
      { name: 'Transport', pct: '67%', tone: 'bg-[#6B87A8]' },
      { name: 'Food & chai', pct: '33%', tone: 'bg-[#C08457]' }
    ],
    entries: [
      { label: 'Travel expense', value: '₹80', icon: WalletIcon, tint: 'bg-invest/15 text-ink' },
      { label: 'Food expense', value: '₹40', icon: WalletIcon, tint: 'bg-expense/15 text-ink' }
    ]
  },
  {
    label: 'Reading',
    question: 'How much did I read?',
    answer: 'You read 24 pages at the café.',
    message: 'Grabbed a $6 latte at the café and read 24 pages.',
    agents: ['Expense Agent', 'Custom Agent'],
    activeNav: 'Reading',
    kpiA: { label: 'Coffee spend', value: 'USD 6', note: 'Logged under Food' },
    kpiB: { label: 'Reading streak', value: '1 session', note: 'Logged via chat' },
    curve: 'M6 46 C 42 40, 82 32, 120 26 C 158 18, 196 14, 234 6',
    bars: [
      { name: 'Custom agent goal', pct: '80%', tone: 'bg-[#8E7CC3]' },
      { name: 'Food budget', pct: '15%', tone: 'bg-[#C08457]' }
    ],
    entries: [
      { label: 'Coffee expense', value: '$6', icon: WalletIcon, tint: 'bg-expense/15 text-ink' },
      { label: 'My reading tracker', value: '24 pages', icon: BookIcon, tint: 'bg-invest/15 text-ink' }
    ]
  }
];

function SampleEntry() {
  const [selected, setSelected] = useState(0);
  const [answered, setAnswered] = useState(false);
  const example = examples[selected];

  return (
    <section
      aria-label="Sample entry"
      className="landing-workspace overflow-hidden rounded-3xl sm:rounded-[2rem]"
    >
      {/* Unified desktop app window bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas/80 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-expense/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-line" />
          </span>
          <h2 className="text-xs font-semibold text-ink/80 sm:text-sm">Try an example</h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Choose an example">
          {examples.map(({ label }, index) => (
            <button
              type="button"
              key={label}
              className="landing-agent-tab rounded-full border px-3 py-1.5 max-[360px]:px-2 text-xs font-medium transition sm:px-4"
              aria-pressed={index === selected}
              onClick={() => {
                setSelected(index);
                setAnswered(false);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        <span className="hidden rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-medium text-brand-700 md:inline-block">
          Sample data only
        </span>
      </div>

      {/* Split living workspace: Interactive Assistant (left) + Synced Live Dashboard (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.06fr_0.94fr]">
        {/* Left: Dark botanical Assistant Chat */}
        <div className="landing-example relative isolate flex flex-col justify-between p-5 sm:p-7">
          <svg
            aria-hidden="true"
            viewBox="0 0 420 420"
            className="pointer-events-none absolute -right-16 -top-16 -z-10 h-64 w-64 text-[#9AE3C3]/10"
          >
            <circle cx="210" cy="210" r="180" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="210" cy="210" r="125" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>

          <div aria-live="polite" aria-atomic="true">
            <div className="flex items-center justify-between gap-2 text-xs text-[#CFE6DA]/80">
              <span className="font-semibold text-[#FAF8F2]">MeSarva Assistant</span>
              <div className="flex flex-wrap gap-1.5">
                {example.agents.map((agent) => (
                  <span
                    key={agent}
                    className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-[#A6ECD0]"
                  >
                    {agent}
                  </span>
                ))}
              </div>
            </div>

            <p className="landing-message ml-auto text-balance mt-5 max-w-[92%] rounded-2xl rounded-br-sm px-4 py-3 text-sm font-medium leading-relaxed shadow-sm sm:px-5 sm:py-3.5 sm:text-base">
              {example.message}
            </p>

            <div className="mt-4 flex items-center gap-2.5 text-xs font-medium text-[#D8EFE4] sm:text-sm">
              <img src="/brand/mesarva-mark-reverse.svg" width="24" height="21" alt="MeSarva" />
              1 message, 2 entries
            </div>

            <dl className="mt-2.5 divide-y divide-line rounded-2xl rounded-tl-sm bg-surface px-4 py-1 text-ink shadow-card">
              {example.entries.map(({ label, value, icon: Icon, tint }) => (
                <div className="flex flex-wrap items-center justify-between gap-2 py-3" key={label}>
                  <dt className="flex items-center gap-2.5 text-xs font-medium text-ink/80 sm:text-sm">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${tint}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    {label}
                  </dt>
                  <dd className="text-sm font-semibold tabular-nums sm:text-base">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-4">
            <button
              type="button"
              className="landing-question flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left text-sm font-medium transition"
              aria-expanded={answered}
              aria-controls="sample-answer"
              onClick={() => setAnswered(!answered)}
            >
              {example.question}
              {answered ? <ChevronDownIcon className="h-4 w-4 shrink-0" /> : <SendIcon className="h-4 w-4 shrink-0" />}
            </button>
            <p
              id="sample-answer"
              aria-live="polite"
              hidden={!answered}
              className="mt-2.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-sm leading-relaxed text-[#F5FBF8]"
            >
              {example.answer}
            </p>
          </div>
        </div>

        {/* Right: Synced Live Overview Preview */}
        <div className="flex flex-col justify-between bg-canvas/70 p-5 sm:p-7">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.1em] text-brand-700">
                Live synced dashboard
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink/60">
                <span className="h-2 w-2 rounded-full bg-brand-500" aria-hidden="true" />
                Updated instantly
              </span>
            </div>

            {/* Mini nav pills showing which MeSarva pages react */}
            <div className="mt-3.5 flex flex-wrap gap-1.5 text-[11px] font-medium">
              {['Overview', 'Expenses', 'Health', 'Reading'].map((tab) => (
                <span
                  key={tab}
                  className={`rounded-lg px-2.5 py-1 ${
                    tab === example.activeNav || tab === 'Overview'
                      ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200/70'
                      : 'bg-surface/70 text-ink/55'
                  }`}
                >
                  {tab}
                </span>
              ))}
            </div>

            {/* Dynamic KPI tiles */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-line bg-surface p-3.5 shadow-sm">
                <p className="text-[11px] text-ink/60">{example.kpiA.label}</p>
                <p className="landing-display mt-1 text-xl font-semibold tabular-nums text-ink sm:text-2xl">
                  {example.kpiA.value}
                </p>
                <p className="mt-0.5 text-[11px] text-brand-700">{example.kpiA.note}</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-3.5 shadow-sm">
                <p className="text-[11px] text-ink/60">{example.kpiB.label}</p>
                <p className="landing-display mt-1 text-xl font-semibold tabular-nums text-ink sm:text-2xl">
                  {example.kpiB.value}
                </p>
                <p className="mt-0.5 text-[11px] text-ink/60">{example.kpiB.note}</p>
              </div>
            </div>

            {/* Crisp dynamic SVG sparkline card */}
            <div className="mt-3.5 rounded-2xl border border-line bg-surface p-4 shadow-sm">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink">7-day rhythm</span>
                <span className="text-[11px] text-ink/55">Auto-updated from chat</span>
              </div>
              <svg aria-hidden="true" viewBox="0 0 240 56" className="mt-2 h-14 w-full text-brand-600">
                <defs>
                  <linearGradient id="ms-spark-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                <path d={`${example.curve} L 234 56 L 6 56 Z`} fill="url(#ms-spark-fill)" />
                <path
                  d={example.curve}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="234" cy="10" r="3.5" fill="currentColor" />
              </svg>
            </div>
          </div>

          {/* Dynamic breakdown meters */}
          <div className="mt-3.5 space-y-2.5 rounded-2xl border border-line bg-surface p-4 shadow-sm">
            {example.bars.map((bar) => (
              <div key={bar.name}>
                <div className="flex justify-between text-xs">
                  <span className="text-ink/75">{bar.name}</span>
                  <span className="font-semibold tabular-nums text-ink">{bar.pct}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-line/80">
                  <span className={`block h-full rounded-full ${bar.tone}`} style={{ width: bar.pct }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductFilm() {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="mx-auto w-full min-w-0">
      <div className="landing-video-frame overflow-hidden rounded-2xl p-2 sm:rounded-3xl sm:p-3">
        <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-1 text-xs text-[#D0E6DC]/75">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#9AE3C3]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#E8B87D]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
          </div>
          <span className="truncate font-medium text-[#FAF8F2]/85">mesarva.com · 68-second guided walkthrough</span>
          <span className="hidden rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#9AE3C3] sm:inline-block">
            1:08 HD
          </span>
        </div>
        <video
          aria-label="MeSarva product demo"
          aria-describedby="demo-caption"
          className="aspect-video h-auto w-full rounded-xl bg-[#0A1F1B] sm:rounded-2xl"
          width="1600"
          height="900"
          controls
          playsInline
          preload="none"
          poster="/demo/mesarva-demo.jpg"
          onError={() => setFailed(true)}
          onLoadedData={() => setFailed(false)}
        >
          <source
            src="/demo/mesarva-demo.mp4"
            type="video/mp4"
            onError={() => setFailed(true)}
          />
          <track kind="captions" src="/demo/mesarva-demo.vtt" srcLang="en" label="English" />
          Your browser cannot play this video. Read the transcript below.
        </video>
      </div>
      <figcaption id="demo-caption" className="mt-3.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#CFE4DA]/80">
        <span className="font-medium text-[#FAF8F2]">One message. Everything in its place.</span>
        <span>Product demo · Sample data</span>
      </figcaption>
      {failed && (
        <p role="status" className="mt-3 text-sm text-[#F4A582]">
          The demo could not load. You can read the transcript below.
        </p>
      )}
      <details className="mt-3 text-xs text-[#CFE4DA]/80">
        <summary className="w-fit cursor-pointer rounded py-1 hover:text-[#FAF8F2]">Video transcript</summary>
        <div className="mt-2 max-w-3xl space-y-2 text-sm leading-relaxed text-[#E3F1EA]/90">
          <p>A 68-second guided walkthrough of MeSarva using a test account. Step 1: Create your private space in seconds and preview the quick guided tour.</p>
          <p>Step 2: Say your day in one message. Type "Spent 250 on lunch and 80 on an auto. Had 2 rotis, 1 bowl of dal and 100g paneer for dinner." The Expense and Health agents save INR 330 (INR 250 for lunch, INR 80 for transport) and estimate dinner at 520 kcal and 24 g protein.</p>
          <p>Step 3: Log SIPs and subscriptions in the same chat thread, recording an INR 10,000 Nifty 50 SIP and Spotify at INR 119 a month.</p>
          <p>Step 4 and Step 5: Open Settings to build a custom Workouts agent tracking Distance (km) and Duration (mins), then type "Ran 5 km in 28 mins this morning" to log straight to its new tracker page.</p>
          <p>Step 6: Tour the automatically updated Overview, Expenses, Health, Investments, Subscriptions and Month review dashboards. MeSarva. Your day, connected.</p>
        </div>
      </details>
    </figure>
  );
}
