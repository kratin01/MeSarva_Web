/**
 * Every backend call the app makes, grouped by feature.
 * Components import from here and never touch axios directly.
 */
import { downloadFile, http } from './http';
import type {
  AdminOverview,
  AdminSort,
  AgentRun,
  AiSettingsResponse,
  AiStatus,
  AppStatus,
  AuthProviders,
  AuthResult,
  BodyGoal,
  BodyTargets,
  Conversation,
  CustomAgent,
  CustomAgentSummary,
  CustomEntry,
  Dashboard,
  DashboardPeriod,
  DraftExpense,
  DraftInvestment,
  DraftMeal,
  Expense,
  ExpenseSummary,
  ExtractedDocument,
  HoldingsResponse,
  Inspiration,
  Investment,
  InvestmentPlan,
  InvestmentPlanFrequency,
  InvestmentPlanStatus,
  InvestmentPlanSummary,
  InvestmentStatus,
  InvestmentSummary,
  Meal,
  MonthReview,
  NutritionSummary,
  OverviewInsights,
  PageInfo,
  Range,
  RecentItem,
  ReviewStory,
  SipValuationResponse,
  Subscription,
  SubscriptionSummary,
  ThreadPageInfo,
  TipsResponse,
  User
} from '@/types';

export const authApi = {
  register: (body: { name: string; email: string; password: string; emailUpdates?: boolean }) =>
    http.post<AuthResult>('/auth/register', body).then((r) => r.data),

  login: (body: { email: string; password: string }) =>
    http.post<AuthResult>('/auth/login', body).then((r) => r.data),

  verifyEmail: (body: { email: string; code: string }) =>
    http.post<{ token: string; user: User }>('/auth/verify-email', body).then((r) => r.data),

  resendCode: (body: { email: string; purpose: 'verify_email' | 'reset_password' }) =>
    http
      .post<{ ok: boolean; message: string; expiresInMinutes: number; resendAfterSeconds: number }>(
        '/auth/resend-code',
        body
      )
      .then((r) => r.data),

  forgotPassword: (body: { email: string }) =>
    http
      .post<{ ok: boolean; message: string; expiresInMinutes: number; resendAfterSeconds: number }>(
        '/auth/forgot-password',
        body
      )
      .then((r) => r.data),

  resetPassword: (body: { email: string; code: string; password: string }) =>
    http.post<{ token: string; user: User }>('/auth/reset-password', body).then((r) => r.data),

  /** `credential` is the ID token from the Google button. */
  google: (credential: string) =>
    http.post<{ token: string; user: User }>('/auth/google', { credential }).then((r) => r.data),

  /** Which sign-in methods the server has switched on. No token needed. */
  providers: () => http.get<AuthProviders>('/auth/providers').then((r) => r.data),

  me: () => http.get<{ user: User }>('/auth/me').then((r) => r.data.user),

  updateProfile: (
    body: Partial<
      Pick<
        User,
        | 'name'
        | 'currency'
        | 'monthlyBudget'
        | 'dailyCalorieGoal'
        | 'dailyProteinGoal'
        | 'heightCm'
        | 'weightKg'
        | 'bodyGoal'
        | 'overviewCards'
        | 'inspirationKind'
        | 'emailUpdates'
      >
    > & { tutorialStatus?: 'skipped' | 'completed' }
  ) => http.patch<{ user: User }>('/auth/me', body).then((r) => r.data.user),

  /** Works out BMI and suggested targets. Saves nothing. */
  bodyTargets: (body: { heightCm: number; weightKg: number; bodyGoal: BodyGoal }) =>
    http.post<BodyTargets>('/auth/me/body-targets', body).then((r) => r.data)
};

