/** Public content is also rendered at build time without account or API state. */
import { useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { BrandLogo } from '@/components/ui/BrandLogo';
import {
  BookIcon, ChatIcon, CheckIcon, ChevronDownIcon, ChevronRightIcon, LeafIcon,
  MicIcon, MoonIcon, RepeatIcon, SendIcon, ShieldCheckIcon, SparkIcon, SunIcon,
  TrendIcon, UploadIcon, WalletIcon
} from '@/components/ui/Icons';
import './landing.css';

const steps = [
  { icon: MicIcon, title: 'Tell MeSarva what happened', text: 'Speak or type in English, Hinglish or a mix of both.' },
  { icon: SparkIcon, title: 'Check your entries', text: 'One lunch message can log a meal and an expense. Edit either one whenever you like.' },
  { icon: ChatIcon, title: 'Ask about your day', text: '“How much did I spend on food?” MeSarva checks your records and adds it up.' }
];

const features = [
  { icon: WalletIcon, title: 'Expenses', text: 'See where your money went this month, from the morning auto to the weekend shop.' },
  { icon: LeafIcon, title: 'Meals', text: 'Track each meal with calorie and protein estimates, and see how close you are to your daily goals.' },
  { icon: TrendIcon, title: 'Investments', text: 'Keep your SIPs, shares, funds and gold together. Compare share prices with what you paid.' },
  { icon: RepeatIcon, title: 'Subscriptions', text: 'Check when your gym or streaming plan renews and how much you pay each month.' },
  { icon: BookIcon, title: 'Your own trackers', text: 'Count pages read, workouts or hours slept. Choose what you want to remember.' },
  { icon: UploadIcon, title: 'Bills and statements', text: 'Upload a bill or bank statement. Review the entries and choose which ones to save.' }
];

export const LANDING_FAQS = [
  {
    q: 'Can I log expenses and meals in Hinglish or by voice?',
    a: 'Yes. Speak or type naturally in English, Hinglish or a mix of both, such as "Dinner mein paneer aur 2 roti khayi, ₹180 lage." One message can record both a meal and an expense.'
  },
  {
    q: 'Does MeSarva estimate calories and protein for Indian meals?',
    a: 'Yes. Everyday Indian home food and restaurant dishes are logged with estimated calories, protein, carbs and fat against daily targets worked out from your body profile.'
  },
  {
    q: 'Can I import bank statements or bills instead of typing?',
    a: 'Yes. Upload a bank statement PDF or CSV, or a photo of a bill. MeSarva reads the entries and lets you review and choose which rows to save.'
  },
  {
    q: 'Can I use my own AI API key?',
    a: 'Yes. You can connect your own key in Settings from supported providers including Google Gemini, OpenAI, Anthropic Claude, Groq, OpenRouter and DeepSeek.'
  },
  {
    q: 'Is MeSarva the same app as SaarthiOS?',
    a: 'Yes. MeSarva was previously called SaarthiOS. Your existing account, sign-in details and saved records continue to work on mesarva.com.'
  }
];

export function LandingPage() {
  return <LandingPageView {...useTheme()} />;
}

export function LandingPageView({ theme, toggle }: ReturnType<typeof useTheme>) {
  return (
    <div className="landing min-h-screen bg-canvas text-ink">
      <header className="border-b border-line">
        <div className="landing-width flex items-center justify-between gap-3 py-4 sm:py-5">
          <a href="/" aria-label="MeSarva home" className="flex rounded-lg">
            <BrandLogo className="w-32 sm:w-40" />
          </a>
          <nav aria-label="About MeSarva" className="hidden gap-9 text-sm font-medium text-ink/80 lg:flex">
            <a className="hover:text-brand-600" href="#how">How it works</a>
            <a className="hover:text-brand-600" href="#trackers">Trackers</a>
            <a className="hover:text-brand-600" href="#privacy">Privacy</a>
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
            <a href="/login" className="btn-quiet px-2 py-3 text-ink">Sign in</a>
            <a href="/register" className="btn-primary hidden rounded-full px-5 py-3 sm:inline-flex">Get started</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="landing-width grid grid-cols-1 items-center gap-7 py-9 sm:gap-12 sm:py-14 lg:grid-cols-2 lg:py-20">
          <div className="min-w-0">
            <p className="landing-label">Personal tracking in English &amp; Hinglish</p>
            <h1 className="mt-5 text-[clamp(2.35rem,11vw,4.5rem)] font-semibold leading-[1.06] tracking-[-0.065em] lg:text-[clamp(3.5rem,5.5vw,4.45rem)]">
              One message.{' '}
              <em className="block font-serif font-normal tracking-[-0.05em] text-brand-600">
                Your day, <span className="relative inline-block">logged.
                  <svg aria-hidden="true" viewBox="0 0 200 20" className="landing-stroke absolute -bottom-[0.33em] left-0 w-full">
                    <path fill="currentColor" d="M3 16C52 0 132 -3 195 9Q202 11 194 12C118 8 63 12 5 20Q0 20 3 16Z" />
                  </svg>
                </span>
              </em>
            </h1>
            <p className="mt-8 max-w-md text-base leading-relaxed text-ink/80 sm:mt-9 sm:text-lg sm:leading-relaxed">
              Speak or type in one chat. MeSarva tracks your expenses, meals and habits, then answers questions about your day.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-2 sm:gap-4">
              <a href="/register" className="btn-primary rounded-full px-4 py-3.5 max-[360px]:px-3 max-[360px]:text-xs sm:px-7 sm:text-base">
                Get started <ChevronRightIcon className="h-4 w-4" />
              </a>
              <a href="#demo" className="btn-quiet rounded-full px-2 py-3.5 text-ink max-[360px]:px-1 max-[360px]:text-xs sm:px-4 sm:text-base">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
                  <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M10 7.5 17 12l-7 4.5Z" fill="currentColor" />
                </svg>
                Watch the demo
              </a>
            </div>
            <a href="#privacy" className="mt-3 inline-flex items-center gap-1.5 rounded py-2 text-xs font-medium text-brand-700 hover:underline sm:text-sm">
              <ShieldCheckIcon className="h-4 w-4 shrink-0" />
              Your chats and entries are encrypted
              <ChevronRightIcon className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
          <SampleEntry />
        </section>

        <section id="how" aria-labelledby="how-title" className="border-y border-line bg-surface">
          <div className="landing-width grid grid-cols-1 items-center gap-8 py-12 sm:py-20 lg:grid-cols-[0.85fr_1.25fr] lg:gap-16">
            <div>
              <h2 id="how-title" className="landing-title">How it works</h2>
              <ol className="mt-7 space-y-6 sm:mt-9">
                {steps.map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-semibold tracking-tight sm:text-lg">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink/75 sm:text-base">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="min-w-0 scroll-mt-8" id="demo"><ProductFilm /></div>
          </div>
        </section>

        <section id="trackers" aria-labelledby="trackers-title" className="landing-width py-14 sm:py-24">
          <h2 className="landing-title" id="trackers-title">What you can track in MeSarva</h2>
          <ul className="mt-8 grid grid-cols-1 gap-x-12 gap-y-6 sm:mt-12 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="border-t border-brand-200 pt-5">
                <h3 className="flex items-center gap-3 text-lg font-semibold tracking-tight sm:text-xl">
                  <Icon className="h-6 w-6 text-brand-600" />{title}
                </h3>
                <p className="mt-2 leading-relaxed text-ink/75">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <Privacy />

        <Faq />

        <section aria-labelledby="start-title" className="landing-width py-16 text-center sm:py-24">
          <h2 id="start-title" className="landing-title">What did you do today?</h2>
          <p className="mt-4 leading-relaxed text-ink/75 sm:text-lg">Start with lunch, your commute or a few pages of a book.</p>
          <a href="/register" className="btn-primary mt-7 rounded-full px-7 py-3.5 sm:text-base">
            Create an account <ChevronRightIcon className="h-4 w-4" />
          </a>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="landing-width flex flex-wrap items-center justify-between gap-6 py-8 text-sm">
          <a href="/" className="flex rounded-lg" aria-label="Back to MeSarva home"><BrandLogo className="w-32" /></a>
          <p className="text-xs text-ink/70">© {new Date().getFullYear()} MeSarva · Formerly SaarthiOS</p>
          <nav aria-label="Footer" className="flex gap-5 font-medium">
            <a href="#privacy" className="hover:underline">Data protection</a>
            <a href="/login" className="hover:underline">Sign in</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function Privacy() {
  return (
    <section id="privacy" aria-labelledby="privacy-title" className="landing-width scroll-mt-6">
      <div className="landing-privacy grid grid-cols-1 items-center gap-6 rounded-3xl px-6 py-8 sm:p-12 lg:grid-cols-2 lg:gap-16 lg:p-16">
        <div>
          <div className="landing-lock mb-5 flex h-12 w-12 items-center justify-center rounded-2xl">
            <ShieldCheckIcon className="h-7 w-7" />
          </div>
          <h2 id="privacy-title" className="landing-title">How we protect your data</h2>
          <p className="mt-4 leading-relaxed text-ink/85 sm:text-lg">
            We encrypt your chats, expenses, investments, meals and tracker entries before saving them.
          </p>
        </div>
        <div>
          <ul className="space-y-4 font-medium">
            {[
              'Other users can’t see your records.',
              'Your chats and entries stay off the admin dashboard.',
              'We keep the encryption key separate from the database.'
            ].map(point => (
              <li key={point} className="flex items-start gap-3">
                <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                {point}
              </li>
            ))}
          </ul>
          <a href="/privacy.html" className="mt-5 inline-flex items-center gap-1 rounded py-2 font-semibold text-brand-700 underline underline-offset-4">
            Who can access my data? <ChevronRightIcon className="h-4 w-4 shrink-0" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="landing-width pt-14 sm:pt-20">
      <div className="mx-auto max-w-3xl">
        <h2 id="faq-title" className="landing-title">Common questions</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {LANDING_FAQS.map(({ q, a }) => (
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
  );
}

const examples = [
  {
    label: 'Lunch',
    question: 'How much did I spend on food?',
    answer: 'You spent ₹150 on lunch.',
    message: 'Lunch mein do roti aur dal khayi, ₹150 lage.',
    entries: [
      { label: 'Food expense', value: '₹150', icon: WalletIcon, tint: 'bg-expense/15 text-ink' },
      { label: 'Lunch', value: '2 rotis and dal', icon: LeafIcon, tint: 'bg-health/15 text-brand-700' }
    ]
  },
  {
    label: 'Auto and chai',
    question: 'What did I spend in total?',
    answer: 'You spent ₹120 in total. That’s ₹80 for the auto and ₹40 for chai.',
    message: 'I paid ₹80 for an auto and ₹40 for chai.',
    entries: [
      { label: 'Travel expense', value: '₹80', icon: WalletIcon, tint: 'bg-invest/15 text-ink' },
      { label: 'Food expense', value: '₹40', icon: WalletIcon, tint: 'bg-expense/15 text-ink' }
    ]
  },
  {
    label: 'Reading',
    question: 'How much did I read?',
    answer: 'You read 24 pages at the café.',
    message: 'Café mein ₹120 ki coffee li aur 24 pages padhe.',
    entries: [
      { label: 'Coffee expense', value: '₹120', icon: WalletIcon, tint: 'bg-expense/15 text-ink' },
      { label: 'My reading tracker', value: '24 pages', icon: BookIcon, tint: 'bg-invest/15 text-ink' }
    ]
  }
];

function SampleEntry() {
  const [selected, setSelected] = useState(0);
  const [answered, setAnswered] = useState(false);
  const example = examples[selected];

  return (
    <section aria-label="Sample entry" className="landing-example relative isolate min-w-0 overflow-hidden rounded-3xl px-4 py-6 sm:rounded-[2rem] sm:p-9">
      <svg aria-hidden="true" viewBox="0 0 540 480" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 h-full w-full">
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} transform={`translate(${-i * 13} ${i * 12})`} fill="none" opacity=".16" stroke="currentColor"
            d="M38 -100C-36 136 110 185 312 86S693 145 529 242C401 316 185 277 112 405S235 580 350 520" />
        ))}
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Try an example</h2>
        <span className="text-xs opacity-80">Sample data only</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5 sm:gap-2" role="group" aria-label="Choose an example">
        {examples.map(({ label }, index) => (
          <button
            type="button"
            key={label}
            className="landing-option rounded-full border px-2.5 py-2.5 max-[360px]:px-1.5 text-xs font-medium transition sm:px-5 sm:text-sm"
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
      <div aria-live="polite" aria-atomic="true">
        <p className="landing-message ml-auto text-balance mt-6 max-w-[88%] rounded-2xl rounded-br-sm px-4 py-3 text-sm font-medium leading-relaxed sm:max-w-[84%] sm:px-5 sm:py-4 sm:text-lg">
          {example.message}
        </p>
        <div className="mt-5 flex items-center gap-2.5 text-sm font-medium">
          <img src="/brand/mesarva-mark-reverse.svg" width="26" height="23" alt="MeSarva" />
          1 message, 2 entries
        </div>
        <dl className="mt-3 divide-y divide-line rounded-2xl rounded-tl-sm bg-surface px-3 py-1 text-ink shadow-card sm:px-5">
          {example.entries.map(({ label, value, icon: Icon, tint }) => (
            <div className="flex flex-wrap items-center justify-between gap-1 py-3" key={label}>
              <dt className="flex items-center gap-2 text-xs text-ink/80 sm:gap-3 sm:text-sm">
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
      <button
        type="button"
        className="landing-question mt-4 flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left text-sm font-medium transition"
        aria-expanded={answered}
        aria-controls="sample-answer"
        onClick={() => setAnswered(!answered)}
      >
        {example.question}
        {answered ? <ChevronDownIcon className="h-4 w-4 shrink-0" /> : <SendIcon className="h-4 w-4 shrink-0" />}
      </button>
      <p id="sample-answer" aria-live="polite" hidden={!answered} className="mt-3 text-sm leading-relaxed">
        {example.answer}
      </p>
    </section>
  );
}

function ProductFilm() {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="mx-auto w-full min-w-0 max-w-2xl">
      <video
        aria-label="MeSarva product demo"
        aria-describedby="demo-caption"
        className="aspect-video h-auto w-full rounded-2xl bg-surface"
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
      <figcaption id="demo-caption" className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink/70">
        <span className="font-medium text-ink">One message. Everything in its place.</span>
        <span>Product demo · Sample data</span>
      </figcaption>
      {failed && (
        <p role="status" className="mt-3 text-sm text-expense">
          The demo could not load. You can read the transcript below.
        </p>
      )}
      <details className="mt-3 text-xs text-ink/70">
        <summary className="w-fit cursor-pointer rounded py-1 hover:text-ink">Video transcript</summary>
        <div className="mt-2 max-w-2xl space-y-2 text-sm leading-relaxed">
          <p>A day in MeSarva, using sample data. Type "Spent 250 on lunch and 80 on an auto. Had 2 rotis and dal for dinner."</p>
          <p>The expense and health agents record INR 330 of expenses and a meal estimated at 420 kcal and 18 g protein.</p>
          <p>The Overview shows the spending and nutrition totals. The Expenses page separates food from transport.</p>
          <p>Ask "How much did I spend on food today?" The assistant answers INR 250 from the saved lunch expense.</p>
          <p>MeSarva. Your day, connected.</p>
        </div>
      </details>
    </figure>
  );
}
