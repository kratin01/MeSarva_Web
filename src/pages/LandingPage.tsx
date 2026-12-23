/** The public front door: what SaarthiOS does, before anyone is asked to sign in. */
import { useState, type ComponentType } from 'react';
import { useTheme } from '@/context/ThemeContext';
import {
  BookIcon,
  ChatIcon,
  CheckIcon,
  ChevronRightIcon,
  LeafIcon,
  MicIcon,
  MoonIcon,
  RepeatIcon,
  ShieldCheckIcon,
  SparkIcon,
  SunIcon,
  TrendIcon,
  UploadIcon,
  WalletIcon
} from '@/components/ui/Icons';

type Icon = ComponentType<{ className?: string }>;

const STEPS: { title: string; text: string; icon: Icon }[] = [
  {
    title: 'Say it your way',
    text: 'Type or speak the way you normally talk, in English or Hinglish. One message can hold a payment and a meal.',
    icon: MicIcon
  },
  {
    title: 'It gets sorted',
    text: 'SaarthiOS sorts each entry into expenses, meals, investments, subscriptions or a tracker you made. It asks if a portion is unclear.',
    icon: SparkIcon
  },
  {
    title: 'See the full picture',
    text: 'Your dashboards update straight away. Ask "how much did I spend on food this month?" and the answer comes from your own records.',
    icon: ChatIcon
  }
];

const FEATURES: { title: string; text: string; icon: Icon; color: string }[] = [
  {
    title: 'Expenses',
    text: 'Categories, daily trends and the places you spend most. Download any month as an Excel file.',
    icon: WalletIcon,
    color: '#C08457'
  },
  {
    title: 'Meals',
    text: 'Calories and protein for every dish, with daily targets worked out from your height and weight.',
    icon: LeafIcon,
    color: '#6F9E7E'
  },
  {
    title: 'Investments',
    text: 'SIPs, funds, gold and shares in one list, with live share prices next to what you paid.',
    icon: TrendIcon,
    color: '#6B87A8'
  },
  {
    title: 'Subscriptions',
    text: 'Netflix, the gym, cloud storage. See what they cost each month and what is still due.',
    icon: RepeatIcon,
    color: '#A8829E'
  },
  {
    title: 'Your own trackers',
    text: 'Workouts, reading, sleep or water. Choose the fields you care about and the assistant fills them in.',
    icon: SparkIcon,
    color: '#8E7CC3'
  },
  {
    title: 'Bills and statements',
    text: 'Upload a bank statement or a photo of a bill. You pick the rows to keep before anything is saved.',
    icon: UploadIcon,
    color: '#4E7C6B'
  }
];

const PROMISES = [
  'Every entry is checked before it is saved.',
  'Answers about your spending and meals come from your own records.',
  'Nothing from a bill or statement is saved until you approve it.',
  'Anything you log can be edited or deleted later.'
];

export function LandingPage() {
  return <LandingPageView {...useTheme()} />;
}

