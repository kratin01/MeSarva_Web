// Render the signed-out view only. Never initialise the auth context or contact the API.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// mesarva.com is canonical. SITE_ORIGIN=https://saarthios.space only rebuilds the old host for rollback.
// Never derive URLs from request headers.
const origin = process.env.SITE_ORIGIN ?? 'https://mesarva.com';
assert(['https://saarthios.space', 'https://mesarva.com'].includes(origin), 'Unknown SITE_ORIGIN');
const home = origin + '/';
const title = 'MeSarva | AI Tracker for Expenses, Meals & Custom Agents';
const description = 'Track expenses, Indian meals, investments and subscriptions in one English or Hinglish chat, or build your own custom AI tracker agents. Encrypted at rest.';
const shareImage = home + 'brand/mesarva-share.png';
const shareAlt = 'One Hinglish lunch message logs a ₹150 expense and a meal in MeSarva.';

const shell = await readFile('dist/index.html', 'utf8');
const heading = '<title>MeSarva</title>';
const root = '<div id="root"></div>';
assert(shell.includes(heading) && shell.includes(root), 'Unexpected Vite shell');

const vite = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] }
});
let content;
let faqs;
try {
  const { LandingPageView, LANDING_FAQS } = await vite.ssrLoadModule('/src/pages/LandingPage.tsx');
  content = renderToStaticMarkup(createElement(LandingPageView, { theme: 'light', toggle() {} }));
  faqs = LANDING_FAQS;
} finally {
  await vite.close();
}

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: 'MeSarva', alternateName: 'SaarthiOS', url: home },
    {
      '@type': 'WebApplication',
      name: 'MeSarva',
      alternateName: 'SaarthiOS',
      url: home,
      image: home + 'icon-512.png?v=ms2',
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Web browser',
      inLanguage: ['en', 'hi-Latn'],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      featureList: [
        'Build your own custom AI tracker agents with custom stats, units and plain-English rules',
        'Log expenses and Indian meals in English or Hinglish by chat or voice',
        'Calorie, protein, carb and fat estimates with personal daily targets',
        'Track SIPs, Indian shares, mutual funds, gold and subscriptions',
        'Import bank statement PDFs, CSVs and bill photos with review',
        'AES-256-GCM encryption at rest with optional personal AI provider keys'
      ],
      description
    },
    {
      '@type': 'VideoObject',
      name: 'MeSarva product walkthrough: expenses, meals, investments, subscriptions and custom agents',
      description: '68-second guided walkthrough of MeSarva showing account setup, natural chat logging for expenses, meals, SIPs and subscriptions, creating and using a custom Workouts agent, and every updated dashboard.',
      thumbnailUrl: home + 'demo/mesarva-demo.jpg',
      contentUrl: home + 'demo/mesarva-demo.mp4',
      embedUrl: home + '#demo',
      duration: 'PT68S',
      uploadDate: '2026-12-24T00:00:00Z'
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a }
      }))
    }
  ]
};

const metadata = `<title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${home}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:site_name" content="MeSarva" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${home}" />
    <meta property="og:image" content="${shareImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${shareAlt}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${shareImage}" />
    <meta name="twitter:image:alt" content="${shareAlt}" />
    <script type="application/ld+json">${JSON.stringify(schema)}</script>`;

// React replaces the static preview on startup. Other routes get their own empty shell.
const landing = shell.replace(heading, () => metadata).replace(root, () =>
  `<div id="root"><div data-public-preview>${content}</div></div>`
);
const app = shell.replace(heading, `${heading}\n    <meta name="robots" content="noindex" />`);
const privacy = (await readFile('dist/privacy.html', 'utf8')).replaceAll('https://mesarva.com/', home);
const today = new Date().toISOString().slice(0, 10);
assert(landing.includes('<h1') && landing.includes('id="agents"') && landing.includes('id="privacy"') && landing.includes('id="faq"'));
assert(!landing.includes('noindex') && landing.includes('aria-label="Sample entry"'));
assert(app.includes('noindex') && app.includes(root) && !app.includes('rel="canonical"'));
assert((await readFile('dist/brand/mesarva-share.png')).length > 0);
assert((await readFile('dist/404.html', 'utf8')).includes('noindex'));
await Promise.all([
  writeFile('dist/index.html', landing),
  writeFile('dist/app.html', app),
  writeFile('dist/privacy.html', privacy),
  writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${home}sitemap.xml\n`),
  writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${home}</loc>
    <lastmod>${today}</lastmod>
  </url>
  <url>
    <loc>${home}privacy.html</loc>
    <lastmod>${today}</lastmod>
  </url>
</urlset>
`)
]);
console.log('Rendered the public homepage, app shell, robots.txt and sitemap.xml.');
