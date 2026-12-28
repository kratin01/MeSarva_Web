/** Investment analytics, recurring SIP plans and instalment lifecycle management. */
import { useState } from 'react';
import { investmentApi } from '@/api';
import { errorMessage } from '@/api/http';
import { useFetch } from '@/hooks/useFetch';
import { useLoadMore } from '@/hooks/useLoadMore';
import { useAuth } from '@/context/AuthContext';
import { Page, PageHeader } from '@/components/layout/Page';
import { Card } from '@/components/ui/Card';
import { Stat } from '@/components/ui/Stat';
import { Modal } from '@/components/ui/Modal';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { RangePicker } from '@/components/ui/RangePicker';
import { EmptyState, ErrorState, Loading, Spinner } from '@/components/ui/States';
import { LoadMore } from '@/components/ui/LoadMore';
import { TipsPanel } from '@/components/insights/TipsPanel';
import { HoldingsPanel } from '@/components/investments/HoldingsPanel';
import { SipValuationPanel } from '@/components/investments/SipValuationPanel';
import { InvestmentPlansPanel, PlanModal } from '@/components/investments/InvestmentPlansPanel';
import { PencilIcon, PlusIcon, TrendIcon } from '@/components/ui/Icons';
import { BarsChart, DonutChart, Legend } from '@/components/charts/Charts';
import { formatDay, formatMoney, formatMonth, formatRelativeDay, labelise } from '@/lib/format';
import type { Investment, InvestmentPlan, InvestmentStatus, Range } from '@/types';

const TYPES = [
  'sip',
  'mutual_fund',
  'liquid_fund',
  'stocks',
  'gold',
  'fixed_deposit',
  'ppf',
  'crypto',
  'other'
];

const STATUSES: InvestmentStatus[] = ['successful', 'scheduled', 'pending', 'failed', 'refunded'];

const STATUS_BADGE: Record<InvestmentStatus, string> = {
  successful: 'bg-health/15 text-ink',
  scheduled: 'bg-invest/15 text-ink',
  pending: 'bg-brand-50 text-brand-700',
  failed: 'bg-expense/15 text-expense',
  refunded: 'border border-line bg-canvas text-muted'
};

/** Matches QUANTITY_TYPES and MUTUAL_FUND_TYPES on the server. */
const QUANTITY_TYPES = ['stocks'];
const MUTUAL_FUND_TYPES = ['sip', 'mutual_fund', 'liquid_fund'];

