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
const title = 'MeSarva | AI Life Tracker for Expenses, Meals and Habits';
const description = 'Track expenses, meals and habits in MeSarva by voice or chat. Connect ChatGPT, Claude or Gemini CLI via MCP to log entries and review the same records.';
const shareImage = home + 'brand/mesarva-share.png';
const shareAlt =
  'MeSarva logs expenses, meals and custom AI tracker agents like Workouts from one chat message in any language.';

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
let renderedGuides = [];
let renderedArticles = [];
try {
  const { LandingPageView, LANDING_FAQS } = await vite.ssrLoadModule('/src/pages/LandingPage.tsx');
  const { FeatureGuideView } = await vite.ssrLoadModule('/src/pages/FeatureGuidePage.tsx');
  const { FEATURE_GUIDES } = await vite.ssrLoadModule('/src/pages/featureGuides.ts');
  const { ArticleView } = await vite.ssrLoadModule('/src/pages/ArticlePage.tsx');
  const { articles } = await vite.ssrLoadModule('/src/pages/articles.ts');
  const { articleSlugs, readingList } = await vite.ssrLoadModule('/src/pages/readingList.ts');
  renderedArticles = articleSlugs.map(slug => ({
    slug, ...articles[slug], shortTitle: readingList[slug],
    html: renderToStaticMarkup(createElement(ArticleView, { slug, theme: 'light', toggle() {} }))
  }));
  const { ConnectGuide } = await vite.ssrLoadModule('/src/pages/ConnectPage.tsx');
  renderedArticles.push({
    slug: 'connect', shortTitle: 'Connect your AI',
    title: 'Connect ChatGPT, Claude and Gemini CLI | MeSarva MCP',
    description: 'Set up MeSarva MCP with ChatGPT, Claude or Gemini CLI. Choose what each assistant can read and log, create custom trackers and manage connections.',
    html: renderToStaticMarkup(createElement(ConnectGuide, { theme: 'light', toggle() {} }))
  });
  content = renderToStaticMarkup(createElement(LandingPageView, { theme: 'light', toggle() {} }));
  faqs = LANDING_FAQS;
  renderedGuides = FEATURE_GUIDES.map((guide) => ({
    guide,
    html: renderToStaticMarkup(
      createElement(FeatureGuideView, { guide, theme: 'light', toggle() {} })
    )
  }));
} finally {
  await vite.close();
}

const organizationId = home + '#organization';
const organizationNode = {
  '@type': 'Organization',
  '@id': organizationId,
  name: 'MeSarva',
  url: home,
  founder: { '@type': 'Person', name: 'Kratin Aggarwal', url: 'https://github.com/kratin01' },
  logo: {
    '@type': 'ImageObject',
    url: home + 'icon-512.png?v=ms3',
    width: 512,
    height: 512
  },
  sameAs: [
    'https://github.com/kratin01/MeSarva',
    'https://github.com/kratin01/MeSarva_Web'
  ]
};

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    organizationNode,
    {
      '@type': 'WebSite',
      name: 'MeSarva',
      alternateName: 'mesarva.com',
      url: home,
      publisher: { '@id': organizationId }
    },
    {
      '@type': 'WebApplication',
      name: 'MeSarva',
      url: home,
      image: home + 'icon-512.png?v=ms3',
      publisher: { '@id': organizationId },
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Web browser, Android',
      inLanguage: ['en', 'es', 'fr', 'de', 'pt', 'hi', 'ar', 'ja'],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      featureList: [
        'Build your own custom AI tracker agents with custom stats, units and plain-language rules',
        'Log expenses and everyday meals in any language by chat, cloud voice or private on-device browser voice',
        'Connect ChatGPT, Claude or Gemini CLI over MCP to log and review the same records',
        'Calorie, protein, carb and fat estimates for any cuisine with personal daily targets',
        'Track recurring investments, shares, funds, gold and subscriptions',
        'Import bank statement PDFs, CSVs and receipt photos with review',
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

const escapeAttr = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

function buildMetadata({ pageTitle, pageDescription, canonicalUrl, pageSchema }) {
  const safeTitle = escapeAttr(pageTitle);
  const safeDescription = escapeAttr(pageDescription);
  const safeAlt = escapeAttr(shareAlt);
  return `<title>${safeTitle}</title>
    <meta name="description" content="${safeDescription}" />
    <link rel="canonical" href="${canonicalUrl}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:site_name" content="MeSarva" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDescription}" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:image" content="${shareImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${safeAlt}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDescription}" />
    <meta name="twitter:image" content="${shareImage}" />
    <meta name="twitter:image:alt" content="${safeAlt}" />
    <script type="application/ld+json">${JSON.stringify(pageSchema)}</script>`;
}

const metadata = buildMetadata({
  pageTitle: title,
  pageDescription: description,
  canonicalUrl: home,
  pageSchema: schema
});

// React replaces the static preview on startup. Private routes get an empty noindex shell.
const landing = shell.replace(heading, () => metadata).replace(root, () =>
  `<div id="root"><div data-public-preview>${content}</div></div>`
);
const app = shell.replace(heading, `${heading}\n    <meta name="robots" content="noindex" />`);
const privacy = (await readFile('dist/privacy.html', 'utf8')).replaceAll('https://mesarva.com/', home);
// Omit optional lastmod until we have per-page content dates. A build is not an edit.
const articleOutputs = renderedArticles.map(({ slug, title, description, shortTitle, html }) => {
  const url = home + slug;
  const pageSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      organizationNode,
      {
        '@type': slug === 'about' ? 'AboutPage' : 'WebPage',
        name: title, description, url,
        about: { '@id': organizationId },
        isPartOf: { '@type': 'WebSite', name: 'MeSarva', url: home }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'MeSarva', item: home },
          { '@type': 'ListItem', position: 2, name: shortTitle, item: url }
        ]
      }
    ]
  };
  const meta = buildMetadata({ pageTitle: title, pageDescription: description, canonicalUrl: url, pageSchema });
  const doc = shell.replace(heading, () => meta).replace(root, () =>
    '<div id="root"><div data-public-preview>' + html + '</div></div>'
  );
  assert(landing.includes('href="/' + slug + '"'), 'Missing landing link for ' + slug);
  assert(doc.includes('<h1') && doc.includes('rel="canonical" href="' + url + '"') && !doc.includes('noindex'), slug);
  return { file: 'dist/' + slug + '.html', url, doc };
});

