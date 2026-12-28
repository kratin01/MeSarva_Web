/**
 * Recurring investment plans (SIPs) and upcoming deductions.
 *
 * Kept separate from executed contributions so users can manage deduction
 * dates, annual step-up percentages, investment horizons and instalment
 * lifecycle states without distorting realised portfolio totals.
 */
import { useState } from 'react';
import { investmentApi } from '@/api';
import { errorMessage } from '@/api/http';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/States';
import { PencilIcon, PlusIcon, TrashIcon } from '@/components/ui/Icons';
import { formatDay, formatMoney, labelise } from '@/lib/format';
import type {
  InvestmentPlan,
  InvestmentPlanFrequency,
  InvestmentPlanStatus,
  InvestmentPlanSummary,
  InvestmentStatus,
  UpcomingDeduction
} from '@/types';

const INITIAL_SIP_GAP_DAYS = 30;

const PLAN_TYPES = [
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

const FREQUENCIES: { value: InvestmentPlanFrequency; label: string }[] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'weekly', label: 'Weekly' }
];

const PLAN_STATUSES: { value: InvestmentPlanStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' }
];

function ordinal(day: number) {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  const mod10 = day % 10;
  if (mod10 === 1) return `${day}st`;
  if (mod10 === 2) return `${day}nd`;
  if (mod10 === 3) return `${day}rd`;
  return `${day}th`;
}

function horizonText(months: number | null) {
  if (!months) return 'Open-ended';
  if (months % 12 === 0) {
    const yrs = months / 12;
    return `${yrs} year${yrs === 1 ? '' : 's'}`;
  }
  return `${months} month${months === 1 ? '' : 's'}`;
}

function countdownText(inDays: number | null) {
  if (inDays === null) return '';
  if (inDays === 0) return 'Due today';
  if (inDays === 1) return 'Due tomorrow';
  if (inDays > 1) return `In ${inDays} days`;
  const late = Math.abs(inDays);
  return `${late} day${late === 1 ? '' : 's'} overdue`;
}

