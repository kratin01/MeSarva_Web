// Keep the article bodies out of the landing page bundle.
export const readingList = {
  about: 'About MeSarva',
  'how-it-works': 'How MeSarva works',
  'ai-life-tracker': 'Daily tracking routine',
  'hinglish-ai-tracker': 'Tracking in Hinglish',
  'voice-expense-tracker': 'Voice expenses',
  'receipt-scanner': 'Receipt scanner',
  'subscription-tracker': 'Subscriptions',
  'investment-tracker': 'Investments',
  'habit-tracker': 'Habit tracking'
} as const;

export type ArticleSlug = keyof typeof readingList;
export const articleSlugs = Object.keys(readingList) as ArticleSlug[];
