import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { investmentApi } from '@/api';
import { InvestmentsPage } from './InvestmentsPage';
import type { Investment, InvestmentPlan } from '@/types';

vi.mock('@/api', () => ({
  investmentApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    holdings: vi.fn(),
    sipValuation: vi.fn(),
    plans: vi.fn(),
    createPlan: vi.fn(),
    updatePlan: vi.fn(),
    removePlan: vi.fn(),
    recordInstalment: vi.fn()
  }
}));
vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({ user: { currency: 'INR' }, setUser: vi.fn() })
}));
vi.mock('@/context/StatusContext', () => ({
  useServiceNotice: () => ''
}));
vi.mock('@/components/insights/TipsPanel', () => ({ TipsPanel: () => null }));
vi.mock('@/components/investments/HoldingsPanel', () => ({ HoldingsPanel: () => null }));
vi.mock('@/components/charts/Charts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/components/charts/Charts')>()),
  BarsChart: () => null,
  DonutChart: () => null
}));

const sipPlan: InvestmentPlan = {
  _id: 'plan-1',
  name: 'Parag Parikh Flexi Cap SIP',
  instrument: 'Parag Parikh Flexi Cap',
  type: 'sip',
  symbol: '',
  amount: 10000,
  frequency: 'monthly',
  deductionDay: 5,
  stepUpPercent: 10,
  horizonMonths: 120,
  startedOn: '2026-01-05T12:00:00.000Z',
  status: 'active',
  endedOn: null,
  note: '',
  source: 'manual',
  currentAmount: 10000,
  monthlyEquivalent: 10000,
  yearlyEquivalent: 120000,
  endsOn: '2036-01-05T12:00:00.000Z',
  projectedTotal: 1912490,
  nextDeductionOn: '2027-01-05T12:00:00.000Z',
  nextScheduledFor: '2027-01-05',
  nextAmount: 11000,
  nextDeductionInDays: 8,
  progress: {
    completedCount: 1,
    scheduledCount: 0,
    pendingCount: 0,
    failedCount: 1,
    refundedCount: 0,
    realisedTotal: 10000,
    remainingMonths: 108
  }
};

const paidRow: Investment = {
  _id: 'inv-1',
  amount: 10000,
  type: 'sip',
  instrument: 'Parag Parikh Flexi Cap',
  quantity: null,
  symbol: '',
  status: 'successful',
  plan: 'plan-1',
  scheduledFor: '2026-12-05',
  note: '',
  date: '2026-12-05T12:00:00.000Z',
  source: 'manual'
};

