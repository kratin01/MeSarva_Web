import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { tokenStore } from '@/api/http';
import { BrandLogo } from '@/components/ui/BrandLogo';
import {
  CheckIcon,
  CopyIcon,
  ChevronRightIcon,
  MoonIcon,
  SunIcon,
  ShieldCheckIcon
} from '@/components/ui/Icons';
import './landing.css';
import './connect.css';

const endpoint = 'https://mesarva.com/mcp';
const command = 'gemini mcp add --transport http mesarva ' + endpoint;
const guides = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    note: 'For accounts with custom MCP access. A workspace admin may need to enable it.',
    url: 'https://developers.openai.com/plugins/deploy/connect-chatgpt',
    steps: [
      'On the web, open ChatGPT Plugins, select + and choose Add custom MCP server. Some accounts show this under Settings, Apps and Developer mode.',
      'Name it MeSarva. Choose the URL connection and paste the server address above. Choose OAuth and automatic registration (DCR) if prompted.',
      'Create the plugin, sign in on mesarva.com and approve your permissions. In a new chat, type @ and pick MeSarva.'
    ]
  },
  {
    id: 'claude',
    name: 'Claude',
    note: 'Use the web or desktop app. On a team, your admin may need to add the connector first.',
    url: 'https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp',
    steps: [
      'Open Connectors in Claude. Choose Add, then Add custom connector.',
      'Paste the MeSarva server address and continue. Choose OAuth and Automatic registration (DCR). Leave custom client IDs, secrets and headers blank.',
      'Select Add and Connect. Approve the requested permissions on mesarva.com and enable MeSarva in your conversation.'
    ]
  },
  {
    id: 'gemini',
    name: 'Gemini CLI',
    note: 'Use Gemini CLI on a computer with a browser. These steps apply to the terminal app.',
    url: 'https://geminicli.com/docs/tools/mcp-server/',
    steps: [
      'In a trusted project folder, run this command once.',
      'Start or restart Gemini CLI in the same folder. Run /mcp auth mesarva and follow the browser prompt.',
      'Verify the local callback belongs to the CLI you just started. Approve access on mesarva.com, then run /mcp to check the available tools.'
    ]
  }
];
type Grant = { id: string; name: string; scopes: string[]; issued: number; expires: number };
type RequestInfo = { name: string; callback: string; offered: { id: string; description: string }[] };
const action = 'btn-primary rounded-full px-5 py-3 text-sm';
const card = 'rounded-3xl border border-line bg-surface p-5 sm:p-8 shadow-card';

async function handshake<T>(path: string, body?: object): Promise<T> {
  const token = tokenStore.get();
  const response = await fetch('/mcp-auth/' + path, {
    method: body ? 'POST' : 'GET',
    cache: 'no-store',
    redirect: 'error',
    headers: body
      ? { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }
      : {},
    body: body ? JSON.stringify(body) : undefined
  });
  if (!response.ok) throw Error('Connection request unavailable.');
  return response.json();
}

