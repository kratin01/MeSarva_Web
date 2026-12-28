/**
 * The page for a user-built agent.
 *
 * Nothing here is hardcoded to a particular agent: the columns, the stat cards
 * and the add form are all generated from `agent.fields`, which is the schema
 * the user designed in Settings.
 */
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { agentApi } from '@/api';
import { errorMessage } from '@/api/http';
import { useAgents } from '@/context/AgentsContext';
import { useFetch } from '@/hooks/useFetch';
import { useLoadMore } from '@/hooks/useLoadMore';
import { Page, PageHeader } from '@/components/layout/Page';
import { Card } from '@/components/ui/Card';
import { Stat } from '@/components/ui/Stat';
import { Modal } from '@/components/ui/Modal';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { RangePicker } from '@/components/ui/RangePicker';
import { ReportButton } from '@/components/ui/ReportButton';
import { EmptyState, ErrorState, Loading, Spinner } from '@/components/ui/States';
import { LoadMore } from '@/components/ui/LoadMore';
import { TipsPanel } from '@/components/insights/TipsPanel';
import { AgentModal } from '@/components/settings/CustomAgentsCard';
import { PencilIcon, PlusIcon, agentIcon } from '@/components/ui/Icons';
import { TrendChart } from '@/components/charts/Charts';
import { formatDay, formatRelativeDay } from '@/lib/format';
import type { CustomAgent, CustomAgentField, CustomEntry, Range } from '@/types';

const ACCENT = '#8E7CC3';

