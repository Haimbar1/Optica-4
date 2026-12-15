import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import {defineConfig, Plugin} from 'vite';
import {BRANCHES, Branch, SITE_URL, BRAND_NAME, ALL_BRANCH_NAMES, MULTI_BRANCH, branchJsonLd, hoursRows, branchPhone, displayPhone, branchWhatsapp} from './src/data/branches';
import {applyCards, fetchBranchCards, fillInfoHtml, llmsBranchesText, PortalCards} from './src/data/branchLive';
import {faqFor} from './src/data/faq';
import {INFO_PAGES} from './src/data/infoPages';

const HOME_TITLE = `${BRAND_NAME} | בדיקת ראייה ומשקפיים ב-150 ₪`;
const HOME_DESCRIPTION = `מיזם אופטיקה חברתית: בדיקת ראייה חינם, משקפי ראייה מלאים ב-150 ₪ ועדשות מולטיפוקל מ-800 ₪. ${MULTI_BRANCH ? 'סניפים' : 'סניף'} ב${ALL_BRANCH_NAMES}. קביעת תור ביומן.`;

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');


// The page's text as plain HTML inside #root, so crawlers that don't run JavaScript (Google's first
// pass, GPTBot, ClaudeBot, PerplexityBot, Facebook) see the business, branches, hours and FAQ.
// React replaces it the moment the app loads. Everything comes from src/data — never typed here.
const staticBody = (branch: Branch | null): string => {
  const list = branch ? [branch] : BRANCHES;
  const faq = faqFor(branch);
  const branchHtml = (b: Branch) =>
    `<section><h2>${esc(BRAND_NAME)} – סניף ${esc(b.name)}</h2>` +
    `<p>${esc(b.address || b.areaNote)}${b.address && b.areaNote ? ` · ${esc(b.areaNote)}` : ''}</p>` +
    (b.comingSoon ? '<p>נפתח בקרוב</p>' : '') +
    (b.distanceNote ? `<p>${esc(b.distanceNote)}</p>` : '') +
    (hoursRows(b).length ? `<ul>${hoursRows(b).map((r) => `<li>${esc(r.days)}: ${esc(r.hours)}</li>`).join('')}</ul>` : '') +
    (b.phone ? `<p>טלפון: <a href="tel:${esc(b.phone.replace(/[^\d+]/g, ''))}">${esc(branchPhone(b))}</a></p>` : '') +
    `<p>וואטסאפ: <a href="https://wa.me/${branchWhatsapp(b)}">${esc(displayPhone(branchWhatsapp(b)))}</a></p>` +
    (b.nearby.length ? `<p>מגיעים מ${esc(b.nearby.join(', '))}</p>` : '') +
    `</section>`;
  const title = branch ? branch.seoTitle : HOME_TITLE;
  const intro = branch ? branch.seoDescription : HOME_DESCRIPTION;
  return `<main><h1>${esc(title)}</h1><p>${esc(intro)}</p>` +
    list.map(branchHtml).join('') +
    `<section><h2>שאלות ותשובות נפוצות</h2>${faq.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join('')}</section>` +
    `<nav><a href="/about">מי אנחנו וצור קשר</a> · <a href="/privacy">מדיניות פרטיות</a> · <a href="/terms">תנאי שימוש</a></nav></main>`;
};

const faqJsonLd = (branch: Branch | null) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqFor(branch).map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
});

// The head of a page: title, description, canonical, Open Graph and Google's structured data
function withHead(html: string, title: string, description: string, url: string, jsonLd: unknown, noscript: string, branch: Branch | null): string {
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/<p>האופטיקה החברתית · [^<]*<\/p>/, `<p>${esc(noscript)}</p>`)
    .replace('<div id="root"></div>', () => `<div id="root">${staticBody(branch)}</div>`)
    .replace('</head>', () => `    <script type="application/ld+json" id="branch-jsonld">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>\n    <script type="application/ld+json" id="faq-jsonld">${JSON.stringify(faqJsonLd(branch)).replace(/</g, '\\u003c')}</script>\n  </head>`);
}

const branchNoscript = (b: Branch) =>
  `${BRAND_NAME} – סניף ${b.name} · ${b.address || b.areaNote} · בדיקת ראייה ומשקפיים ב-150 ₪ · מגיעים מ${b.nearby.join(', ')}`;