export function InvestmentsPage() {
  const { user } = useAuth();
  const [range, setRange] = useState<Range>('year');
  const [statusFilter, setStatusFilter] = useState<InvestmentStatus | 'all'>('all');
  const [adding, setAdding] = useState(false);
  const [addingPlan, setAddingPlan] = useState(false);
  const [editing, setEditing] = useState<Investment | null>(null);

  const { data, loading, error, reload } = useFetch(
    () => investmentApi.list(range, 0, statusFilter),
    [range, statusFilter]
  );
  const plansQuery = useFetch(() => investmentApi.plans(), []);
  const currency = user?.currency ?? 'INR';
  const money = (value: number) => formatMoney(value, currency);

  const rows = useLoadMore({
    first: data?.items ?? [],
    firstPage: data?.page,
    resetKey: `${range}|${statusFilter}`,
    fetchMore: (offset) => investmentApi.list(range, offset, statusFilter)
  });

  const reloadAll = () => {
    void reload();
    void plansQuery.reload();
  };

  const remove = async (id: string) => {
    await investmentApi.remove(id);
    reloadAll();
  };

  const plans = plansQuery.data?.items ?? [];
  const planSummary = plansQuery.data?.summary ?? {
    activeCount: 0,
    pausedCount: 0,
    completedCount: 0,
    cancelledCount: 0,
    monthlyCommitment: 0,
    yearlyCommitment: 0,
    dueInNext30Days: 0,
    upcomingCount: 0,
    upcoming: []
  };
  const planNameById = new Map(plans.map((p) => [p._id, p.name]));

  const monthCount = data?.summary.byMonth.length ?? 0;
  const statusCounts = new Map(
    (data?.summary.byStatus ?? []).map((entry) => [entry.status, entry])
  );
  const nonRealisedCount = STATUSES.filter((s) => s !== 'successful').reduce(
    (sum, s) => sum + (statusCounts.get(s)?.count ?? 0),
    0
  );
  const totalRowsAllStatuses = (data?.summary.byStatus ?? []).reduce((sum, s) => sum + s.count, 0);

  return (
    <Page>
      <PageHeader
        title="Investments"
        subtitle="Realised contributions, recurring SIP plans and upcoming deductions."
        action={
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-ghost" onClick={() => setAddingPlan(true)}>
              <PlusIcon className="h-4 w-4" />
              New SIP plan
            </button>
            <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
              <PlusIcon className="h-4 w-4" />
              Add investment
            </button>
          </div>
        }
      />

      <div className="mb-6">
        <RangePicker
          value={range}
          onChange={setRange}
          options={[
            { value: 'month', label: 'Month' },
            { value: 'last_month', label: 'Last month' },
            { value: 'year', label: 'Year' },
            { value: 'all', label: 'All time' }
          ]}
        />
      </div>

      <TipsPanel domain="investment" range={range} accent="#6B87A8" disabled={!data?.summary.count} />

      <SipValuationPanel
        key={`mf:${range}:${data?.summary.total}`}
        range={range}
        hasMutualFunds={
          !loading &&
          Boolean(data?.summary.byType.some((item) => MUTUAL_FUND_TYPES.includes(item.type)))
        }
      />

      <HoldingsPanel
        key={`${range}:${currency}:${data?.summary.total}`}
        range={range}
        currency={currency}
        hasStocks={!loading && Boolean(data?.summary.byType.some((item) => QUANTITY_TYPES.includes(item.type)))}
      />

      {loading ? (
        <Loading label="Loading investments" />
      ) : error || !data ? (
        <ErrorState message={error ?? 'No data'} onRetry={reloadAll} />
      ) : (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat
              label={`Realised ${data.summary.range}`}
              value={money(data.summary.total)}
              hint={
                nonRealisedCount > 0
                  ? `${data.summary.count} successful · ${nonRealisedCount} excluded (non-successful)`
                  : `${data.summary.count} contribution${data.summary.count === 1 ? '' : 's'}`
              }
              icon={<TrendIcon className="h-4 w-4" />}
              accent="#6B87A8"
            />
            <Stat
              label="Monthly SIP commitment"
              value={money(planSummary.monthlyCommitment)}
              hint={
                planSummary.upcoming[0]
                  ? `Next: ${formatDay(planSummary.upcoming[0].scheduledFor)} (${money(planSummary.upcoming[0].amount)})`
                  : planSummary.activeCount
                    ? `${planSummary.activeCount} active plan${planSummary.activeCount === 1 ? '' : 's'}`
                    : 'No active recurring plans'
              }
              accent="#4E7C6B"
            />
            <Stat
              label="Monthly average"
              value={money(monthCount ? data.summary.total / monthCount : 0)}
              hint={`across ${monthCount} month${monthCount === 1 ? '' : 's'}`}
              accent="#6B87A8"
            />
            <Stat
              label="Largest allocation"
              value={data.summary.byType[0] ? labelise(data.summary.byType[0].type) : 'None yet'}
              hint={data.summary.byType[0] ? money(data.summary.byType[0].amount) : undefined}
              accent="#6B87A8"
            />
          </div>

          <InvestmentPlansPanel
            plans={plans}
            summary={planSummary}
            currency={currency}
            onChanged={reloadAll}
            onNewPlan={() => setAddingPlan(true)}
          />

          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
            <Card title="Realised contributions by month" className="lg:col-span-3">
              <BarsChart
                data={data.summary.byMonth.map((m) => ({ month: m.month, amount: m.amount }))}
                xKey="month"
                yKey="amount"
                color="#6B87A8"
                height={220}
                formatX={formatMonth}
                formatY={(v) => formatMoney(v, currency, true)}
              />
            </Card>

            <Card title="Allocation" className="lg:col-span-2">
              {data.summary.byType.length ? (
                <div className="space-y-4">
                  <DonutChart
                    data={data.summary.byType}
                    nameKey="type"
                    valueKey="amount"
                    height={170}
                    formatValue={money}
                  />
                  <Legend
                    items={data.summary.byType
                      .slice(0, 6)
                      .map((t) => ({ label: labelise(t.type), value: t.amount }))}
                    formatValue={money}
                  />
                </div>
              ) : (
                <EmptyState title="No allocation yet" />
              )}
            </Card>
          </div>

          <Card
            title="Contributions"
            action={
              (nonRealisedCount > 0 || statusFilter !== 'all') && (
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by payment status">
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className={statusFilter === 'all' ? 'chip-active' : 'chip'}
                  >
                    All {totalRowsAllStatuses > 0 ? totalRowsAllStatuses : ''}
                  </button>
                  {STATUSES.map((st) => {
                    const count = statusCounts.get(st)?.count ?? 0;
                    if (count === 0 && statusFilter !== st) return null;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={statusFilter === st ? 'chip-active' : 'chip'}
                      >
                        {labelise(st)} {count}
                      </button>
                    );
                  })}
                </div>
              )
            }
            bodyClassName="p-0 sm:p-0"
          >
            {rows.items.length ? (
              <>
                <ul className="scroll-list divide-y divide-line">
                  {rows.items.map((item) => {
                    const status: InvestmentStatus = item.status ?? 'successful';
                    const linkedPlan = item.plan ? planNameById.get(item.plan) : undefined;
                    return (
                      <li key={item._id} className="group flex items-center gap-3 px-5 py-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-medium text-ink">
                              {item.instrument || labelise(item.type)}
                            </p>
                            {status !== 'successful' && (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_BADGE[status]}`}
                              >
                                {labelise(status)}
                              </span>
                            )}
                            {linkedPlan && (
                              <span className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] text-muted">
                                SIP: {linkedPlan}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted">
                            {labelise(item.type)}
                            {item.quantity ? ` · ${item.quantity} × ${money(item.amount / item.quantity)}` : ''}
                            {item.note && ` · ${item.note}`}
                            {item.source === 'chat' && ' · via chat'}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p
                            className={`text-sm font-medium ${
                              status === 'failed' || status === 'refunded'
                                ? 'text-muted line-through'
                                : 'text-ink'
                            }`}
                          >
                            {money(item.amount)}
                          </p>
                          <p className="text-xs text-muted">{formatRelativeDay(item.date)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditing(item)}
                          aria-label={`Edit ${item.instrument || item.type}`}
                          className="row-action rounded-lg p-1.5 text-muted transition hover:bg-canvas hover:text-ink"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <DeleteButton label="investment" onDelete={() => remove(item._id)} />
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
                  noun="contributions"
                />
              </>
            ) : (
              <EmptyState
                title={
                  statusFilter !== 'all'
                    ? `No ${statusFilter} investments in this period`
                    : 'No investments in this period'
                }
                description='Try telling the assistant: "Start a 10,000 monthly SIP in Nifty 50 on the 5th with 10% step-up for 10 years".'
              />
            )}
          </Card>
        </>
      )}

      <InvestmentModal
        key={editing?._id ?? 'new'}
        existing={editing}
        plans={plans}
        currency={currency}
        open={adding || editing !== null}
        onClose={() => {
          setAdding(false);
          setEditing(null);
        }}
        onSaved={() => {
          setAdding(false);
          setEditing(null);
          reloadAll();
        }}
      />

      <PlanModal
        key={addingPlan ? 'new-plan' : 'closed-plan'}
        existing={null}
        currency={currency}
        open={addingPlan}
        onClose={() => setAddingPlan(false)}
        onSaved={() => {
          setAddingPlan(false);
          reloadAll();
        }}
      />
    </Page>
  );
}

const SETTLED_STATUSES: ReadonlySet<InvestmentStatus> = new Set([
  'successful',
  'failed',
  'refunded'
]);

function localTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function InvestmentModal({
  existing,
  plans,
  currency,
  open,
  onClose,
  onSaved
}: {
  existing: Investment | null;
  plans: InvestmentPlan[];
  currency: string;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [type, setType] = useState(existing?.type ?? 'sip');
  const [instrument, setInstrument] = useState(existing?.instrument ?? '');
  const [date, setDate] = useState(() =>
    existing?.date ? existing.date.slice(0, 10) : localTodayKey()
  );
  const [status, setStatus] = useState<InvestmentStatus>(() => {
    const initial = existing?.status ?? 'successful';
    const initialDate = existing?.date ? existing.date.slice(0, 10) : localTodayKey();
    return initialDate > localTodayKey() && SETTLED_STATUSES.has(initial) ? 'scheduled' : initial;
  });
  const [plan, setPlan] = useState<string>(existing?.plan ?? '');
  const [quantity, setQuantity] = useState(existing?.quantity ? String(existing.quantity) : '');
  const [symbol, setSymbol] = useState(existing?.symbol ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsQuantity = QUANTITY_TYPES.includes(type);
  const isMutualFund = MUTUAL_FUND_TYPES.includes(type);
  const isFutureDate = Boolean(date) && date > localTodayKey();
  const effectiveStatus: InvestmentStatus =
    isFutureDate && SETTLED_STATUSES.has(status) ? 'scheduled' : status;

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    if (nextDate > localTodayKey() && SETTLED_STATUSES.has(status)) {
      setStatus('scheduled');
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = {
        amount: Number(amount),
        type,
        instrument: instrument.trim(),
        status: effectiveStatus,
        plan: plan || null,
        // Stocks track share counts; mutual funds optionally accept exact units
        // or an AMFI scheme code in `symbol`.
        quantity: (needsQuantity || isMutualFund) && quantity !== '' ? Number(quantity) : null,
        symbol: needsQuantity || isMutualFund ? symbol.trim().toUpperCase() : '',
        note: note.trim(),
        date: new Date(`${date}T12:00:00`).toISOString()
      };

      if (existing) await investmentApi.update(existing._id, body);
      else await investmentApi.create(body);

      onSaved();
    } catch (err) {
      setError(errorMessage(err, 'Could not save this investment.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} title={existing ? 'Edit investment' : 'Add investment'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="inv-amount">
              Amount
            </label>
            <input
              id="inv-amount"
              className="input"
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div>
            <label className="label" htmlFor="inv-status">
              Payment status
            </label>
            <select
              id="inv-status"
              className="input"
              value={effectiveStatus}
              onChange={(e) => setStatus(e.target.value as InvestmentStatus)}
            >
              {STATUSES.map((value) => (
                <option
                  key={value}
                  value={value}
                  disabled={isFutureDate && SETTLED_STATUSES.has(value)}
                >
                  {labelise(value)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isFutureDate ? (
          <p className="rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-muted">
            Future-dated entries can only be Scheduled or Pending until the payment date arrives. They are excluded from realised totals.
          </p>
        ) : (
          effectiveStatus !== 'successful' && (
            <p className="rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-muted">
              Only successful entries are counted in realised investment totals and charts.
            </p>
          )
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="inv-type">
              Type
            </label>
            <select id="inv-type" className="input" value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((value) => (
                <option key={value} value={value}>
                  {labelise(value)}
                </option>
              ))}
            </select>
          </div>

          {plans.length > 0 && (
            <div>
              <label className="label" htmlFor="inv-plan">
                Recurring plan <span className="normal-case text-muted/70">(optional)</span>
              </label>
              <select
                id="inv-plan"
                className="input"
                value={plan}
                onChange={(e) => {
                  const chosen = e.target.value;
                  setPlan(chosen);
                  const found = plans.find((p) => p._id === chosen);
                  if (found && !instrument) {
                    setInstrument(found.instrument || found.name);
                    setType(found.type);
                    if (!amount) setAmount(String(found.currentAmount));
                  }
                }}
              >
                <option value="">One-off contribution</option>
                {plans.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="label" htmlFor="instrument">
            {needsQuantity ? 'Company' : 'Fund or instrument'}{' '}
            {!needsQuantity && <span className="normal-case text-muted/70">(optional)</span>}
          </label>
          <input
            id="instrument"
            className="input"
            value={instrument}
            onChange={(e) => setInstrument(e.target.value)}
            placeholder={needsQuantity ? 'Reliance Industries' : 'Parag Parikh Flexi Cap'}
            required={needsQuantity}
          />
        </div>

        {needsQuantity && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="inv-quantity">
                Shares
              </label>
              <input
                id="inv-quantity"
                className="input"
                type="number"
                min="0"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="10"
                required
              />
              {quantity && Number(quantity) > 0 && Number(amount) > 0 && (
                <p className="mt-1.5 text-xs text-muted">
                  {formatMoney(Number(amount) / Number(quantity), currency)} per share
                </p>
              )}
            </div>

            <div>
              <label className="label" htmlFor="inv-symbol">
                Ticker <span className="normal-case text-muted/70">(optional)</span>
              </label>
              <input
                id="inv-symbol"
                className="input"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                placeholder="RELIANCE.NS"
              />
              <p className="mt-1.5 text-xs text-muted">
                Leave blank and it is looked up from the company name.
              </p>
            </div>
          </div>
        )}

        {isMutualFund && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="inv-units">
                Units allotted <span className="normal-case text-muted/70">(optional)</span>
              </label>
              <input
                id="inv-units"
                className="input"
                type="number"
                min="0"
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Estimated from NAV if blank"
              />
            </div>

            <div>
              <label className="label" htmlFor="inv-amfi">
                AMFI scheme code <span className="normal-case text-muted/70">(optional)</span>
              </label>
              <input
                id="inv-amfi"
                className="input"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                placeholder="Auto-detected (e.g. 122639)"
                maxLength={20}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="inv-date">
              Date
            </label>
            <input
              id="inv-date"
              className="input"
              type="date"
              value={date}
              onChange={(e) => handleDateChange(e.target.value)}
            />
          </div>

          <div>
            <label className="label" htmlFor="inv-note">
              Note <span className="normal-case text-muted/70">(optional)</span>
            </label>
            <input
              id="inv-note"
              className="input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={300}
            />
          </div>
        </div>

        {error && (
          <p className="rounded-xl border border-expense/25 bg-expense/5 px-3 py-2 text-sm text-ink">
            {error}
          </p>
        )}

        <div className="flex gap-2 pt-1">
          <button type="button" className="btn-ghost flex-1" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={busy}>
            {busy && <Spinner className="h-4 w-4" />}
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}