function CopyLine({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState('');
  useEffect(() => {
    if (state) {
      const timer = setTimeout(() => setState(''), 3500);
      return () => clearTimeout(timer);
    }
  }, [state]);
  return (
    <div className="msc-copy">
      <code>{text}</code>
      <button
        type="button"
        aria-label={'Copy ' + label}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setState('Copied');
          } catch {
            setState('Select the text to copy');
          }
        }}
      >
        <span aria-hidden="true">
          {state === 'Copied' ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
        </span>
        <span aria-live="polite">{state || 'Copy'}</span>
      </button>
    </div>
  );
}
function Header({ signedIn = false, theme, toggle }: { signedIn?: boolean } & ReturnType<typeof useTheme>) {
  return (
    <header className="border-b border-line bg-surface/70">
      <div className="landing-width flex items-center justify-between gap-2 py-4">
        <a href="/" aria-label="MeSarva home">
          <BrandLogo className="w-32 sm:w-36" />
        </a>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-full border border-line p-2.5"
            aria-label="Switch theme"
            onClick={toggle}
          >
            {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
          </button>
          <a className={action} href={signedIn ? '#connections' : '/login'}>
            {signedIn ? 'Connections' : 'Sign in'}
          </a>
        </div>
      </div>
    </header>
  );
}
export function ConnectGuide({
  signedIn = false,
  theme,
  toggle,
  management
}: { signedIn?: boolean; management?: React.ReactNode } & ReturnType<typeof useTheme>) {
  return (
    <div className="landing min-h-screen bg-canvas text-ink">
      <Header {...{ signedIn, theme, toggle }} />
      <main>
        <section className="landing-hero-wrap overflow-hidden border-b border-line">
          <div aria-hidden="true" className="landing-hero-grid pointer-events-none absolute inset-0" />
          <div className="landing-width relative py-12 sm:py-16">
            <div className="mx-auto max-w-3xl text-center">
              <p className="landing-label">MeSarva MCP</p>
              <h1 className="landing-display mt-5 text-[clamp(2.4rem,6.5vw,4.6rem)] font-semibold leading-[1.04] tracking-[-0.045em]">
                Connect your AI <span className="landing-hero-accent">to MeSarva</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-ink/75 sm:text-lg">
                Log lunch in ChatGPT. Ask Claude what you spent this week. Check the same records in Gemini
                CLI.
              </p>
            </div>
            <div className="mx-auto mt-8 max-w-2xl">
              <CopyLine text={endpoint} label="MCP server URL" />
              <p className="mt-3 text-center text-sm leading-6 text-ink/75">
                One server address for all three. Sign in on MeSarva to choose what each assistant can do.
              </p>
            </div>
          </div>
        </section>
        <div className="landing-width grid items-start gap-8 py-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-14 lg:py-14">
          <nav className="msc-nav lg:sticky lg:top-8" aria-label="Setup by assistant">
            <h2 className="landing-display text-xl font-semibold">Choose your assistant</h2>
            <div className="mt-4 flex flex-wrap gap-2 lg:grid lg:gap-0">
              {guides.map((g) => (
                <a key={g.id} href={'#' + g.id}>
                  {g.name}
                  <ChevronRightIcon className="hidden h-4 w-4 lg:block" />
                </a>
              ))}
            </div>
            <div className="mt-6 hidden rounded-2xl bg-[rgb(var(--wash))] p-5 text-sm leading-6 lg:block">
              <ShieldCheckIcon className="mb-2 h-5 w-5 text-brand-700" />
              <strong>Start with read access</strong>
              <p className="mt-1 text-ink/80">
                Try asking “How much did I spend on food this month?” before allowing new entries.
              </p>
              <a className="mt-3 inline-block font-semibold text-brand-700 underline" href="#permissions">
                Review permissions
              </a>
            </div>
          </nav>
          <div className="min-w-0 space-y-6">
            {guides.map((g) => (
              <section key={g.id} id={g.id} className={card + ' scroll-mt-6'}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="landing-display text-3xl font-semibold tracking-tight">{g.name}</h2>
                  <a
                    href={g.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-brand-700 underline underline-offset-4"
                  >
                    Official guide ↗
                  </a>
                </div>
                <p className="mt-2 text-sm leading-6 text-ink/70">{g.note}</p>
                <ol className="msc-steps">
                  {g.steps.map((s, i) => (
                    <li key={s}>
                      <span aria-hidden="true">{i + 1}</span>
                      <div className="min-w-0">
                        {s}
                        {g.id === 'gemini' && !i && (
                          <div className="mt-3">
                            <CopyLine text={command} label="Gemini command" />
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
            <section id="permissions" className="scroll-mt-5 px-1 py-6">
              <h2 className="landing-display text-3xl font-semibold tracking-tight">What you share</h2>
              <p className="mt-3 leading-7 text-ink/80">
                MCP stands for Model Context Protocol. It lets an assistant call specific MeSarva tools. Your
                assistant and its provider can receive the records those tools return. Keep tool confirmations
                on and review every write.
              </p>
              <dl className="msc-perms">
                <div>
                  <dt>Read</dt>
                  <dd>
                    See expenses, meals, investments, subscriptions and custom tracker records. Compare
                    periods and review monthly totals.
                  </dd>
                </div>
                <div>
                  <dt>Log</dt>
                  <dd>Add entries to MeSarva. Recording an investment or subscription never moves money.</dd>
                </div>
                <div>
                  <dt>Agents</dt>
                  <dd>
                    Create a custom tracker with fields and reusable rules. Try “Create a Reading tracker with
                    a Pages field.”
                  </dd>
                </div>
                <div>
                  <dt>Chat</dt>
                  <dd>
                    Send a message to your configured MeSarva AI. It can store the conversation, record
                    several items and update your budget, measurements or goals. Requires Read and Log.
                  </dd>
                </div>
              </dl>
              <p className="mt-5 text-sm leading-6 text-ink/75">
                Missing tools? Disconnect and reconnect to choose new permissions, then refresh the connector.
                Connections expire with your MeSarva session or after seven days, whichever comes first.{' '}
                <a className="text-brand-700 underline" href="/privacy.html">
                  Read our privacy guide
                </a>
                .
              </p>
            </section>
            <section id="connections" className={card + ' scroll-mt-6'}>
              <h2 className="landing-display text-2xl font-semibold">Your connections</h2>
              {management || (
                <p className="mt-3 text-ink/80">
                  <a className="font-medium text-brand-700 underline" href="/login">
                    Sign in
                  </a>{' '}
                  to review or disconnect assistants. New to MeSarva?{' '}
                  <a className="font-medium text-brand-700 underline" href="/register">
                    Create an account
                  </a>
                  .
                </p>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

function Connections() {
  const [list, setList] = useState<Grant[]>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState('');
  async function load(disconnect?: string) {
    setBusy(true);
    setError(false);
    try {
      const data = await handshake<{ connections: Grant[] }>('connections', { disconnect });
      setList(data.connections);
      setConfirm('');
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  return (
    <div className="mt-3 text-sm leading-6" aria-live="polite">
      {error && (
        <p>
          Could not update connections.{' '}
          <button className="underline" onClick={() => load()}>
            Retry
          </button>
        </p>
      )}
      {!list && !error && 'Checking connections…'}
      {list?.length === 0 && 'No assistants are connected.'}
      {list?.map((g) => (
        <div
          key={g.id}
          className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-4"
        >
          <div>
            <strong>{g.name}</strong>
            <p className="text-ink/80">
              {g.scopes.join(', ')} · Connected {new Date(g.issued * 1000).toLocaleString()}
            </p>
            <p>Expires {new Date(g.expires * 1000).toLocaleString()}</p>
          </div>
          {confirm === g.id ? (
            <div className="flex gap-3">
              <button disabled={busy} className="font-semibold underline" onClick={() => load(g.id)}>
                Confirm disconnect
              </button>
              <button onClick={() => setConfirm('')}>Cancel</button>
            </div>
          ) : (
            <button
              disabled={busy}
              className="font-medium text-brand-700 underline"
              onClick={() => setConfirm(g.id)}
            >
              Disconnect
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export function ConnectPage() {
  const { user } = useAuth();
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView?.();
  }, [user]);
  return (
    <ConnectGuide
      {...useTheme()}
      signedIn={!!user}
      management={user ? <Connections key={user.email} /> : undefined}
    />
  );
}

export function ConsentPage() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const request = new URLSearchParams(location.search).get('request') || '';
  const [form, setForm] = useState<RequestInfo>();
  const [chosen, setChosen] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    handshake<RequestInfo>('consent?request=' + encodeURIComponent(request))
      .then((info) => {
        if (active) {
          setForm(info);
          setChosen(info.offered.some((s) => s.id === 'read') ? ['read'] : []);
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [request]);
  async function decide(decision: 'allow' | 'deny') {
    setBusy(true);
    try {
      const { redirect } = await handshake<{ redirect: string }>('approve', {
        request,
        decision,
        scopes: chosen
      });
      const target = new URL(redirect);
      if (!form || target.origin + target.pathname !== form.callback) throw Error();
      window.location.replace(redirect);
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }
  return (
    <main className="landing min-h-screen bg-canvas px-4 py-10 text-ink">
      <section className={'mx-auto max-w-xl ' + card}>
        <BrandLogo className="w-36" />
        {failed ? (
          <p role="alert" className="mt-6">
            This connection request is invalid or expired. Restart the connection from your assistant.{' '}
            <a className="underline" href="/connect">
              Setup guide
            </a>
          </p>
        ) : loading || !form ? (
          <p className="mt-6">Checking the connection…</p>
        ) : (
          <>
            <h1 className="landing-display mt-6 text-3xl font-semibold tracking-tight">
              Connect {form.name}?
            </h1>
            <p className="mt-3 text-sm leading-6">
              Only continue if you started this request. Your assistant will receive an access token at{' '}
              <strong className="break-all">{form.callback}</strong>.
            </p>
            {form.name === 'Local application' && (
              <p className="mt-2 text-sm font-semibold">
                Check that you just requested this exact connection on your own computer. MeSarva cannot
                verify the local app’s identity.
              </p>
            )}
            {user ? (
              <>
                <p className="mt-4 break-all font-medium">{user.email}</p>
                <p className="mt-1 text-sm leading-6 text-ink/80">
                  Your selected data can reach the assistant and its AI provider. Access lasts up to seven
                  days. Disconnect anytime in MeSarva Settings.
                </p>
                <fieldset disabled={busy} className="my-5 space-y-3">
                  <legend className="sr-only">Permissions</legend>
                  {form.offered.map((s) => (
                    <label
                      key={s.id}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3"
                    >
                      <input
                        type="checkbox"
                        className="mt-1 h-4 w-4 shrink-0 accent-emerald-700"
                        checked={chosen.includes(s.id)}
                        onChange={(e) => {
                          if (e.target.checked)
                            setChosen([
                              ...new Set([...chosen, s.id, ...(s.id === 'chat' ? ['read', 'log'] : [])])
                            ]);
                          else
                            setChosen(
                              chosen.filter(
                                (k) => k !== s.id && !(k === 'chat' && ['read', 'log'].includes(s.id))
                              )
                            );
                        }}
                      />
                      <span>
                        <strong className="capitalize">{s.id}</strong>
                        <span className="block text-sm leading-6 text-ink/80">
                          {s.description} {s.id === 'chat' ? 'Also selects Read and Log.' : ''}
                        </span>
                      </span>
                    </label>
                  ))}
                </fieldset>
              </>
            ) : (
              <p className="my-6 text-ink/80">Sign in to choose the permissions you want to share.</p>
            )}
            <div className="flex flex-wrap items-center gap-5">
              {user ? (
                <button disabled={busy || !chosen.length} className={action} onClick={() => decide('allow')}>
                  Allow selected
                </button>
              ) : (
                <Link className={action} to="/login" state={{ from: location.pathname + location.search }}>
                  Sign in to MeSarva
                </Link>
              )}
              <button disabled={busy} className="font-medium" onClick={() => decide('deny')}>
                Cancel
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