export function InvestmentPlansPanel({
  plans,
  summary,
  currency,
  onChanged,
  onNewPlan
}: {
  plans: InvestmentPlan[];
  summary: InvestmentPlanSummary;
  currency: string;
  onChanged: () => void;
  onNewPlan: () => void;
}) {
  const [editing, setEditing] = useState<InvestmentPlan | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<InvestmentPlan | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const money = (v: number) => formatMoney(v, currency);

  const handleUpcomingStatus = async (item: UpcomingDeduction, nextStatus: InvestmentStatus) => {
    const key = `${item.planId}:${item.scheduledFor}:${nextStatus}`;
    setBusyId(key);
    setError(null);
    try {
      if (item.investmentId) {
        await investmentApi.update(item.investmentId, { status: nextStatus });
      } else {
        await investmentApi.recordInstalment(item.planId, {
          status: nextStatus,
          amount: item.amount,
          scheduledFor: item.scheduledFor,
          date: new Date(`${item.scheduledFor}T12:00:00`).toISOString()
        });
      }
      onChanged();
    } catch (err) {
      setError(errorMessage(err, 'Could not update that deduction.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleSkipCycle = async (item: UpcomingDeduction) => {
    const key = `${item.planId}:${item.scheduledFor}:skip`;
    setBusyId(key);
    setError(null);
    try {
      await investmentApi.updatePlan(item.planId, { skipCycle: item.scheduledFor });
      onChanged();
    } catch (err) {
      setError(errorMessage(err, 'Could not skip that deduction.'));
    } finally {
      setBusyId(null);
    }
  };

  const togglePause = async (plan: InvestmentPlan) => {
    setBusyId(plan._id);
    setError(null);
    try {
      await investmentApi.updatePlan(plan._id, {
        status: plan.status === 'active' ? 'paused' : 'active'
      });
      onChanged();
    } catch (err) {
      setError(errorMessage(err, 'Could not update that plan.'));
    } finally {
      setBusyId(null);
    }
  };

  const deletePlan = async (plan: InvestmentPlan) => {
    setBusyId(plan._id);
    setError(null);
    try {
      await investmentApi.removePlan(plan._id);
      setConfirmDelete(null);
      onChanged();
    } catch (err) {
      setError(errorMessage(err, 'Could not delete that plan.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mb-6 space-y-4">
      {error && (
        <p className="rounded-xl border border-expense/25 bg-expense/5 px-4 py-2.5 text-sm text-ink">
          {error}
        </p>
      )}

      {summary.upcoming.length > 0 && (
        <Card
          title="Upcoming and pending deductions"
          description={`${money(summary.dueInNext30Days)} across ${summary.upcoming.length} due in the next 30 days. Only marked successful entries count in realised totals.`}
          bodyClassName="p-0 sm:p-0"
        >
          <ul className="divide-y divide-line">
            {summary.upcoming.map((item) => {
              const rowKey = `${item.planId}:${item.scheduledFor}:${item.investmentId ?? 'u'}`;
              const working = busyId?.startsWith(`${item.planId}:${item.scheduledFor}:`);
              const isFuture = item.inDays > 0;
              return (
                <li
                  key={rowKey}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                      <span className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] font-medium text-muted">
                        {item.status === 'unrecorded' ? 'Scheduled' : labelise(item.status)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {formatDay(item.scheduledFor)} · {countdownText(item.inDays)} · {money(item.amount)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {!isFuture && (
                      <button
                        type="button"
                        disabled={Boolean(working)}
                        onClick={() => void handleUpcomingStatus(item, 'successful')}
                        className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 disabled:opacity-50"
                      >
                        Mark paid
                      </button>
                    )}
                    {isFuture && item.status === 'unrecorded' && (
                      <button
                        type="button"
                        disabled={Boolean(working)}
                        onClick={() => void handleUpcomingStatus(item, 'scheduled')}
                        className="rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-muted transition hover:bg-canvas hover:text-ink disabled:opacity-50"
                      >
                        Schedule
                      </button>
                    )}
                    {!isFuture && item.status !== 'pending' && (
                      <button
                        type="button"
                        disabled={Boolean(working)}
                        onClick={() => void handleUpcomingStatus(item, 'pending')}
                        className="rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-muted transition hover:bg-canvas hover:text-ink disabled:opacity-50"
                      >
                        Pending
                      </button>
                    )}
                    {!isFuture && (
                      <button
                        type="button"
                        disabled={Boolean(working)}
                        onClick={() => void handleUpcomingStatus(item, 'failed')}
                        className="rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-muted transition hover:bg-canvas hover:text-expense disabled:opacity-50"
                      >
                        Failed
                      </button>
                    )}
                    {item.status === 'unrecorded' && (
                      <button
                        type="button"
                        disabled={Boolean(working)}
                        onClick={() => void handleSkipCycle(item)}
                        className="rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-muted transition hover:bg-canvas hover:text-ink disabled:opacity-50"
                        title="Skip this cycle (for example, broker 30-day initial gap)"
                      >
                        Skip
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <Card
        title="Recurring plans (SIPs)"
        description={
          plans.length
            ? `${summary.activeCount} active · ${money(summary.monthlyCommitment)}/month committed (${money(summary.yearlyCommitment)}/year)`
            : 'Keep your monthly SIPs, deduction dates, annual step-ups and horizons separate from executed transactions.'
        }
        action={
          <button type="button" className="btn-ghost" onClick={onNewPlan}>
            <PlusIcon className="h-4 w-4" />
            New SIP plan
          </button>
        }
        bodyClassName={plans.length ? 'p-0 sm:p-0' : undefined}
      >
        {plans.length === 0 ? (
          <p className="text-sm text-muted">
            No recurring plans yet. Create one here or tell the assistant: "Start a 10,000 monthly SIP in Parag Parikh Flexi Cap on the 5th with 10% yearly step-up for 10 years."
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {plans.map((plan) => {
              const isActive = plan.status === 'active';
              const stepUpText = plan.stepUpPercent > 0 ? `+${plan.stepUpPercent}%/yr step-up` : '';
              const scheduleText =
                plan.frequency === 'weekly'
                  ? 'Weekly'
                  : `${labelise(plan.frequency)} on the ${ordinal(plan.deductionDay)}`;
              const issues = [
                plan.progress.pendingCount ? `${plan.progress.pendingCount} pending` : '',
                plan.progress.failedCount ? `${plan.progress.failedCount} failed` : '',
                plan.progress.refundedCount ? `${plan.progress.refundedCount} refunded` : ''
              ].filter(Boolean);

              return (
                <li key={plan._id} className="group flex flex-wrap items-center gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-ink">{plan.name}</p>
                      {plan.status !== 'active' && (
                        <span className="rounded-full border border-line bg-canvas px-2 py-0.5 text-[11px] font-medium text-muted">
                          {labelise(plan.status)}
                        </span>
                      )}
                      {stepUpText && (
                        <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700">
                          {stepUpText}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {scheduleText} · {horizonText(plan.horizonMonths)}
                      {plan.projectedTotal ? ` (${money(plan.projectedTotal)} planned)` : ''}
                      {plan.progress.completedCount > 0 &&
                        ` · ${plan.progress.completedCount} paid (${money(plan.progress.realisedTotal)})`}
                      {issues.length > 0 && ` · ${issues.join(', ')}`}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-ink">
                      {money(plan.currentAmount)}
                      <span className="text-xs font-normal text-muted">/{plan.frequency === 'monthly' ? 'mo' : plan.frequency === 'yearly' ? 'yr' : plan.frequency}</span>
                    </p>
                    <p className="text-xs text-muted">
                      {isActive && plan.nextScheduledFor
                        ? `Next: ${formatDay(plan.nextScheduledFor)}`
                        : labelise(plan.status)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {(plan.status === 'active' || plan.status === 'paused') && (
                      <button
                        type="button"
                        disabled={busyId === plan._id}
                        onClick={() => void togglePause(plan)}
                        className="rounded-lg px-2 py-1 text-xs font-medium text-muted transition hover:bg-canvas hover:text-ink"
                      >
                        {isActive ? 'Pause' : 'Resume'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditing(plan)}
                      aria-label={`Edit plan ${plan.name}`}
                      className="row-action rounded-lg p-1.5 text-muted transition hover:bg-canvas hover:text-ink"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(plan)}
                      aria-label={`Delete plan ${plan.name}`}
                      className="row-action rounded-lg p-1.5 text-muted transition hover:bg-canvas hover:text-expense"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <PlanModal
        key={editing?._id ?? 'closed'}
        existing={editing}
        currency={currency}
        open={editing !== null}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          onChanged();
        }}
      />

      <Modal
        open={confirmDelete !== null}
        title={`Delete ${confirmDelete?.name ?? 'plan'}?`}
        onClose={() => setConfirmDelete(null)}
      >
        <div className="space-y-4">
          <p className="text-sm text-ink">
            Deleting this recurring plan stops future reminders. All previously recorded contributions stay safely in your investment history.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => setConfirmDelete(null)}>
              Cancel
            </button>
            <button
              type="button"
              disabled={busyId === confirmDelete?._id}
              className="btn bg-expense text-white hover:opacity-90"
              onClick={() => confirmDelete && void deletePlan(confirmDelete)}
            >
              Delete plan
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function PlanModal({
  existing,
  currency,
  open,
  onClose,
  onSaved
}: {
  existing: InvestmentPlan | null;
  currency: string;
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(existing?.name ?? '');
  const [type, setType] = useState(existing?.type ?? 'sip');
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [frequency, setFrequency] = useState<InvestmentPlanFrequency>(
    existing?.frequency ?? 'monthly'
  );
  const [deductionDay, setDeductionDay] = useState(
    existing ? String(existing.deductionDay) : String(new Date().getDate())
  );
  const [stepUpPercent, setStepUpPercent] = useState(
    existing ? String(existing.stepUpPercent) : '0'
  );
  const [horizonYears, setHorizonYears] = useState(
    existing?.horizonMonths ? String(Number((existing.horizonMonths / 12).toFixed(2))) : ''
  );
  const [startedOn, setStartedOn] = useState(() =>
    (existing?.startedOn ?? new Date().toISOString()).slice(0, 10)
  );
  const [firstDeductionOn, setFirstDeductionOn] = useState(() =>
    existing?.firstDeductionOn ? existing.firstDeductionOn.slice(0, 10) : ''
  );
  const [status, setStatus] = useState<InvestmentPlanStatus>(existing?.status ?? 'active');
  const [symbol, setSymbol] = useState(existing?.symbol ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const numAmount = Number(amount) || 0;
  const numStepUp = Number(stepUpPercent) || 0;
  const horizonMonths =
    horizonYears.trim() !== '' && Number(horizonYears) > 0
      ? Math.min(600, Math.max(1, Math.round(Number(horizonYears) * 12)))
      : null;

  const yearTwoAmount =
    numAmount > 0 && numStepUp > 0 ? Math.round(numAmount * (1 + numStepUp / 100) * 100) / 100 : null;

  // Suggest the next monthly cycle >= 30 days after startedOn when the immediate
  // deductionDay is within Groww / NACH's 30-day initial gap between 1st and 2nd instalments.
  const brokerGapSuggestion = (() => {
    if (frequency !== 'monthly' || !startedOn) return null;
    const match = startedOn.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    const [, y, m, d] = match.map(Number);
    const start = new Date(y, m - 1, d, 12);
    const day = Math.max(1, Math.min(31, Number(deductionDay) || d));
    const clamp = (yr: number, mo: number) =>
      new Date(yr, mo, Math.min(day, new Date(yr, mo + 1, 0).getDate()), 12);
    let candidate = clamp(y, m - 1);
    if (candidate < start) candidate = clamp(y, m);
    const gap = (dt: Date) => Math.round((dt.getTime() - start.getTime()) / 86_400_000);
    if (gap(candidate) >= INITIAL_SIP_GAP_DAYS) return null;
    let deferred = candidate;
    let guard = 0;
    while (gap(deferred) < INITIAL_SIP_GAP_DAYS && guard < 3) {
      deferred = clamp(deferred.getFullYear(), deferred.getMonth() + 1);
      guard += 1;
    }
    const iso = `${deferred.getFullYear()}-${String(deferred.getMonth() + 1).padStart(2, '0')}-${String(deferred.getDate()).padStart(2, '0')}`;
    return iso === firstDeductionOn ? null : iso;
  })();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = {
        name: name.trim(),
        instrument: name.trim(),
        type,
        amount: Number(amount),
        frequency,
        deductionDay: Math.max(1, Math.min(31, Number(deductionDay) || 1)),
        stepUpPercent: Math.max(0, Math.min(100, Number(stepUpPercent) || 0)),
        horizonMonths,
        startedOn: new Date(`${startedOn}T12:00:00`).toISOString(),
        firstDeductionOn: firstDeductionOn
          ? new Date(`${firstDeductionOn}T12:00:00`).toISOString()
          : null,
        status,
        symbol: symbol.trim().toUpperCase(),
        note: note.trim()
      };

      if (existing) await investmentApi.updatePlan(existing._id, body);
      else await investmentApi.createPlan(body);

      onSaved();
    } catch (err) {
      setError(errorMessage(err, 'Could not save this recurring plan.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      title={existing ? `Edit ${existing.name}` : 'New recurring investment plan'}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="plan-name">
            Plan or fund name
          </label>
          <input
            id="plan-name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Parag Parikh Flexi Cap SIP"
            required
            autoFocus
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="plan-amount">
              Instalment amount
            </label>
            <input
              id="plan-amount"
              className="input"
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="10000"
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="plan-type">
              Type
            </label>
            <select
              id="plan-type"
              className="input"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              {PLAN_TYPES.map((value) => (
                <option key={value} value={value}>
                  {labelise(value)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="plan-frequency">
              Frequency
            </label>
            <select
              id="plan-frequency"
              className="input"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as InvestmentPlanFrequency)}
            >
              {FREQUENCIES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {frequency !== 'weekly' && (
            <div>
              <label className="label" htmlFor="plan-day">
                Deduction day (1 to 31)
              </label>
              <input
                id="plan-day"
                className="input"
                type="number"
                min="1"
                max="31"
                value={deductionDay}
                onChange={(e) => setDeductionDay(e.target.value)}
                required
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="plan-stepup">
              Annual step-up % <span className="normal-case text-muted/70">(optional)</span>
            </label>
            <input
              id="plan-stepup"
              className="input"
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={stepUpPercent}
              onChange={(e) => setStepUpPercent(e.target.value)}
              placeholder="10"
            />
          </div>

          <div>
            <label className="label" htmlFor="plan-horizon">
              Horizon in years <span className="normal-case text-muted/70">(optional)</span>
            </label>
            <input
              id="plan-horizon"
              className="input"
              type="number"
              min="0.25"
              max="50"
              step="any"
              value={horizonYears}
              onChange={(e) => setHorizonYears(e.target.value)}
              placeholder="10"
            />
          </div>
        </div>

        {yearTwoAmount !== null && (
          <p className="rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-muted">
            Starts at {formatMoney(numAmount, currency)}, steps up to{' '}
            <strong className="text-ink">{formatMoney(yearTwoAmount, currency)}</strong> in year 2
            {horizonMonths ? ` across ${horizonText(horizonMonths)}` : ''}.
          </p>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="plan-start">
              Start date
            </label>
            <input
              id="plan-start"
              className="input"
              type="date"
              value={startedOn}
              onChange={(e) => setStartedOn(e.target.value)}
            />
          </div>

          <div>
            <label className="label" htmlFor="plan-first-deduction">
              First auto-debit <span className="normal-case text-muted/70">(optional)</span>
            </label>
            <input
              id="plan-first-deduction"
              className="input"
              type="date"
              value={firstDeductionOn}
              onChange={(e) => setFirstDeductionOn(e.target.value)}
            />
            {brokerGapSuggestion && (
              <button
                type="button"
                className="mt-1 text-left text-xs font-medium text-brand-700 hover:underline"
                onClick={() => setFirstDeductionOn(brokerGapSuggestion)}
              >
                Use 30-day broker gap ({formatDay(brokerGapSuggestion)})
              </button>
            )}
          </div>
        </div>

        {existing && (
          <div>
            <label className="label" htmlFor="plan-status">
              Plan status
            </label>
            <select
              id="plan-status"
              className="input"
              value={status}
              onChange={(e) => setStatus(e.target.value as InvestmentPlanStatus)}
            >
              {PLAN_STATUSES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="plan-symbol">
              AMFI scheme code <span className="normal-case text-muted/70">(optional)</span>
            </label>
            <input
              id="plan-symbol"
              className="input"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="Auto-detected (e.g. 122639)"
              maxLength={20}
            />
          </div>

          <div>
            <label className="label" htmlFor="plan-note">
              Note <span className="normal-case text-muted/70">(optional)</span>
            </label>
            <input
              id="plan-note"
              className="input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Autopay via HDFC mandate"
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
            {existing ? 'Save changes' : 'Create plan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
