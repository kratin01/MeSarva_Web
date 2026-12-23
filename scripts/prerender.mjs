// Render the signed-out view only. Never initialise the auth context or contact the API.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const home = 'https://saarthios.space/';
const title = 'SaarthiOS | Track expenses, meals and habits in Hinglish or English';
const description = 'Log meals and expenses in one message. Build your own trackers and ask about your day in English or Hinglish. Personal records are encrypted at rest.';
const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: 'SaarthiOS', url: home },
    {
      '@type': 'WebApplication',
      name: 'SaarthiOS',
      url: home,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Web browser',
      description
    }
  ]
};

const shell = await readFile('dist/index.html', 'utf8');
const heading = '<title>SaarthiOS</title>';
const root = '<div id="root"></div>';
assert(shell.includes(heading) && shell.includes(root), 'Unexpected Vite shell');

const vite = await createServer({
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] }
});
let content;
try {
  const { LandingPageView } = await vite.ssrLoadModule('/src/pages/LandingPage.tsx');
  content = renderToStaticMarkup(createElement(LandingPageView, { theme: 'light', toggle() {} }));
} finally {
  await vite.close();
}

const metadata = `<title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${home}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="SaarthiOS" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${home}" />
    <meta property="og:image" content="${home}saarthios-preview.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="One Hinglish lunch message logs a ₹150 expense and a meal in SaarthiOS." />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(schema)}</script>`;

// React replaces the static preview on startup. Other routes get their own empty shell.
const landing = shell.replace(heading, () => metadata).replace(root, () =>
  `<div id="root"><div data-public-preview>${content}</div></div>`
);
const app = shell.replace(heading, `${heading}\n    <meta name="robots" content="noindex" />`);
assert(landing.includes('<h1') && landing.includes('id="privacy"'));
assert(!landing.includes('noindex') && landing.includes('aria-label="Sample entry"'));
assert(app.includes('noindex') && app.includes(root) && !app.includes('rel="canonical"'));
assert((await readFile('dist/saarthios-preview.png')).length > 0);
await Promise.all([
  writeFile('dist/index.html', landing),
  writeFile('dist/app.html', app),
  writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${home}sitemap.xml\n`),
  writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${home}</loc></url>
</urlset>
`)
]);
console.log('Rendered the public homepage, app shell, robots.txt and sitemap.xml.');