export const chatApi = {
  /** Leave `conversationId` out to start a new thread. */
  send: (message: string, conversationId?: string) =>
    http
      .post<{ run: AgentRun; conversationId: string }>('/chat', { message, conversationId })
      .then((r) => r.data),

  conversations: (offset = 0) =>
    http
      .get<{ conversations: Conversation[]; page: PageInfo }>('/chat/conversations', {
        params: { offset }
      })
      .then((r) => r.data),

  /** Leave `before` out for the newest messages; pass `oldestIndex` to go back. */
  conversation: (id: string, before?: number) =>
    http
      .get<{ conversation: Conversation; runs: AgentRun[]; page: ThreadPageInfo }>(
        `/chat/conversations/${id}`,
        { params: before === undefined ? {} : { before } }
      )
      .then((r) => r.data),

  removeConversation: (id: string) =>
    http.delete(`/chat/conversations/${id}`).then(() => undefined),

  /**
   * Voice note in, text out. Used only where the browser has no speech
   * recognition of its own — see `useVoiceInput`.
   */
  transcribe: (clip: Blob, filename = 'voice-note.webm') => {
    const form = new FormData();
    form.append('audio', clip, filename);
    return http
      .post<{ text: string }>('/chat/transcribe', form, { timeout: 60_000 })
      .then((r) => r.data.text);
  },

  status: () => http.get<AiStatus>('/chat/status').then((r) => r.data)
};

/** The AI provider screen in Settings. Keys go up, never come back down. */
export const aiApi = {
  settings: () => http.get<AiSettingsResponse>('/ai/settings').then((r) => r.data),

  save: (body: { provider: string; model?: string; baseUrl?: string; apiKey?: string }) =>
    http.put<AiSettingsResponse>('/ai/settings', body).then((r) => r.data),

  reset: () => http.delete<AiSettingsResponse>('/ai/settings').then((r) => r.data),

  models: (body: { provider: string; model?: string; baseUrl?: string; apiKey?: string }) =>
    http.post<{ models: string[] }>('/ai/models', body).then((r) => r.data.models),

  test: (body: { provider: string; model?: string; baseUrl?: string; apiKey?: string }) =>
    http.post<{ ok: boolean; model: string; ms: number }>('/ai/test', body).then((r) => r.data),

  /** One AI pass over a screen's real numbers. `domain` may be a custom agent slug. */
  tips: (domain: string, range: Range = 'month') =>
    http.post<TipsResponse>('/ai/tips', { domain, range }, { timeout: 90_000 }).then((r) => r.data)
};

export const dashboardApi = {
  overview: (period: DashboardPeriod = 'today') =>
    http.get<Dashboard>('/dashboard', { params: { period } }).then((r) => r.data),
  activity: (offset: number, limit = 8) =>
    http
      .get<{ items: RecentItem[]; page: PageInfo }>('/dashboard/activity', {
        params: { offset, limit }
      })
      .then((r) => r.data),

  /** Cached for the day on the server; the first visit of a day waits for the AI. */
  insights: (period: DashboardPeriod) =>
    http
      .get<OverviewInsights>('/dashboard/insights', { params: { period }, timeout: 90_000 })
      .then((r) => r.data),
  refreshInsights: (period: DashboardPeriod) =>
    http
      .post<OverviewInsights>('/dashboard/insights/refresh', { period }, { timeout: 90_000 })
      .then((r) => r.data),

  inspiration: () =>
    http.get<Inspiration>('/dashboard/inspiration', { timeout: 90_000 }).then((r) => r.data),
  refreshInspiration: () =>
    http
      .post<Inspiration>('/dashboard/inspiration/refresh', {}, { timeout: 90_000 })
      .then((r) => r.data)
};

/** Month in review: numbers come back fast; the AI story is a separate, slower call. */
export const reviewApi = {
  month: (month: string) =>
    http.get<MonthReview>('/review', { params: { month } }).then((r) => r.data),

  story: (month: string) =>
    http
      .get<ReviewStory>('/review/story', { params: { month }, timeout: 120_000 })
      .then((r) => r.data),

  refreshStory: (month: string) =>
    http
      .post<ReviewStory>('/review/story/refresh', { month }, { timeout: 120_000 })
      .then((r) => r.data)
};

