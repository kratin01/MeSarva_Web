import type { ArticleSlug } from './readingList';

interface Article {
  title: string;
  description: string;
  heading: string;
  example: string;
  caption: string;
  sections: [string, string][];
  next: ArticleSlug[];
}

export const articles: Record<ArticleSlug, Article> = {
  about: {
    title: 'About MeSarva | A personal AI tracker by Kratin Aggarwal',
    description: 'Meet MeSarva. Learn why Kratin Aggarwal built a single chat for everyday expenses, meals, investments and custom trackers, and explore the source code.',
    heading: 'About MeSarva',
    example: 'Lunch mein 2 roti aur paneer khaya, ₹180 lage.',
    caption: 'One lunch, two records. The food goes into Health and ₹180 goes into Expenses.',
    sections: [
      ['Why log the same lunch twice?', 'Kratin Aggarwal built MeSarva around a simple idea. When you tell someone about lunch, what you ate and what you spent belong in the same sentence. MeSarva lets you say it once and still see separate records when you need them.'],
      ['Built for everyday tracking', 'MeSarva brings expenses, meals, investments, subscriptions and custom AI trackers together at mesarva.com. Use it directly in the browser or connect ChatGPT, Claude and Gemini CLI over MCP.'],
      ['What you control', 'You choose what to record. You can edit a meal estimate, leave a transaction out of a statement import or create a tracker just for something you care about, like pages read. The data guide below explains who can access your records.']
    ],
    next: ['how-it-works', 'hinglish-ai-tracker']
  },
  'how-it-works': {
    title: 'How MeSarva works | Your first log and follow-up question',
    description: 'Try a sample entry without signing in, then follow one lunch from the MeSarva chat to your expense and meal records. Learn how to check the results.',
    heading: 'Your first five minutes with MeSarva',
    example: 'Had a grilled chicken bowl for lunch, spent $14.',
    caption: 'The Lunch sample on the homepage uses this exact message. Try it before you create an account.',
    sections: [
      ['Try the sample first', 'On the homepage, choose Lunch. Look for the $14 food expense and the meal estimate, then open the question below the entries. Switch to Reading to see how a custom tracker works. These examples use sample data.'],
      ['Make your first real entry', 'Once you sign in, check your currency in Settings. Open Assistant and type or speak a meal with its price. Include a portion when you can. “A bowl of rice” leaves more room for interpretation than “one cup of cooked rice”.'],
      ['Follow the record', 'Open Expenses to check the amount and category, then Health to check the portion. Correct anything that looks off. Back in chat, ask “How much did I spend on food today?” The answer depends on the entries you have saved.']
    ],
    next: ['voice-expense-tracker', 'ai-life-tracker']
  },
  'ai-life-tracker': {
    title: 'AI life tracker | A daily routine with MeSarva',
    description: 'Try a three-part routine for keeping a daily log with MeSarva. Connect a commute, a meal and a reading session without filling in separate forms.',
    heading: 'A daily log you can keep in one conversation',
    example: 'Paid ₹60 for the metro, had a ₹120 dosa and read 14 pages on the way home.',
    caption: 'With a Reading agent set up, this gives you ₹180 in spending, a meal record and 14 pages read.',
    sections: [
      ['Start with one repeatable question', 'Pick something you want to know on Friday. For example, how much did office lunches cost this week? Logging lunch and the price together gives you a food record and a spending category without a second entry.'],
      ['Add one personal measure', 'For reading, create a Reading agent in Settings with Book and Pages. Ask it to record pages read in each session. “Read 14 pages” measures a session. “Reached page 120” describes a position and would distort your total.'],
      ['Review a week at a time', 'Compare the food category in Expenses with your meals in Health. A home lunch can have a meal entry without a purchase, while groceries can cover several meals. Look at Reading separately to see how many pages you logged.']
    ],
    next: ['habit-tracker', 'subscription-tracker']
  },
  'hinglish-ai-tracker': {
    title: 'Hinglish expense and Indian food tracker | MeSarva',
    description: 'Log Indian meals and rupee expenses in Hinglish. Try examples with roti, dal, paneer, chai and auto fares, and learn how to describe portions clearly.',
    heading: 'Log Indian meals and expenses in Hinglish',
    example: 'Lunch mein 2 roti aur ek katori dal khayi, ₹120 lage. Auto ka ₹80 diya.',
    caption: 'Check for a lunch entry, ₹120 under food and ₹80 under transport. The two expenses should total ₹200.',
    sections: [
      ['Give each price a noun', '“Chai ₹20, auto ₹80” is easier to check than “aaj ₹100 kharch kiye”. Set your currency to INR and name each purchase. For a shared bill, say what you personally paid.'],
      ['Describe the portion you actually ate', 'For Indian food tracking, try “2 medium roti bina ghee, half katori paneer aur ek cup dahi”. Katori sizes and recipes vary. The nutrition figures are estimates, so check the portion in Health and adjust it if needed.'],
      ['Ask a follow-up in the same chat', 'Try “Aaj auto pe kitna kharcha hua?” and then “Lunch mein kya khaya tha?” You can switch between Hindi and English. If a voice transcript drops an amount, correct the entry before you rely on the total.']
    ],
    next: ['voice-expense-tracker', 'how-it-works']
  },
  'voice-expense-tracker': {
    title: 'Voice expense tracker | Private on-device voice | MeSarva',
    description: 'Log expenses by voice in MeSarva with private on-device speech recognition or cloud voice. Dictate multiple purchases in English, Hindi or Hinglish.',
    heading: 'Say what you spent while you still remember',
    example: 'Paid ₹85 for the bus and ₹45 for coffee this morning.',
    caption: 'Two purchases should add up to ₹130. Check the bus fare and coffee separately in Expenses.',
    sections: [
      ['Record in Assistant', 'Open Assistant, tap the microphone and allow microphone access if you want to dictate. Say the amount next to the purchase. If you are on a noisy train, the same sentence works as a typed message.'],
      ['Use private on-device voice or cloud voice', 'Switch the voice pill beside the microphone to Local to transcribe speech directly inside your browser without sending audio to an external server. After a one-time language download cached on your device, on-device voice works for English, Hindi with mixed English words and 12 other languages. You can switch back to Cloud voice anytime in Assistant or Settings.'],
      ['Make a split bill unambiguous', 'If four friends split a ₹1,200 dinner equally, try “My share of dinner was ₹300”. Giving only your share avoids recording the whole table’s spend in your personal total.'],
      ['Check similar sounding numbers', 'Open Expenses after recording. Look for easy mix-ups such as fifteen and fifty. Edit the existing row if an amount is wrong. Repeating the entire voice message could record the purchase twice.']
    ],
    next: ['hinglish-ai-tracker', 'receipt-scanner']
  },
  'receipt-scanner': {
    title: 'Receipt scanner and bank statement import | MeSarva',
    description: 'Turn a receipt photo, PDF or CSV statement into expenses. Review each row in MeSarva and avoid counting purchases you have already logged.',
    heading: 'From a receipt photo to a checked expense',
    example: 'A ₹760 grocery bill, a ₹90 taxi ride and a ₹150 lunch.',
    caption: 'If you already logged the lunch, select just groceries and transport. The new entries should add ₹850.',
    sections: [
      ['Choose a readable file', 'Open Expenses and select Import. Use a clear photo of a receipt with the merchant, date and final total in frame. For a statement, choose a CSV or a PDF with selectable text. If a scan has no text layer, try a clear image instead.'],
      ['Read the total before saving', 'Compare the suggested amount with the final amount paid after taxes and discounts. Check each date and category. On a statement, leave out transfers or payments that do not represent new spending.'],
      ['Avoid duplicates across sources', 'A receipt photo and the card statement may show the same transaction. Compare the merchant, amount and date with your existing records. Untick any repeat rows, save the selection and check the new entries in Expenses.']
    ],
    next: ['voice-expense-tracker', 'subscription-tracker']
  },
  'subscription-tracker': {
    title: 'Subscription tracker | Monthly costs and renewals in MeSarva',
    description: 'Compare monthly and annual subscriptions in MeSarva, see upcoming renewals and keep cancelled plans separate from recurring costs.',
    heading: 'What do your subscriptions cost each month?',
    example: 'My gym is ₹900 a month and my music plan renews at ₹1,200 a year.',
    caption: 'The music plan averages ₹100 a month. Together the plans average ₹1,000 a month, even though the charges arrive on different dates.',
    sections: [
      ['Record the actual billing cycle', 'Add the plan name, the amount charged and how often it renews. For a yearly plan, record the full yearly fee. Entering its monthly equivalent as a second plan would inflate your totals.'],
      ['Compare the monthly average with the next payment', 'Open Subscriptions and compare Every month with Left this month. The first helps compare different cycles. The second helps you see what still falls due this month. Check Renewing soon for individual dates.'],
      ['Keep a cancelled plan in your history', 'When you end a service with the provider, mark the plan cancelled in MeSarva. You can filter the list to see active or cancelled entries. Changing the tracker does not stop an external payment.']
    ],
    next: ['receipt-scanner', 'investment-tracker']
  },
  'investment-tracker': {
    title: 'Investment tracker | Log SIPs, shares and gold in MeSarva',
    description: 'Keep a record of investment contributions in MeSarva. See how to log an SIP payment, distinguish units from amounts and check transaction history.',
    heading: 'Keep a record of what you invested',
    example: 'Invested ₹2,000 in my index fund SIP today.',
    caption: 'Here ₹2,000 is the amount contributed. It does not describe the number of fund units or the current value of the holding.',
    sections: [
      ['Name the contribution', 'For a systematic investment plan (SIP), include the fund name, amount and date of the instalment. Open Investments to check the saved record against your statement. Recording a contribution does not place an order.'],
      ['Separate quantity from price', 'For a share purchase, give both figures. “Bought 4 shares at ₹250 each” describes ₹1,000 before fees. For gold, include the weight and unit. Check that a rupee value has not been read as a quantity.'],
      ['Reconcile one month', 'Compare each recorded contribution with the matching entry on your statement. If you also import your bank activity, review those rows so that an investment transfer does not inflate your ordinary spending total.']
    ],
    next: ['subscription-tracker', 'receipt-scanner']
  },
  'habit-tracker': {
    title: 'Custom habit tracker | Build a reading log with MeSarva',
    description: 'Build a reading habit tracker in MeSarva with a book title, pages and minutes. Copy a sample instruction and check the results across two sessions.',
    heading: 'Build a reading tracker that counts pages correctly',
    example: 'Read 18 pages of The Hobbit in 25 minutes after dinner.',
    caption: 'A single entry has three fields. Book is The Hobbit, Pages is 18 and Minutes is 25.',
    sections: [
      ['Choose fields in Settings', 'Create a custom agent called Reading. Add Book as text, Pages as a number with the unit pages, and Minutes as a number with the unit min. Choose an icon that will be easy to spot in the sidebar.'],
      ['Give the agent a rule', 'Try this instruction in the agent settings. “Track each reading session. Record the title, pages read during this session and minutes spent. If I mention a chapter or current page, ask how many pages I actually read.”'],
      ['Check two sessions', 'Log the example above and then “Read 12 more pages of The Hobbit in 15 minutes”. Open Reading. You should see two sessions totalling 30 pages and 40 minutes. Check each entry if the chart shows a different total.']
    ],
    next: ['ai-life-tracker', 'how-it-works']
  }
};