function formatFieldDate(value: string) {
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return String(value);
  const [, y, m, d] = match.map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function CustomAgentPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { refresh: refreshAgents } = useAgents();
  const [range, setRange] = useState<Range>('month');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<CustomEntry | null>(null);
  const [editingAgent, setEditingAgent] = useState(false);

  useEffect(() => {
    setFilters({});
  }, [slug]);

  const filterKey = JSON.stringify(filters);

  const { data, loading, error, reload } = useFetch(
    () => agentApi.entries(slug, range, 0, { filters }),
    [slug, range, filterKey]
  );

  const rows = useLoadMore({
    first: data?.items ?? [],
    firstPage: data?.page,
    resetKey: `${slug}|${range}|${filterKey}`,
    fetchMore: (offset) => agentApi.entries(slug, range, offset, { filters })
  });

  const remove = async (id: string) => {
    await agentApi.removeEntry(id);
    void reload();
  };

  const toggleFilter = (key: string, value: string) => {
    setFilters((prev) => {
      const next = { ...prev };
      if (!value || next[key] === value) delete next[key];
      else next[key] = value;
      return next;
    });
  };

  const activeFilterCount = Object.keys(filters).length;
  const Icon = agentIcon(data?.agent.icon ?? 'spark');
  const numberFields = data?.agent.fields.filter((f) => f.type === 'number') ?? [];
  const selectFields = data?.agent.fields.filter((f) => f.type === 'select') ?? [];
  const chartKey = numberFields[0]?.key ?? 'count';
  const breakdowns = data?.summary.breakdowns ?? [];

  return (
    <Page>
      <PageHeader
        title={data?.agent.name ?? 'Agent'}
        subtitle={data?.agent.description || 'Everything this agent has logged for you.'}
        action={
          <div className="flex flex-wrap gap-2">
            {data?.agent && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setEditingAgent(true)}
              >
                <PencilIcon className="h-4 w-4" />
                Edit fields
              </button>
            )}
            <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
              <PlusIcon className="h-4 w-4" />
              Add entry
            </button>
          </div>
        }
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <RangePicker value={range} onChange={setRange} />
        <ReportButton
          download={(r) => agentApi.report(slug, r, data?.agent.name)}
          range={range}
          empty={!data?.summary.count}
        />
      </div>

      <TipsPanel domain={slug} range={range} accent={ACCENT} disabled={!data?.summary.count} />

      {loading ? (
        <Loading label="Loading entries" />
      ) : error || !data ? (
        <ErrorState message={error ?? 'No data'} onRetry={reload} />
      ) : (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Stat
              label={`Entries ${data.summary.range}`}
              value={String(data.summary.count)}
              icon={<Icon className="h-4 w-4" />}
              accent={ACCENT}
            />
            {data.summary.totals.map((stat) => (
              <Stat
                key={stat.key}
                label={`Total ${stat.label.toLowerCase()}`}
                value={`${stat.total}${stat.unit ? ` ${stat.unit}` : ''}`}
                hint={`${stat.average} average per entry`}
                accent={ACCENT}
              />
            ))}
          </div>

          {breakdowns.length > 0 && (
            <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {breakdowns.map((group) => (
                <Card key={group.key} title={group.label}>
                  <div className="flex flex-wrap gap-2">
                    {group.counts.map((item) => {
                      const active = filters[group.key] === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => toggleFilter(group.key, item.value)}
                          aria-pressed={active}
                          className={active ? 'chip-active' : 'chip'}
                        >
                          <span>{item.value}</span>
                          <span className="ml-1.5 opacity-75">{item.count}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-xs text-muted">
                    Tap any option to filter the entries below.
                  </p>
                </Card>
              ))}
            </div>
          )}

          {data.summary.byDay.length > 0 && (
            <Card
              title={numberFields[0] ? `${numberFields[0].label} over time` : 'Entries over time'}
              className="mb-6"
            >
              <TrendChart
                data={data.summary.byDay}
                xKey="date"
                yKey={chartKey}
                color={ACCENT}
                height={220}
                formatX={formatDay}
              />
            </Card>
          )}

          <Card
            title="Entries"
            action={
              selectFields.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {selectFields.map((field) => (
                    <select
                      key={field.key}
                      className="input w-auto py-1.5 text-xs"
                      aria-label={`Filter by ${field.label}`}
                      value={filters[field.key] ?? ''}
                      onChange={(e) => toggleFilter(field.key, e.target.value)}
                    >
                      <option value="">All {field.label.toLowerCase()}</option>
                      {(field.options ?? []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ))}
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      className="text-xs font-medium text-brand-700 hover:underline"
                      onClick={() => setFilters({})}
                    >
                      Show all
                    </button>
                  )}
                </div>
              )
            }
            bodyClassName="p-0 sm:p-0"
          >
            {rows.items.length ? (
              <>
                <ul className="scroll-list divide-y divide-line">
                  {rows.items.map((item) => {
                    const badges = selectFields
                      .map((field) => {
                        const v = item.values?.[field.key];
                        return v ? { key: field.key, label: field.label, value: String(v) } : null;
                      })
                      .filter((b): b is { key: string; label: string; value: string } => Boolean(b));
                    const details = describeValues(data.agent, item.values);
                    return (
                      <li key={item._id} className="group flex items-center gap-3 px-5 py-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-medium text-ink">{item.title}</p>
                            {badges.map((badge) => (
                              <span
                                key={badge.key}
                                className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink/85"
                                title={badge.label}
                              >
                                {badge.label}: {badge.value}
                              </span>
                            ))}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted">
                            {details}
                            {item.note && `${details ? ' · ' : ''}${item.note}`}
                            {item.source === 'chat' && ' · via chat'}
                          </p>
                        </div>
                        <p className="shrink-0 text-xs text-muted">{formatRelativeDay(item.date)}</p>
                        <button
                          type="button"
                          onClick={() => setEditing(item)}
                          aria-label={`Edit ${item.title}`}
                          className="row-action rounded-lg p-1.5 text-muted transition hover:bg-canvas hover:text-ink"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <DeleteButton label="entry" onDelete={() => remove(item._id)} />
                      </li>
                    );
                  })}
                </ul>

                <LoadMore
                  shown={rows.shown}
                  total={rows.total}
                  hasMore={rows.hasMore}
                  loading={rows.loadingMore}
                  error={rows.moreError}
                  onMore={() => void rows.loadMore()}
                  noun="entries"
                />
              </>
            ) : (
              <EmptyState
                title={activeFilterCount > 0 ? 'No matching entries' : 'Nothing logged yet'}
                description={
                  activeFilterCount > 0
                    ? 'Try clearing a status filter to see every entry in this period.'
                    : `Add one by hand, or just tell the assistant. It knows about ${data.agent.name}.`
                }
              />
            )}
          </Card>

          <EntryModal
            key={editing?._id ?? 'new'}
            agent={data.agent}
            existing={editing}
            open={adding || editing !== null}
            onClose={() => {
              setAdding(false);
              setEditing(null);
            }}
            onSaved={() => {
              setAdding(false);
              setEditing(null);
              void reload();
            }}
          />

          <AgentModal
            key={`edit-agent-${data.agent._id}-${data.agent.fields.length}`}
            agent={data.agent}
            open={editingAgent}
            onClose={() => setEditingAgent(false)}
            onSaved={async (saved) => {
              setEditingAgent(false);
              setFilters({});
              await refreshAgents();
              if (saved.slug && saved.slug !== slug) {
                navigate(`/a/${saved.slug}`, { replace: true });
              } else {
                void reload();
              }
            }}
          />
        </>
      )}
    </Page>
  );
}