const guideOutputs = renderedGuides.map(({ guide, html }) => {
  const canonicalUrl = origin + guide.path;
  const guideSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      organizationNode,
      {
        '@type': 'WebPage',
        name: guide.metaTitle,
        description: guide.metaDescription,
        url: canonicalUrl,
        isPartOf: { '@type': 'WebSite', name: 'MeSarva', url: home },
        publisher: { '@id': organizationId }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: home },
          { '@type': 'ListItem', position: 2, name: guide.shortTitle, item: canonicalUrl }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: guide.faqs.map(({ q, a }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a }
        }))
      }
    ]
  };
  const pageMeta = buildMetadata({
    pageTitle: guide.metaTitle,
    pageDescription: guide.metaDescription,
    canonicalUrl,
    pageSchema: guideSchema
  });
  const doc = shell.replace(heading, () => pageMeta).replace(root, () =>
    `<div id="root"><div data-public-preview>${html}</div></div>`
  );
  assert(
    doc.includes('<h1') &&
      doc.includes(`rel="canonical" href="${canonicalUrl}"`) &&
      doc.includes('"@type":"BreadcrumbList"') &&
      doc.includes('"@type":"FAQPage"') &&
      !doc.includes('noindex'),
    `Prerender check failed for ${guide.path}`
  );
  return { file: `dist/${guide.slug}.html`, url: canonicalUrl, doc };
});

assert(landing.includes('<h1') && landing.includes('id="agents"') && landing.includes('id="privacy"') && landing.includes('id="faq"'));
assert(landing.includes('"@type":"Organization"') && landing.includes('https://github.com/kratin01/MeSarva'));
assert(!landing.includes('noindex') && landing.includes('aria-label="Sample entry"'));
assert(app.includes('noindex') && app.includes(root) && !app.includes('rel="canonical"'));
assert((await readFile('dist/brand/mesarva-share.png')).length > 0);
assert((await readFile('dist/404.html', 'utf8')).includes('noindex'));

const sitemapUrls = [home, ...guideOutputs.map((g) => g.url), ...articleOutputs.map((a) => a.url), `${home}privacy.html`];
assert.equal(new Set(sitemapUrls).size, sitemapUrls.length, 'Duplicate sitemap URL');
for (const url of sitemapUrls) {
  assert(!/^\/(login|register|app\.html|chat|expenses|health|settings|admin|investments|subscriptions|review|a|api)(\/|$)/.test(new URL(url).pathname), url);
}
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (loc) => `  <url>
    <loc>${loc}</loc>
  </url>`
  )
  .join('\n')}
</urlset>
`;

await Promise.all([
  writeFile('dist/index.html', landing),
  writeFile('dist/app.html', app),
  writeFile('dist/privacy.html', privacy),
  ...[...guideOutputs, ...articleOutputs].map(({ file, doc }) => writeFile(file, doc)),
  writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${home}sitemap.xml\n`),
  writeFile('dist/sitemap.xml', sitemapXml)
]);
console.log(
  `Rendered homepage, ${guideOutputs.length} feature guides, ${articleOutputs.length} articles, app shell, robots.txt and sitemap.xml (${sitemapUrls.length} URLs).`
);
