/**
 * Static content for the public SEO feature guide pages.
 * Keep every claim grounded in real MeSarva capabilities and avoid em/en dashes.
 */

export interface GuideExample {
  label: string;
  message: string;
  summary: string;
  entries: { label: string; value: string }[];
  question: string;
  answer: string;
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface FeatureGuide {
  slug: 'custom-ai-trackers' | 'ai-expense-tracker' | 'meal-calorie-tracker';
  path: string;
  shortTitle: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  lead: string;
  ctaLabel: string;
  highlightsTitle: string;
  highlights: { title: string; text: string }[];
  examplesTitle: string;
  examplesIntro: string;
  examples: GuideExample[];
  ideasTitle: string;
  ideas: { name: string; stats: string; sample: string }[];
  faqs: GuideFaq[];
}

export const FEATURE_GUIDES: FeatureGuide[] = [
  {
    slug: 'custom-ai-trackers',
    path: '/custom-ai-trackers',
    shortTitle: 'Custom AI trackers',
    metaTitle: 'Build Custom AI Tracker Agents | MeSarva',
    metaDescription:
      'Create your own AI tracker agent in seconds for workouts, reading, hydration or sleep. Define up to 6 stats, write plain-English rules and log from chat.',
    eyebrow: 'Only in MeSarva · Custom AI tracker agents',
    h1: 'Build your own AI tracker agent in seconds.',
    lead: 'Most tracking apps lock you into fixed tabs. In MeSarva, expenses, meals, investments and subscriptions come built in, and you can design your own tracker agent in Settings for anything else you want to remember.',
    ctaLabel: 'Build your first agent',
    highlightsTitle: 'How a custom tracker agent works',
    highlights: [
      {
        title: '1. Define up to 6 stats with units',
        text: 'Pick a name, choose an icon and add number or text stats such as Distance (km), Duration (mins), Book title or Glasses of water.'
      },
      {
        title: '2. Teach it in plain language',
        text: 'Write one or two sentences telling the assistant how you talk about that habit, in any language. No code, formulas or tagging syntax needed.'
      },
      {
        title: '3. Log from chat, view on its own page',
        text: 'Your new agent joins the sidebar straight away with totals, per-entry averages, a trend chart, AI tips and full edit history.'
      }
    ],
    examplesTitle: 'Try real custom agent examples',
    examplesIntro:
      'Switch between four sample agents to see how plain chat messages turn into structured records on each tracker page.',
    examples: [
      {
        label: 'Workouts',
        message: 'Ran 5 km in 28 mins this morning.',
        summary: 'Workouts agent saved 1 entry to /a/workouts',
        entries: [
          { label: 'Distance', value: '5 km' },
          { label: 'Duration', value: '28 mins' }
        ],
        question: 'How far did I run this week?',
        answer: 'You ran 5 km across 1 logged workout, averaging 28 mins per session.'
      },
      {
        label: 'Books',
        message: 'Read 32 pages of Atomic Habits before bed.',
        summary: 'Books agent saved 1 entry to /a/books',
        entries: [
          { label: 'Title', value: 'Atomic Habits' },
          { label: 'Pages', value: '32 pages' }
        ],
        question: 'How many pages have I read this month?',
        answer: 'You logged 32 pages in Atomic Habits so far this month.'
      },
      {
        label: 'Hydration',
        message: 'Drank 3 glasses of water, about 750 ml.',
        summary: 'Hydration agent saved 1 entry to /a/hydration',
        entries: [
          { label: 'Water', value: '750 ml' },
          { label: 'Glasses', value: '3' }
        ],
        question: 'How much water have I logged today?',
        answer: 'You logged 750 ml (3 glasses) of water today.'
      },
      {
        label: 'Sleep',
        message: 'Slept 7.5 hrs last night, felt well rested.',
        summary: 'Sleep agent saved 1 entry to /a/sleep',
        entries: [
          { label: 'Hours', value: '7.5 hrs' },
          { label: 'Quality', value: 'Well rested' }
        ],
        question: 'How was my sleep last night?',
        answer: 'You logged 7.5 hrs of sleep with quality noted as well rested.'
      }
    ],
    ideasTitle: 'Popular custom trackers you can build',
    ideas: [
      {
        name: 'Workouts',
        stats: 'Distance (km) · Duration (mins)',
        sample: 'Cycled 14 km in 42 mins after work.'
      },
      {
        name: 'Reading log',
        stats: 'Book (text) · Pages (pages)',
        sample: 'Finished 24 pages of The Psychology of Money.'
      },
      {
        name: 'Study sessions',
        stats: 'Topic (text) · Focus (mins)',
        sample: 'Studied system design for 90 mins today.'
      },
      {
        name: 'Sleep & mood',
        stats: 'Sleep (hrs) · Energy (text)',
        sample: 'Slept 8 hrs and woke up fresh.'
      },
      {
        name: 'Water intake',
        stats: 'Water (ml) · Glasses (count)',
        sample: 'Had 2 glasses of water, 500 ml.'
      },
      {
        name: 'Practice & hobbies',
        stats: 'Activity (text) · Time (mins)',
        sample: 'Practised guitar chords for 35 mins.'
      }
    ],
    faqs: [
      {
        q: 'How quickly does a custom tracker agent start working?',
        a: 'Immediately. As soon as you click Create agent in Settings, it appears in your sidebar with its own page and the chat assistant starts routing matching messages to it.'
      },
      {
        q: 'Can one message update a custom agent and an expense at the same time?',
        a: 'Yes. For example, "Spent $6 on coffee and read 24 pages" logs the $6 food expense and saves 24 pages to your reading agent in one turn.'
      },
      {
        q: 'Can I pause or edit a custom agent without losing past entries?',
        a: 'Yes. Pausing an agent stops it from listening in chat while keeping all historical entries intact. You can also edit its name, icon, stats or instructions anytime.'
      },
      {
        q: 'Are custom tracker entries encrypted like my expenses and meals?',
        a: 'Yes. Custom agent entries are encrypted at rest before saving, using the same protection described on our privacy guide.'
      }
    ]
  },
  {
    slug: 'ai-expense-tracker',
    path: '/ai-expense-tracker',
    shortTitle: 'AI expense tracker',
    metaTitle: 'AI Expense & Bill Tracker in Any Language | MeSarva',
    metaDescription:
      'Log daily expenses by typing or speaking in any language, or import bank statement PDFs, CSVs and receipt photos. Categorised automatically and encrypted at rest.',
    eyebrow: 'Any language · Any currency',
    h1: 'Track daily expenses by chat, voice or bill upload.',
    lead: 'Typing amounts into forms after every coffee or commute never sticks. Send one casual message in whatever language you prefer, speak a quick voice note or upload a bank statement PDF, and MeSarva sorts every transaction into categories and charts.',
    ctaLabel: 'Start tracking expenses',
    highlightsTitle: 'Three effortless ways to record spending',
    highlights: [
      {
        title: 'Chat in any language',
        text: 'Write naturally in English, Spanish, French, Hindi or any mix you think in. MeSarva splits multiple purchases from a single message into Food, Transport, Bills, Shopping and more, and replies in your language.'
      },
      {
        title: 'Voice notes on the move',
        text: 'Tap the microphone button in Assistant and speak naturally right after paying by card, cash or mobile wallet.'
      },
      {
        title: 'Import statements and receipt photos',
        text: 'Upload a bank statement PDF, CSV file or photo of a paper receipt. Review every extracted row and choose exactly which transactions to save.'
      }
    ],
    examplesTitle: 'See how natural messages turn into clean categories',
    examplesIntro:
      'Pick a sample message below to preview how MeSarva parses everyday spending and answers follow-up questions.',
    examples: [
      {
        label: 'Commute & lunch',
        message: 'Spent $14 on lunch and $8 on the train.',
        summary: 'Expense agent recorded $22 across 2 categories',
        entries: [
          { label: 'Food · Lunch', value: '$14' },
          { label: 'Transport · Train', value: '$8' }
        ],
        question: 'How much did I spend on food today?',
        answer: 'You spent $14 on food today (Lunch). The $8 train ticket stays under transport.'
      },
      {
        label: 'Spanish chat',
        message: 'Gasté 18 en cena y 4 en un café hoy.',
        summary: 'Expense agent recorded 22 under Food (replies in Spanish)',
        entries: [
          { label: 'Food · Cena', value: '18' },
          { label: 'Food · Café', value: '4' }
        ],
        question: '¿Cuál fue mi mayor gasto hoy?',
        answer: 'Tu mayor gasto de hoy fue la cena (18 en comida).'
      },
      {
        label: 'Bills & groceries',
        message: 'Paid $55 for home internet and $42 for groceries at the market.',
        summary: 'Expense agent recorded $97 across 2 categories',
        entries: [
          { label: 'Bills · Home internet', value: '$55' },
          { label: 'Groceries · Market', value: '$42' }
        ],
        question: 'How much went to bills this month?',
        answer: 'You spent $55 on bills so far this month (Home internet).'
      }
    ],
    ideasTitle: 'What you get on the Expenses & Month review pages',
    ideas: [
      {
        name: 'Daily & monthly charts',
        stats: 'Trend curve · Category donut',
        sample: 'Spot whether food, travel or shopping drove a spike this week.'
      },
      {
        name: 'Monthly budget watch',
        stats: 'Set once in Settings · Live pace',
        sample: 'See how much of your monthly budget remains before month-end.'
      },
      {
        name: 'Top merchants & notes',
        stats: 'Click any category to drill down',
        sample: 'Inspect every grocery, café, transit or pharmacy transaction in seconds.'
      },
      {
        name: 'Excel report export',
        stats: 'One-click Expenses.xlsx',
        sample: 'Download clean spreadsheets for any day, week, month or custom range.'
      },
      {
        name: 'No-spend day streaks',
        stats: 'Automatic in Month review',
        sample: 'Track no-spend days, daily average and invested share every month.'
      },
      {
        name: 'Natural-language search',
        stats: 'Ask over your whole history',
        sample: 'Ask "How much did I spend on Amazon last month?" and get an exact total.'
      }
    ],
    faqs: [
      {
        q: 'Do I have to type a currency symbol or pick a category manually?',
        a: 'No. Writing "Spent 14 on lunch and 8 on transit" is enough. MeSarva uses your chosen currency in Settings, picks categories automatically and lets you edit any entry later.'
      },
      {
        q: 'Which files work for importing expenses?',
        a: 'You can upload bank statement PDFs, CSV exports and photos of bills or receipts. MeSarva extracts candidate transactions and lets you review and untick anything before saving.'
      },
      {
        q: 'Can I add my own custom expense categories?',
        a: 'Yes. In Settings you can add custom categories alongside built-in ones like food, groceries, transport, bills and shopping.'
      },
      {
        q: 'Can I track investments and recurring subscriptions alongside expenses?',
        a: 'Yes. Mention recurring investments, shares, funds, gold or monthly renewals like Spotify or gym plans in the same chat and MeSarva routes them to dedicated Investments and Subscriptions pages.'
      }
    ]
  },
  {
    slug: 'meal-calorie-tracker',
    path: '/meal-calorie-tracker',
    shortTitle: 'Meal & calorie tracker',
    metaTitle: 'AI Meal, Calorie & Protein Tracker by Chat | MeSarva',
    metaDescription:
      'Log everyday home-cooked or restaurant meals from any cuisine in plain words. Get estimated calories, protein, carbs and fat against your personal daily goals.',
    eyebrow: 'Any cuisine · No barcode hunting',
    h1: 'Log everyday meals with calories and protein in one sentence.',
    lead: 'Home-cooked meals and local dishes rarely come with barcodes. Tell MeSarva what you ate in your own words and language, and get practical calorie, protein, carb and fat estimates tracked against your daily targets.',
    ctaLabel: 'Start logging meals',
    highlightsTitle: 'Built for how people actually eat',
    highlights: [
      {
        title: 'Understands real portions across cuisines',
        text: 'Log home cooking, bowls, pasta, rice, eggs, curries, salads, smoothies or café snacks in any language without searching through bloated food databases.'
      },
      {
        title: 'Personal calorie & protein targets',
        text: 'Enter your height, weight and body goal (lean, normal or bulky) on the Health page to compute sensible daily calorie and protein targets you can adjust anytime.'
      },
      {
        title: 'Meal + cost in the same message',
        text: 'Say "Had a grilled chicken bowl for lunch, spent $14" once. MeSarva saves the meal estimate on your Health page and the $14 spend on your Expenses page.'
      }
    ],
    examplesTitle: 'See sample meal logs',
    examplesIntro:
      'All nutrition numbers are clearly marked as practical portion estimates, not medical measurements, and you can edit any item after logging.',
    examples: [
      {
        label: 'Indian lunch',
        message: 'Lunch mein 2 roti aur ek katori dal khayi, ₹120 lage.',
        summary: 'One Indian meal and its cost, logged together',
        entries: [
          { label: 'Lunch', value: '2 roti, 1 katori dal' },
          { label: 'Food expense', value: '₹120' }
        ],
        question: 'How can I describe the portion more clearly?',
        answer: 'Mention the size of the roti, how much dal you had and any ghee you added. Nutrition values are estimates.'
      },
      {
        label: 'Balanced dinner',
        message: 'Had 150g grilled salmon, 1 cup rice and steamed broccoli for dinner.',
        summary: 'Health agent logged Dinner (estimated portion macros)',
        entries: [
          { label: 'Estimated energy', value: '~540 kcal' },
          { label: 'Estimated protein', value: '~38 g' }
        ],
        question: 'How much protein did I get from dinner?',
        answer: 'Dinner was estimated at roughly 38 g of protein (salmon, rice and broccoli).'
      },
      {
        label: 'Quick breakfast',
        message: 'Breakfast: 2 boiled eggs, 2 slices whole-grain toast and a black coffee.',
        summary: 'Health agent logged Breakfast (estimated portion macros)',
        entries: [
          { label: 'Estimated energy', value: '~340 kcal' },
          { label: 'Estimated protein', value: '~20 g' }
        ],
        question: 'How many calories left for my 2,000 kcal goal?',
        answer: 'After ~340 kcal at breakfast, you have roughly 1,660 kcal remaining today.'
      },
      {
        label: 'Lunch + expense together',
        message: 'Had a veggie burrito bowl for lunch and paid $13.',
        summary: 'Health + Expense agents saved both from one message',
        entries: [
          { label: 'Lunch · Veggie burrito bowl', value: '~520 kcal · ~19 g protein' },
          { label: 'Food expense', value: '$13' }
        ],
        question: 'What did I eat and spend for lunch?',
        answer: 'You logged a veggie burrito bowl (~520 kcal, ~19 g protein) and $13 under food.'
      }
    ],
    ideasTitle: 'What you see on the Health dashboard',
    ideas: [
      {
        name: 'Daily calorie & protein averages',
        stats: 'Compare directly against your targets',
        sample: 'Track how many days you hit your protein goal across the week or month.'
      },
      {
        name: 'Macro split chart',
        stats: 'Protein · Carbs · Fat (grams)',
        sample: 'See the balance of your meals across today, this week or any month.'
      },
      {
        name: 'Calories by meal slot',
        stats: 'Breakfast · Lunch · Dinner · Snack',
        sample: 'Spot whether late snacks or heavy dinners are pushing you past your target.'
      },
      {
        name: 'Clarifies vague portions',
        stats: 'Asks when needed, never guesses wildly',
        sample: 'When a dish portion is unclear, the assistant asks one quick question with a sensible default.'
      },
      {
        name: 'Pair with a custom Workouts agent',
        stats: 'Meals + runs in one place',
        sample: 'Build a custom Workouts tracker to log gym sessions and runs right next to nutrition.'
      },
      {
        name: 'Downloadable Health report',
        stats: 'Excel export anytime',
        sample: 'Export your logged meals, calories and macros for any period in one click.'
      }
    ],
    faqs: [
      {
        q: 'Are the calorie and protein numbers exact lab measurements?',
        a: 'No. MeSarva clearly marks nutrition values as estimates based on the dishes and portions you describe. You can adjust any food item or macro value directly on the Health page.'
      },
      {
        q: 'Can I log meals in my own language or by voice?',
        a: 'Yes. Describe your meal naturally in any language, typed or spoken, and MeSarva logs it and replies in the same language.'
      },
      {
        q: 'How are my daily calorie and protein targets set?',
        a: 'You can enter your own calorie and protein goals directly, or fill in your height, weight and body goal (lean, normal or bulky) on the Health page to compute suggested daily targets.'
      },
      {
        q: 'Does MeSarva work for vegetarian, vegan and high-protein diets?',
        a: 'Yes. Log home meals, snacks, protein shakes, plant-based bowls, seafood, poultry or regional dishes from any cuisine in plain words.'
      }
    ]
  }
];

export const FEATURE_GUIDES_BY_SLUG: Record<string, FeatureGuide> = Object.fromEntries(
  FEATURE_GUIDES.map((guide) => [guide.slug, guide])
);

export const PUBLIC_GUIDE_PATHS = FEATURE_GUIDES.map((guide) => guide.path);