const failedRow: Investment = {
  _id: 'inv-2',
  amount: 5000,
  type: 'sip',
  instrument: 'Nifty 50 Index',
  quantity: null,
  symbol: '',
  status: 'failed',
  plan: null,
  scheduledFor: '',
  note: 'Low balance',
  date: '2026-12-12T12:00:00.000Z',
  source: 'chat'
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(investmentApi.recordInstalment).mockResolvedValue({
    investment: paidRow,
    updated: false
  });
  vi.mocked(investmentApi.createPlan).mockResolvedValue(sipPlan);
  vi.mocked(investmentApi.updatePlan).mockResolvedValue(sipPlan);
  vi.mocked(investmentApi.sipValuation).mockResolvedValue({
    range: 'this year',
    funds: [
      {
        key: 'plan:plan-1',
        name: 'Parag Parikh Flexi Cap SIP',
        planId: 'plan-1',
        schemeCode: '122639',
        schemeName: 'Parag Parikh Flexi Cap Fund - Direct Plan - Growth',
        fundHouse: 'PPFAS Mutual Fund',
        category: 'Equity Scheme - Flexi Cap Fund',
        instalments: 1,
        invested: 10000,
        units: 105.2632,
        unitsEstimated: true,
        avgNav: 95,
        latestNav: 104.5,
        latestNavDate: '2026-12-24',
        value: 11000,
        change: 1000,
        changePercent: 10,
        xirr: 18.4,
        priced: true
      }
    ],
    totals: {
      currency: 'INR',
      counted: 1,
      unpriced: 0,
      invested: 10000,
      value: 11000,
      change: 1000,
      changePercent: 10,
      xirr: 18.4
    },
    checkedAt: '2026-12-28T06:30:00.000Z'
  });
  vi.mocked(investmentApi.plans).mockResolvedValue({
    items: [sipPlan],
    summary: {
      activeCount: 1,
      pausedCount: 0,
      completedCount: 0,
      cancelledCount: 0,
      monthlyCommitment: 10000,
      yearlyCommitment: 120000,
      dueInNext30Days: 16000,
      upcomingCount: 2,
      upcoming: [
        {
          planId: 'plan-1',
          name: 'Parag Parikh Flexi Cap SIP',
          instrument: 'Parag Parikh Flexi Cap',
          type: 'sip',
          amount: 5000,
          scheduledFor: '2026-12-28',
          on: '2026-12-28T12:00:00.000Z',
          inDays: 0,
          status: 'unrecorded'
        },
        {
          planId: 'plan-1',
          name: 'Parag Parikh Flexi Cap SIP',
          instrument: 'Parag Parikh Flexi Cap',
          type: 'sip',
          amount: 11000,
          scheduledFor: '2027-01-05',
          on: '2027-01-05T12:00:00.000Z',
          inDays: 8,
          status: 'unrecorded'
        }
      ]
    }
  });
  vi.mocked(investmentApi.create).mockResolvedValue(paidRow);
  vi.mocked(investmentApi.list).mockImplementation(async (_range = 'year', offset = 0, status) => {
    const items =
      status && status !== 'all'
        ? [paidRow, failedRow].filter((r) => (r.status ?? 'successful') === status)
        : [paidRow, failedRow];
    return {
      items,
      summary: {
        range: 'this year',
        total: 10000,
        count: 1,
        byType: [{ type: 'sip', amount: 10000, count: 1 }],
        byMonth: [{ month: '2026-12', amount: 10000 }],
        topInstruments: [{ instrument: 'Parag Parikh Flexi Cap', amount: 10000 }],
        byStatus: [
          { status: 'successful', amount: 10000, count: 1 },
          { status: 'scheduled', amount: 0, count: 0 },
          { status: 'pending', amount: 0, count: 0 },
          { status: 'failed', amount: 5000, count: 1 },
          { status: 'refunded', amount: 0, count: 0 }
        ]
      },
      page: { limit: 7, offset, total: items.length, hasMore: false }
    };
  });
});
afterEach(cleanup);

it('renders recurring SIP plans, allows Mark paid only for due/past deductions and Schedule/Skip for future ones', async () => {
  render(<InvestmentsPage />);
  expect(await screen.findByText('Upcoming and pending deductions')).toBeTruthy();
  expect(screen.getByText('+10%/yr step-up')).toBeTruthy();
  expect(screen.getByText('Nifty 50 Index')).toBeTruthy();

  // Only the due-today item (inDays: 0) shows Mark paid; the future item (inDays: 8) shows Schedule instead.
  const markPaidButtons = screen.getAllByRole('button', { name: 'Mark paid' });
  expect(markPaidButtons).toHaveLength(1);
  fireEvent.click(markPaidButtons[0]);
  await waitFor(() =>
    expect(investmentApi.recordInstalment).toHaveBeenCalledWith(
      'plan-1',
      expect.objectContaining({
        status: 'successful',
        amount: 5000,
        scheduledFor: '2026-12-28'
      })
    )
  );

  const scheduleButtons = screen.getAllByRole('button', { name: 'Schedule' });
  expect(scheduleButtons).toHaveLength(1);
  fireEvent.click(scheduleButtons[0]);
  await waitFor(() =>
    expect(investmentApi.recordInstalment).toHaveBeenCalledWith(
      'plan-1',
      expect.objectContaining({
        status: 'scheduled',
        amount: 11000,
        scheduledFor: '2027-01-05'
      })
    )
  );

  const skipButtons = screen.getAllByRole('button', { name: 'Skip' });
  fireEvent.click(skipButtons[1]);
  await waitFor(() =>
    expect(investmentApi.updatePlan).toHaveBeenCalledWith('plan-1', { skipCycle: '2027-01-05' })
  );

  fireEvent.click(screen.getByRole('button', { name: /Failed 1/ }));
  await waitFor(() => expect(investmentApi.list).toHaveBeenCalledWith('year', 0, 'failed'));
  expect(screen.queryByText('Parag Parikh Flexi Cap')).toBeNull();
  expect(screen.getByText('Nifty 50 Index')).toBeTruthy();
});