export const adminApi = {
  overview: (days = 30, offset = 0, sort: AdminSort = 'active') =>
    http.get<AdminOverview>('/admin/overview', { params: { days, offset, sort } }).then((r) => r.data),

  /** The AI used by everyone who has not set their own key. Same shape as `aiApi`. */
  ai: {
    settings: () => http.get<AiSettingsResponse>('/admin/ai').then((r) => r.data),

    save: (body: { provider: string; model?: string; baseUrl?: string; apiKey?: string }) =>
      http.put<AiSettingsResponse>('/admin/ai', body).then((r) => r.data),

    reset: () => http.delete<AiSettingsResponse>('/admin/ai').then((r) => r.data),

    models: (body: { provider: string; model?: string; baseUrl?: string; apiKey?: string }) =>
      http.post<{ models: string[] }>('/admin/ai/models', body).then((r) => r.data.models),

    test: (body: { provider: string; model?: string; baseUrl?: string; apiKey?: string }) =>
      http.post<{ ok: boolean; model: string; ms: number }>('/admin/ai/test', body).then((r) => r.data)
  }
};

export const expenseApi = {
  /** `category` narrows the rows and the summary to one category. */
  list: (range: Range = 'month', offset = 0, category?: string) =>
    http
      .get<{ items: Expense[]; summary: ExpenseSummary; page: PageInfo }>('/expenses', {
        params: { range, offset, ...(category ? { category } : {}) }
      })
      .then((r) => r.data),

  create: (body: { amount: number; category: string; merchant?: string; note?: string; date?: string }) =>
    http.post<{ expense: Expense }>('/expenses', body).then((r) => r.data.expense),

  update: (
    id: string,
    body: Partial<{ amount: number; category: string; merchant: string; note: string; date: string }>
  ) => http.patch<{ expense: Expense }>(`/expenses/${id}`, body).then((r) => r.data.expense),

  /** Downloads the period as a spreadsheet. The server names the file. */
  report: (range: Range = 'month') =>
    downloadFile('/expenses/report', { range }, 'Expenses.xlsx'),

  remove: (id: string) => http.delete(`/expenses/${id}`).then(() => undefined)
};

export const mealApi = {
  list: (range: Range = 'week', offset = 0) =>
    http
      .get<{ items: Meal[]; summary: NutritionSummary; page: PageInfo }>('/meals', {
        params: { range, offset }
      })
      .then((r) => r.data),

  create: (body: {
    mealType: string;
    items: { name: string; quantity?: string; calories: number; protein: number; carbs: number; fat: number }[];
    note?: string;
    date?: string;
  }) => http.post<{ meal: Meal }>('/meals', body).then((r) => r.data.meal),

  update: (
    id: string,
    body: Partial<{
      mealType: string;
      items: { name: string; quantity?: string; calories: number; protein: number; carbs: number; fat: number }[];
      note: string;
      date: string;
    }>
  ) => http.patch<{ meal: Meal }>(`/meals/${id}`, body).then((r) => r.data.meal),

  /** Downloads the period as a spreadsheet. The server names the file. */
  report: (range: Range = 'month') => downloadFile('/meals/report', { range }, 'Health.xlsx'),

  remove: (id: string) => http.delete(`/meals/${id}`).then(() => undefined)
};

