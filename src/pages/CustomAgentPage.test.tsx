import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { agentApi } from '@/api';
import { CustomAgentPage } from './CustomAgentPage';
import type { CustomAgent, CustomEntry } from '@/types';

vi.mock('@/api', () => ({
  agentApi: {
    entries: vi.fn(),
    report: vi.fn(),
    createEntry: vi.fn(),
    updateEntry: vi.fn(),
    removeEntry: vi.fn(),
    create: vi.fn(),
    update: vi.fn()
  }
}));
vi.mock('@/context/AgentsContext', () => ({
  useAgents: () => ({ agents: [], max: 2, refresh: vi.fn().mockResolvedValue(undefined) })
}));
vi.mock('@/components/insights/TipsPanel', () => ({ TipsPanel: () => null }));
vi.mock('@/components/charts/Charts', () => ({ TrendChart: () => null }));

const ordersAgent: CustomAgent = {
  _id: 'agent-1',
  name: 'Orders',
  slug: 'orders',
  description: 'Customer deliveries and payments',
  prompt: 'Track orders',
  icon: 'spark',
  active: true,
  fields: [
    { key: 'amount', label: 'Amount', type: 'number', unit: 'INR', options: [] },
    { key: 'delivery_date', label: 'Delivery Date', type: 'date', unit: '', options: [] },
    {
      key: 'order_status',
      label: 'Order Status',
      type: 'select',
      unit: '',
      options: ['Delivered', 'To be delivered', 'Ready for pickup']
    },
    {
      key: 'payment_status',
      label: 'Payment Status',
      type: 'select',
      unit: '',
      options: ['Received', 'Advance received']
    }
  ]
};

const priya: CustomEntry = {
  _id: 'entry-1',
  title: 'Priya Cake',
  values: {
    amount: 1200,
    delivery_date: '2026-12-29',
    order_status: 'To be delivered',
    payment_status: 'Advance received'
  },
  note: 'Chocolate',
  date: '2026-12-28T12:00:00.000Z',
  source: 'manual'
};

const rohan: CustomEntry = {
  _id: 'entry-2',
  title: 'Rohan Gift Box',
  values: {
    amount: 800,
    delivery_date: '2026-12-27',
    order_status: 'Delivered',
    payment_status: 'Received'
  },
  note: '',
  date: '2026-12-27T12:00:00.000Z',
  source: 'manual'
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(agentApi.report).mockResolvedValue(undefined);
  vi.mocked(agentApi.createEntry).mockResolvedValue(priya);
  vi.mocked(agentApi.update).mockResolvedValue(ordersAgent);
  vi.mocked(agentApi.entries).mockImplementation(async (_slug, _range = 'month', offset = 0, opts) => {
    const statusFilter = opts?.filters?.order_status;
    const items = statusFilter
      ? [priya, rohan].filter((e) => e.values.order_status === statusFilter)
      : [priya, rohan];
    return {
      agent: ordersAgent,
      items,
      summary: {
        range: 'this month',
        count: 2,
        totals: [{ key: 'amount', label: 'Amount', unit: 'INR', total: 2000, average: 1000 }],
        breakdowns: [
          {
            key: 'order_status',
            label: 'Order Status',
            counts: [
              { value: 'To be delivered', count: 1 },
              { value: 'Delivered', count: 1 },
              { value: 'Ready for pickup', count: 0 }
            ]
          },
          {
            key: 'payment_status',
            label: 'Payment Status',
            counts: [
              { value: 'Advance received', count: 1 },
              { value: 'Received', count: 1 }
            ]
          }
        ],
        byDay: []
      },
      page: { limit: 7, offset, total: items.length, hasMore: false }
    };
  });
});
afterEach(cleanup);

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/a/orders']}>
      <Routes>
        <Route path="/a/:slug" element={<CustomAgentPage />} />
      </Routes>
    </MemoryRouter>
  );
}

it('shows dropdown breakdowns, filters by status chip and exports an Excel report', async () => {
  renderPage();
  expect(await screen.findByText('Priya Cake')).toBeTruthy();
  expect(screen.getByText('Rohan Gift Box')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Excel report' }));
  await waitFor(() => expect(agentApi.report).toHaveBeenCalledWith('orders', 'month', 'Orders'));

  fireEvent.click(screen.getByRole('button', { name: /To be delivered/ }));
  await waitFor(() =>
    expect(agentApi.entries).toHaveBeenCalledWith('orders', 'month', 0, {
      filters: { order_status: 'To be delivered' }
    })
  );
  expect(screen.queryByText('Rohan Gift Box')).toBeNull();
  expect(screen.getByText('Priya Cake')).toBeTruthy();
});

it('creates an entry with date and dropdown values and tracks dropdown option renames when editing fields', async () => {
  renderPage();
  await screen.findByText('Priya Cake');

  // Add entry with date + select fields
  fireEvent.click(screen.getByRole('button', { name: 'Add entry' }));
  fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Neha Hamper' } });
  fireEvent.change(screen.getByLabelText('Delivery Date'), { target: { value: '2026-12-31' } });
  fireEvent.change(screen.getByLabelText('Order Status'), { target: { value: 'Ready for pickup' } });
  fireEvent.change(screen.getByLabelText('Payment Status'), { target: { value: 'Advance received' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save entry' }));

  await waitFor(() =>
    expect(agentApi.createEntry).toHaveBeenCalledWith(
      'orders',
      expect.objectContaining({
        title: 'Neha Hamper',
        values: {
          delivery_date: '2026-12-31',
          order_status: 'Ready for pickup',
          payment_status: 'Advance received'
        }
      })
    )
  );

  // Edit fields: rename an existing dropdown option & add a new option via comma-separated input
  fireEvent.click(screen.getByRole('button', { name: 'Edit fields' }));
  const optInput = screen.getByLabelText('Order Status option 2');
  fireEvent.change(optInput, { target: { value: 'Pending delivery' } });
  const addOpt = screen.getByLabelText('Add dropdown options for Order Status');
  fireEvent.change(addOpt, { target: { value: 'Cancelled, On hold' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

  await waitFor(() =>
    expect(agentApi.update).toHaveBeenCalledWith(
      'agent-1',
      expect.objectContaining({
        fields: expect.arrayContaining([
          expect.objectContaining({
            key: 'order_status',
            type: 'select',
            options: ['Delivered', 'Pending delivery', 'Ready for pickup', 'Cancelled', 'On hold'],
            optionRenames: { 'To be delivered': 'Pending delivery' }
          })
        ])
      })
    )
  );
});