it('creates a new recurring SIP plan and suggests the 30-day broker gap when first cycle is < 30 days away', async () => {
  render(<InvestmentsPage />);
  await screen.findByText('Recurring plans (SIPs)');

  fireEvent.click(screen.getAllByRole('button', { name: /New SIP plan/i })[0]);
  fireEvent.change(screen.getByLabelText('Plan or fund name'), {
    target: { value: 'UTI Nifty 50 SIP' }
  });
  fireEvent.change(screen.getByLabelText('Instalment amount'), { target: { value: '5000' } });
  fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-12-10' } });
  fireEvent.change(screen.getByLabelText('Deduction day (1 to 31)'), { target: { value: '4' } });

  // 10 Dec -> 4 Jan is 25 days (< 30-day Groww initial gap), so 4 Feb 2027 is offered.
  const gapBtn = screen.getByRole('button', { name: /Use 30-day broker gap/i });
  fireEvent.click(gapBtn);
  expect((screen.getByLabelText(/First auto-debit/i) as HTMLInputElement).value).toBe('2027-02-04');

  // At exactly 30 days (5 Dec -> 4 Jan), no broker-gap deferral is suggested.
  fireEvent.change(screen.getByLabelText(/First auto-debit/i), { target: { value: '' } });
  fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-12-05' } });
  expect(screen.queryByRole('button', { name: /Use 30-day broker gap/i })).toBeNull();

  fireEvent.change(screen.getByLabelText('Deduction day (1 to 31)'), { target: { value: '10' } });
  fireEvent.change(screen.getByLabelText(/Annual step-up %/i), { target: { value: '15' } });
  fireEvent.change(screen.getByLabelText(/Horizon in years/i), { target: { value: '5' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create plan' }));

  await waitFor(() =>
    expect(investmentApi.createPlan).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'UTI Nifty 50 SIP',
        amount: 5000,
        frequency: 'monthly',
        deductionDay: 10,
        stepUpPercent: 15,
        horizonMonths: 60
      })
    )
  );
});

it('prevents selecting settled statuses for future dates in Add investment modal', async () => {
  render(<InvestmentsPage />);
  await screen.findByText('Recurring plans (SIPs)');

  fireEvent.click(screen.getByRole('button', { name: /Add investment/i }));
  fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '2000' } });
  fireEvent.change(screen.getByLabelText(/Fund or instrument/i), {
    target: { value: 'Parag Parikh Flexi Cap' }
  });
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2099-01-04' } });

  const statusSelect = screen.getByLabelText('Payment status') as HTMLSelectElement;
  expect(statusSelect.value).toBe('scheduled');
  expect((screen.getByRole('option', { name: 'Successful' }) as HTMLOptionElement).disabled).toBe(
    true
  );
  expect((screen.getByRole('option', { name: 'Failed' }) as HTMLOptionElement).disabled).toBe(true);
  expect((screen.getByRole('option', { name: 'Scheduled' }) as HTMLOptionElement).disabled).toBe(
    false
  );

  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  await waitFor(() =>
    expect(investmentApi.create).toHaveBeenCalledWith(
      expect.objectContaining({
        amount: 2000,
        status: 'scheduled'
      })
    )
  );
});

it('fetches live AMFI SIP valuation with current value, profit and XIRR on click', async () => {
  render(<InvestmentsPage />);
  await screen.findByText('How your SIPs and mutual funds are doing');

  fireEvent.click(screen.getByRole('button', { name: 'Check SIP values' }));
  await waitFor(() => expect(investmentApi.sipValuation).toHaveBeenCalledWith('year'));
  expect(await screen.findByText('AMFI 122639')).toBeTruthy();
  expect(screen.getByText('+18.4%')).toBeTruthy();
  expect(screen.getAllByText('₹11,000').length).toBeGreaterThan(0);
});