/** Non-select field summary line (select fields render as pills next to the title). */
function describeValues(agent: CustomAgent, values: Record<string, number | string>) {
  const parts = agent.fields
    .filter((field) => field.type !== 'select')
    .map((field) => {
      const value = values?.[field.key];
      if (value === undefined || value === null || value === '') return null;
      if (field.type === 'number') {
        return `${value}${field.unit ? ` ${field.unit}` : ''} ${field.label.toLowerCase()}`;
      }
      if (field.type === 'date') {
        return `${field.label}: ${formatFieldDate(String(value))}`;
      }
      return `${field.label}: ${value}`;
    })
    .filter(Boolean);

  if (parts.length) return parts.join(' · ');
  const hasSelect = agent.fields.some((f) => f.type === 'select' && values?.[f.key]);
  return hasSelect ? '' : 'No fields recorded';
}

function EntryModal({
  agent,
  existing,
  open,
  onClose,
  onSaved
}: {
  agent: CustomAgent;
  existing: CustomEntry | null;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(existing?.title ?? '');
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(existing?.values ?? {}).map(([key, value]) => [key, String(value)])
    )
  );
  const [note, setNote] = useState(existing?.note ?? '');
  const [date, setDate] = useState(() =>
    (existing?.date ?? new Date().toISOString()).slice(0, 10)
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // Blank inputs are left out rather than saved as 0, so an untouched stat
      // does not drag the averages down.
      const filled: Record<string, number | string> = {};
      for (const field of agent.fields) {
        const raw = values[field.key];
        if (raw === undefined || raw.trim() === '') continue;
        filled[field.key] = field.type === 'number' ? Number(raw) : raw.trim();
      }

      const body = {
        title: title.trim(),
        values: filled,
        note: note.trim(),
        date: new Date(`${date}T12:00:00`).toISOString()
      };

      if (existing) await agentApi.updateEntry(existing._id, body);
      else await agentApi.createEntry(agent.slug, body);

      onSaved();
    } catch (err) {
      setError(errorMessage(err, 'Could not save this entry.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      title={existing ? `Edit ${agent.name.toLowerCase()} entry` : `Add ${agent.name.toLowerCase()} entry`}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="entry-title">
            Title
          </label>
          <input
            id="entry-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Order #104"
            required
            autoFocus
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {agent.fields.map((field: CustomAgentField) => {
            const current = values[field.key] ?? '';
            const options = field.options ?? [];
            const isLegacySelect =
              field.type === 'select' && current !== '' && !options.includes(current);
            return (
              <div key={field.key}>
                <label className="label" htmlFor={`entry-${field.key}`}>
                  {field.label}
                  {field.type === 'number' && field.unit && (
                    <span className="normal-case text-muted/70"> ({field.unit})</span>
                  )}
                </label>
                {field.type === 'select' ? (
                  <select
                    id={`entry-${field.key}`}
                    className="input"
                    value={current}
                    onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))}
                  >
                    <option value="">Choose an option</option>
                    {isLegacySelect && (
                      <option value={current}>{current} (previous)</option>
                    )}
                    {options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`entry-${field.key}`}
                    className="input"
                    type={
                      field.type === 'number'
                        ? 'number'
                        : field.type === 'date'
                          ? 'date'
                          : 'text'
                    }
                    step={field.type === 'number' ? 'any' : undefined}
                    value={current}
                    onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))}
                  />
                )}
              </div>
            );
          })}
        </div>

        <div>
          <label className="label" htmlFor="entry-note">
            Note <span className="normal-case text-muted/70">(optional)</span>
          </label>
          <input
            id="entry-note"
            className="input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <div>
          <label className="label" htmlFor="entry-date">
            Entry date
          </label>
          <input
            id="entry-date"
            className="input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        {error && (
          <p className="rounded-xl border border-expense/25 bg-expense/5 px-3 py-2 text-sm text-ink">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? <Spinner /> : existing ? 'Save changes' : 'Save entry'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