// The same view renders into the public HTML at build time, without any account or API state.
export function LandingPageView({ theme, toggle }: ReturnType<typeof useTheme>) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
        <a href="/" className="flex items-center gap-2.5 rounded-lg" aria-label="SaarthiOS home">
          <img src="/saarthios.svg" width="38" height="38" alt="" />
          <span className="text-xl font-semibold tracking-tight text-brand-900">SaarthiOS</span>
        </a>

        <nav aria-label="Account" className="flex items-center gap-1.5 sm:gap-2">
          <a href="#how" className="btn-quiet hidden md:inline-flex">How it works</a>
          <a href="#privacy" className="btn-quiet hidden md:inline-flex">Privacy</a>
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-lg p-2 text-ink/70 transition hover:bg-surface hover:text-ink"
          >
            {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
          </button>
          <a href="/login" className="btn-quiet px-3 py-2">
            Sign in
          </a>
          <a href="/register" className="btn-primary hidden px-3 py-2 sm:inline-flex">
            Get started
          </a>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-7 px-4 pb-10 pt-6 sm:px-6 sm:py-14 lg:grid-cols-2 lg:gap-14 lg:py-20">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">
              <span className="h-0.5 w-7 bg-expense" /> English &amp; Hinglish
            </p>
            <h1 className="mt-4 font-serif text-[clamp(2.2rem,10vw,4rem)] leading-[1.04] tracking-tight text-brand-900 lg:text-[clamp(3rem,5.2vw,4.25rem)]">
              One message.{' '}
              <span className="block italic text-brand-600">Your day, logged.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-ink/80 sm:text-lg">
              Tell SaarthiOS about lunch by voice or text. It logs the meal and the expense
              together. Create your own trackers for reading, workouts and more.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href="/register" className="btn-primary px-5 py-3">
                Get started <ChevronRightIcon className="h-4 w-4" />
              </a>
              <a href="#demo" className="btn-ghost px-4 py-3">
                Watch the demo
              </a>
            </div>
            <a
              href="#privacy"
              className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-lg py-2 text-xs font-medium text-brand-700 hover:underline sm:text-sm"
            >
              <ShieldCheckIcon className="h-4 w-4 shrink-0" />
              Your personal records are encrypted at rest
              <ChevronRightIcon className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
          <SampleEntry />
        </section>

        <section id="demo" aria-labelledby="demo-title" className="scroll-mt-3 border-t border-line bg-brand-50">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[2fr_3fr] lg:gap-12 lg:py-14">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-brand-700">34-second demo</p>
              <h2 id="demo-title" className="mt-3 max-w-sm font-serif text-3xl leading-tight text-brand-900 sm:text-4xl">
                “How much did I spend on food today?”
              </h2>
              <p className="mt-4 max-w-sm leading-relaxed text-ink/80">
                Follow a lunch, an auto ride and dinner from one message to your dashboards.
                Then see SaarthiOS answer from the entries you saved.
              </p>
            </div>
            <ProductFilm />
          </div>
        </section>

        <section id="how" aria-labelledby="how-title" className="border-y border-line bg-surface">
          <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6">
            <h2 id="how-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              How it works
            </h2>
            <ol className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {STEPS.map(({ title, text, icon: StepIcon }, index) => (
                <li key={title} className="rounded-2xl border border-line bg-canvas p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <StepIcon className="h-4 w-4" />
                    </span>
                    <span className="text-xs font-medium text-ink/70">Step {index + 1}</span>
                  </div>
                  <h3 className="mt-4 font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          aria-labelledby="features-title"
          className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6"
        >
          <h2 id="features-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
            What you can track in SaarthiOS
          </h2>
          <p className="mt-3 max-w-2xl text-ink/70">
            Each area has its own page with charts, a list you can edit and tips based on your
            numbers.
          </p>
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ title, text, icon: FeatureIcon, color }) => (
              <li key={title} className="card p-5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ color, backgroundColor: `${color}1A` }}
                >
                  <FeatureIcon className="h-4 w-4" />
                </span>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="privacy" aria-labelledby="privacy-title" className="mx-auto w-full max-w-6xl scroll-mt-6 px-4 pb-16 sm:px-6">
          <div className="card grid grid-cols-1 overflow-hidden lg:grid-cols-2">
            <div className="bg-brand-50 p-6 text-brand-900 sm:p-8">
              <ShieldCheckIcon className="mb-4 h-7 w-7 text-brand-700" />
              <h2 id="privacy-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
                How we protect your data
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-brand-800">
                SaarthiOS encrypts your chats, expenses, investments, meals and tracker entries
                with AES-256-GCM before saving them. We keep the key separate from the database.
              </p>
              <details className="mt-4 text-sm leading-relaxed">
                <summary className="w-fit cursor-pointer rounded py-1 font-semibold hover:underline">
                  Who can read my data?
                </summary>
                <div className="mt-2 space-y-3 text-brand-800">
                  <p>
                    The server decrypts your records to show your dashboards and answer questions.
                    AI features can share relevant details with your configured AI provider.
                  </p>
                  <p>
                    Record IDs, timestamps and activity counts remain visible in storage.
                    The admin dashboard shows account details and usage, but keeps your chats
                    and entries private. Authorised operators can review individual records
                    for security investigations using a tool that logs each request.
                  </p>
                </div>
              </details>
            </div>
            <div className="p-6 sm:p-8">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Careful with your numbers
              </h2>
              <ul className="mt-5 space-y-3">
                {PROMISES.map((promise) => (
                  <li key={promise} className="flex gap-3 text-sm">
                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-health" />
                    {promise}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="start-title" className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
          <div className="rounded-2xl bg-brand-50 px-6 py-10 text-center sm:px-10">
            <h2
              id="start-title"
              className="text-2xl font-semibold tracking-tight text-brand-900 sm:text-3xl"
            >
              Start with one sentence
            </h2>
            <p className="mx-auto mt-3 max-w-md text-brand-800">
              Create an account, tell it about your day and watch your dashboards fill in.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href="/register" className="btn-primary px-5 py-3">
                Create an account
              </a>
              <a href="/login" className="btn-ghost px-5 py-3">
                Sign in
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-ink/70 sm:px-6">
          <p>© {new Date().getFullYear()} SaarthiOS</p>
          <nav aria-label="Footer" className="flex gap-4">
            <a href="#privacy" className="hover:text-ink">
              Data protection
            </a>
            <a href="/login" className="hover:text-ink">
              Sign in
            </a>
            <a href="/register" className="hover:text-ink">
              Create an account
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

const examples = [
  {
    label: 'Lunch',
    message: 'Lunch mein do roti aur dal khayi, ₹150 lage.',
    entries: [
      { label: 'Food expense', value: '₹150', icon: WalletIcon, tint: 'bg-expense/15 text-ink' },
      { label: 'Lunch', value: '2 rotis and dal', icon: LeafIcon, tint: 'bg-health/15 text-brand-700' }
    ]
  },
  {
    label: 'Auto and chai',
    message: 'I paid ₹80 for an auto and ₹40 for chai.',
    entries: [
      { label: 'Travel expense', value: '₹80', icon: WalletIcon, tint: 'bg-invest/15 text-ink' },
      { label: 'Food expense', value: '₹40', icon: WalletIcon, tint: 'bg-expense/15 text-ink' }
    ]
  },
  {
    label: 'Reading',
    message: 'Café mein ₹120 ki coffee li aur 24 pages padhe.',
    entries: [
      { label: 'Coffee expense', value: '₹120', icon: WalletIcon, tint: 'bg-expense/15 text-ink' },
      { label: 'My reading tracker', value: '24 pages', icon: BookIcon, tint: 'bg-invest/15 text-ink' }
    ]
  }
];

function SampleEntry() {
  const [selected, setSelected] = useState(0);
  const example = examples[selected];

  return (
    <section aria-label="Sample entry" className="relative isolate min-w-0">
      <div aria-hidden="true" className="absolute inset-0 -z-10 rotate-2 rounded-3xl bg-brand-200" />
      <div className="rounded-3xl border border-brand-200 bg-surface p-4 shadow-card sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Try an example</h2>
          <span className="text-[11px] text-ink/70 sm:text-xs">Sample data only</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Choose an example">
          {examples.map(({ label }, index) => (
            <button
              type="button"
              key={label}
              className={`rounded-full border px-2 py-2 text-xs font-medium transition sm:px-4 sm:text-sm ${
                index === selected ? 'brand-solid border-transparent' : 'border-line hover:border-brand-400'
              }`}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
            >
              {label}
            </button>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div className="mt-5 rounded-2xl rounded-br-sm bg-brand-50 px-4 py-4 sm:px-5">
            <p className="text-base font-medium leading-relaxed text-brand-900 sm:text-lg">{example.message}</p>
          </div>
          <div className="my-4 flex items-center gap-3 text-xs font-semibold text-brand-700">
            <span className="h-px w-5 bg-brand-200" />
            <span>1 message, 2 entries</span>
            <span className="h-px flex-1 bg-brand-200" />
          </div>
          <dl className="divide-y divide-line">
            {example.entries.map(({ label, value, icon: Icon, tint }) => (
              <div className="flex flex-wrap items-center justify-between gap-2 py-2.5" key={label}>
                <dt className="flex items-center gap-2.5 text-xs text-ink/80 sm:text-sm">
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
      </div>
    </section>
  );
}

function ProductFilm() {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="mx-auto w-full min-w-0 max-w-2xl">
      <video
        aria-label="SaarthiOS product demo"
        aria-describedby="demo-caption"
        className="aspect-video h-auto w-full rounded-2xl bg-surface"
        width="1600"
        height="900"
        controls
        playsInline
        preload="none"
        poster="/demo/saarthios-demo.jpg"
        onError={() => setFailed(true)}
        onLoadedData={() => setFailed(false)}
      >
        <source
          src="/demo/saarthios-demo.mp4"
          type="video/mp4"
          onError={() => setFailed(true)}
        />
        <track kind="captions" src="/demo/saarthios-demo.vtt" srcLang="en" label="English" />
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
          <p>A day in SaarthiOS, using sample data. Type "Spent 250 on lunch and 80 on an auto. Had 2 rotis and dal for dinner."</p>
          <p>The expense and health agents record INR 330 of expenses and a meal estimated at 420 kcal and 18 g protein.</p>
          <p>The Overview shows the spending and nutrition totals. The Expenses page separates food from transport.</p>
          <p>Ask "How much did I spend on food today?" The assistant answers INR 250 from the saved lunch expense.</p>
          <p>SaarthiOS. Your day, connected.</p>
        </div>
      </details>
    </figure>
  );
}