export const investmentApi = {
  list: (range: Range = 'year', offset = 0, status?: InvestmentStatus | 'all', plan?: string) =>
    http
      .get<{ items: Investment[]; summary: InvestmentSummary; page: PageInfo }>('/investments', {
        params: {
          range,
          offset,
          ...(status && status !== 'all' ? { status } : {}),
          ...(plan ? { plan } : {})
        }
      })
      .then((r) => r.data),

  create: (body: {
    amount: number;
    type: string;
    instrument?: string;
    quantity?: number | null;
    symbol?: string;
    status?: InvestmentStatus;
    plan?: string | null;
    scheduledFor?: string;
    note?: string;
    date?: string;
  }) => http.post<{ investment: Investment }>('/investments', body).then((r) => r.data.investment),

  update: (
    id: string,
    body: Partial<{
      amount: number;
      type: string;
      instrument: string;
      quantity: number | null;
      symbol: string;
      status: InvestmentStatus;
      plan: string | null;
      scheduledFor: string;
      note: string;
      date: string;
    }>
  ) =>
    http.patch<{ investment: Investment }>(`/investments/${id}`, body).then((r) => r.data.investment),

  /** Live prices and profit/loss for holdings that have a unit count. */
  holdings: (range: Range = 'all') =>
    http
      .get<HoldingsResponse>('/investments/holdings', { params: { range }, timeout: 30_000 })
      .then((r) => r.data),

  /** Live AMFI NAV valuation, estimated units and XIRR for SIPs and mutual funds. */
  sipValuation: (range: Range = 'all') =>
    http
      .get<SipValuationResponse>('/investments/sip-valuation', { params: { range }, timeout: 30_000 })
      .then((r) => r.data),

  remove: (id: string) => http.delete(`/investments/${id}`).then(() => undefined),

  plans: (status: InvestmentPlanStatus | 'all' = 'all') =>
    http
      .get<{ items: InvestmentPlan[]; summary: InvestmentPlanSummary }>('/investments/plans', {
        params: status !== 'all' ? { status } : {}
      })
      .then((r) => r.data),

  createPlan: (body: {
    name: string;
    instrument?: string;
    type?: string;
    amount: number;
    frequency?: InvestmentPlanFrequency;
    deductionDay?: number;
    stepUpPercent?: number;
    horizonMonths?: number | null;
    startedOn?: string;
    firstDeductionOn?: string | null;
    skippedCycles?: string[];
    status?: InvestmentPlanStatus;
    symbol?: string;
    note?: string;
  }) => http.post<{ plan: InvestmentPlan }>('/investments/plans', body).then((r) => r.data.plan),

  updatePlan: (
    id: string,
    body: Partial<{
      name: string;
      instrument: string;
      type: string;
      amount: number;
      frequency: InvestmentPlanFrequency;
      deductionDay: number;
      stepUpPercent: number;
      horizonMonths: number | null;
      startedOn: string;
      firstDeductionOn: string | null;
      skippedCycles: string[];
      skipCycle: string;
      status: InvestmentPlanStatus;
      endedOn: string | null;
      symbol: string;
      note: string;
    }>
  ) =>
    http
      .patch<{ plan: InvestmentPlan }>(`/investments/plans/${id}`, body)
      .then((r) => r.data.plan),

  removePlan: (id: string) => http.delete(`/investments/plans/${id}`).then(() => undefined),

  recordInstalment: (
    planId: string,
    body: {
      status?: InvestmentStatus;
      amount?: number;
      scheduledFor?: string;
      date?: string;
      note?: string;
    }
  ) =>
    http
      .post<{ investment: Investment; updated: boolean }>(
        `/investments/plans/${planId}/instalments`,
        body
      )
      .then((r) => r.data)
};

/**
 * Recurring services. There is no `range`: a subscription either runs today or
 * it does not, so the server always answers with the full picture.
 */
export const subscriptionApi = {
  list: (status: 'all' | 'active' | 'cancelled' = 'all', offset = 0) =>
    http
      .get<{ items: Subscription[]; summary: SubscriptionSummary; page: PageInfo }>(
        '/subscriptions',
        { params: { status, offset } }
      )
      .then((r) => r.data),

  create: (body: {
    name: string;
    amount: number;
    cycle: string;
    category?: string;
    note?: string;
    startedOn?: string;
  }) => http.post<{ subscription: Subscription }>('/subscriptions', body).then((r) => r.data.subscription),

  update: (
    id: string,
    body: Partial<{
      name: string;
      amount: number;
      cycle: string;
      category: string;
      note: string;
      startedOn: string;
      endedOn: string | null;
    }>
  ) =>
    http
      .patch<{ subscription: Subscription }>(`/subscriptions/${id}`, body)
      .then((r) => r.data.subscription),

  remove: (id: string) => http.delete(`/subscriptions/${id}`).then(() => undefined)
};