// Every branch gets its own page file (dist/pardes-hanna.html …, served at /pardes-hanna by
// Vercel's cleanUrls) with its own head — Facebook / WhatsApp previews and Google read it without
// running the page. The app itself then shows that branch (App.tsx reads the path).
function branchPages(): Plugin {
  let outDir = 'dist';
  return {
    name: 'branch-pages',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html) {
      return withHead(html, HOME_TITLE, HOME_DESCRIPTION, `${SITE_URL}/`, BRANCHES.map(branchJsonLd),
        `${BRAND_NAME} · ${MULTI_BRANCH ? 'סניפים' : 'סניף'} ב${ALL_BRANCH_NAMES} · ${branchPhone(BRANCHES[0])}`, null);
    },
    writeBundle() {
      const home = fs
        .readFileSync(path.join(outDir, 'index.html'), 'utf8')
        .replace(/\s*<script type="application\/ld\+json" id="(branch|faq)-jsonld">[\s\S]*?<\/script>/g, '')
        .replace(/<div id="root">[\s\S]*?<\/div>(?=\s*<!-- Plain links)/, () => '<div id="root"></div>');
      for (const b of BRANCHES) {
        fs.writeFileSync(
          path.join(outDir, `${b.slug}.html`),
          withHead(home, b.seoTitle, b.seoDescription, `${SITE_URL}/${b.slug}`, branchJsonLd(b), branchNoscript(b), b),
        );
      }
      // /about, /privacy, /terms: the same page shell, with the document's text inside #root for crawlers
      const shell = home.replace(/\s*<script type="application\/ld\+json" id="services-jsonld">[\s\S]*?<\/script>/, '');
      for (const p of INFO_PAGES) {
        const url = `${SITE_URL}/${p.id}`;
        const headFile = path.resolve(__dirname, `src/content/${p.id}.head.html`);
        const extraHead = fs.existsSync(headFile) ? fs.readFileSync(headFile, 'utf8') : '';
        const html = shell
          .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(p.title)}</title>`)
          .replace(/(<meta name="description" content=")[^"]*(")/, (_m, a, b) => `${a}${esc(p.description)}${b}`)
          .replace(/(<link rel="canonical" href=")[^"]*(")/, (_m, a, b) => `${a}${url}${b}`)
          .replace(/(<meta property="og:title" content=")[^"]*(")/, (_m, a, b) => `${a}${esc(p.title)}${b}`)
          .replace(/(<meta property="og:description" content=")[^"]*(")/, (_m, a, b) => `${a}${esc(p.description)}${b}`)
          .replace(/(<meta property="og:url" content=")[^"]*(")/, (_m, a, b) => `${a}${url}${b}`)
          .replace('<div id="root"></div>', () => `<div id="root"><main class="info-doc">${fillInfoHtml(fs.readFileSync(path.resolve(__dirname, `src/content/${p.id}.html`), 'utf8'))}</main></div>`)
          .replace('</head>', () => `${extraHead}  </head>`);
        fs.writeFileSync(path.join(outDir, `${p.id}.html`), html);
      }
      // /llms.txt — the branches' part from the portal's cards
      fs.writeFileSync(
        path.join(outDir, 'llms.txt'),
        fs.readFileSync(path.resolve(__dirname, 'src/content/llms.txt'), 'utf8').replace('<!--branches-->', () => llmsBranchesText()),
      );
      const today = new Date().toISOString().slice(0, 10);
      const urls = ['/', ...BRANCHES.map((b) => `/${b.slug}`), ...INFO_PAGES.map((p) => `/${p.id}`)];
      fs.writeFileSync(
        path.join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `  <url><loc>${SITE_URL}${u}</loc><lastmod>${today}</lastmod></url>`)
          .join('\n')}\n</urlset>\n`,
      );
    },
  };
}

// The branches' hours / address / phones / booking link live in the portal's "כרטיס סניף". The build
// reads them first, so the heads, JSON-LD and crawler text carry the real hours, and hands the same
// copy to the app (__PORTAL_BRANCH_CARDS__) for a first visit with nothing in localStorage. The
// portal unreachable = the build still succeeds, without those details (the app reads them live).
async function loadBranchCards(): Promise<PortalCards> {
  try {
    const cards = await fetchBranchCards(8000);
    const got = Object.keys(cards);
    if (got.length) applyCards(cards);
    console.log(`[branches] portal branch cards: ${got.length ? got.join(', ') : 'none'}`);
    if (!got.length) console.warn('[branches] ⚠️ could not read the portal\'s branch cards — building without hours / address / phones');
    return cards;
  } catch (e) {
    console.warn('[branches] ⚠️ portal branch cards failed:', (e as Error)?.message || e);
    return {};
  }
}

export default defineConfig(async ({command}) => {
  const cards = command === 'build' ? await loadBranchCards() : null;
  return {
    plugins: [react(), tailwindcss(), branchPages()],
    define: {
      __PORTAL_BRANCH_CARDS__: JSON.stringify(cards),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      allowedHosts: true as const,
      port: 3000,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