/** Agents the user built themselves. `max` is the server's configured limit. */
export interface AgentFieldPayload {
  key?: string;
  label: string;
  type: string;
  unit?: string;
  options?: string[];
  optionRenames?: Record<string, string>;
}

export const agentApi = {
  list: () =>
    http.get<{ agents: CustomAgent[]; max: number }>('/agents').then((r) => r.data),

  create: (body: {
    name: string;
    description?: string;
    prompt?: string;
    fields: AgentFieldPayload[];
    icon?: string;
  }) => http.post<{ agent: CustomAgent }>('/agents', body).then((r) => r.data.agent),

  update: (
    id: string,
    body: Partial<{
      name: string;
      description: string;
      prompt: string;
      fields: AgentFieldPayload[];
      icon: string;
      active: boolean;
    }>
  ) => http.patch<{ agent: CustomAgent; migratedEntries?: number }>(`/agents/${id}`, body).then((r) => r.data.agent),

  remove: (id: string) => http.delete(`/agents/${id}`).then(() => undefined),

  entries: (
    slug: string,
    range: Range = 'month',
    offset = 0,
    options?: { filters?: Record<string, string>; search?: string }
  ) => {
    const activeFilters = Object.fromEntries(
      Object.entries(options?.filters ?? {}).filter(([, v]) => Boolean(v))
    );
    return http
      .get<{
        agent: CustomAgent;
        items: CustomEntry[];
        summary: CustomAgentSummary;
        page: PageInfo;
      }>(`/agents/${slug}/entries`, {
        params: {
          range,
          offset,
          ...(Object.keys(activeFilters).length ? { filters: JSON.stringify(activeFilters) } : {}),
          ...(options?.search?.trim() ? { search: options.search.trim() } : {})
        }
      })
      .then((r) => r.data);
  },

  /** Downloads the period as a spreadsheet. The server names the file. */
  report: (slug: string, range: Range = 'month', name?: string) =>
    downloadFile(`/agents/${slug}/report`, { range }, `${name || slug}.xlsx`),

  createEntry: (
    slug: string,
    body: { title: string; values: Record<string, number | string>; note?: string; date?: string }
  ) => http.post<{ entry: CustomEntry }>(`/agents/${slug}/entries`, body).then((r) => r.data.entry),

  updateEntry: (
    id: string,
    body: Partial<{
      title: string;
      values: Record<string, number | string | null>;
      note: string;
      date: string;
      mergeValues: boolean;
    }>
  ) => http.patch<{ entry: CustomEntry }>(`/agents/entries/${id}`, body).then((r) => r.data.entry),

  removeEntry: (id: string) => http.delete(`/agents/entries/${id}`).then(() => undefined)
};

export const metaApi = {
  options: () =>
    http
      .get<{ expenseCategories: string[]; mealTypes: string[]; investmentTypes: string[] }>('/meta')
      .then((r) => r.data),

  /** What is working, and what to tell people when it is not. Needs no token. */
  status: () => http.get<AppStatus>('/status', { timeout: 8000 }).then((r) => r.data)
};

/** Reading a bill or statement. `extract` saves nothing; `confirm` does. */
export const importApi = {
  extract: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return http
      .post<ExtractedDocument>('/import/extract', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        // Reading a long statement takes a while.
        timeout: 120_000
      })
      .then((r) => r.data);
  },

  confirm: (body: {
    expenses: DraftExpense[];
    meals: DraftMeal[];
    investments: DraftInvestment[];
  }) =>
    http
      .post<{ created: { expenses: number; meals: number; investments: number } }>(
        '/import/confirm',
        body
      )
      .then((r) => r.data.created)
};
