// Prerender the public exam pages: /erpm and /final-mbbs (docs/SEO.md S3, S7).
//
// The site is a single-page app, so the HTML Google downloads first has no
// page text. For each page this writes frontend/dist/<path>/index.html: the
// built index.html with the page's own title, description, canonical, share
// tags and FAQ structured data, plus the page text inside #root. React replaces
// #root on boot, so visitors see the normal page. The text comes from the same
// content files the pages use, so the two never drift apart.
// .htaccess serves these files. Runs after sync-root-index.mjs.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..', '..');
const distDir = path.join(repoRoot, 'frontend', 'dist');
const pagesDir = path.join(repoRoot, 'frontend', 'src', 'surfaces', 'website', 'pages');
const SITE = 'https://xyndrome.lk';

const load = async (file, name) => (await import(pathToFileURL(path.join(pagesDir, file)).href))[name];
const PAGES = [
  await load('erpmContent.js', 'ERPM_PAGE'),
  await load('finalMbbsContent.js', 'FINAL_MBBS_PAGE'),
];

const esc = (text) => String(text)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const baseHtml = await readFile(path.join(distDir, 'index.html'), 'utf8');
const letters = 'ABCDE';

function render(page) {
  const { meta, hero, facts, faculties, statement, kit, subjects, questions, faqTitle, faq, closing } = page;
  const url = `${SITE}${meta.path}`;
  let html = baseHtml;
  const replaceOnce = (pattern, value, label) => {
    if (!pattern.test(html)) throw new Error(`prerender-exam-pages (${meta.path}): could not find ${label} in dist/index.html`);
    html = html.replace(pattern, () => value);
  };

  replaceOnce(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`, '<title>');
  replaceOnce(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(meta.description)}" />`, 'meta description');
  replaceOnce(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`, 'canonical link');
  replaceOnce(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(meta.title)}" />`, 'og:title');
  replaceOnce(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(meta.description)}" />`, 'og:description');
  replaceOnce(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`, 'og:url');
  replaceOnce(/<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${esc(meta.title)}" />`, 'twitter:title');
  replaceOnce(/<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${esc(meta.description)}" />`, 'twitter:description');
  html = html.replace(/<meta name="keywords" content="[^"]*"\s*\/?>/, `<meta name="keywords" content="${esc(page.keywords)}" />`);

  // Structured data: the same FAQ the page shows, plus a breadcrumb.
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'xyndrome', url: SITE },
      {
        '@type': 'WebPage', '@id': `${url}#page`, url, name: meta.title, description: meta.description,
        isPartOf: { '@id': `${SITE}/#website` }, about: page.about,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'xyndrome', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: page.breadcrumb, item: url },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ],
  };
  // "<" is escaped so the JSON can never close the script element early.
  const ldScript = `<script type="application/ld+json">${JSON.stringify(ld).replaceAll('<', '\\u003c')}</script>`;
  replaceOnce(/<\/head>/, `    ${ldScript}\n  </head>`, '</head>');

  // The page text, in the same order as the page. Hidden while the app boots.
  const body = [
    '<article id="lms-prerender" class="lms-prerender">',
    `<h1>${esc(hero.titleAccent)} ${esc(hero.titleRest)}</h1>`,
    `<p>${esc(hero.lead)}</p>`,
    ...(hero.points?.length ? ['<ul>', ...hero.points.map((x) => `<li>${esc(x)}</li>`), '</ul>'] : []),
    '<p><a href="/try">Give it a free try</a></p>',
    `<h2>${esc(facts.title)}</h2>`,
    `<p>${esc(facts.text)}</p>`,
    facts.linkUrl
      ? `<p>${esc(facts.note)} <a href="${esc(facts.linkUrl)}">${esc(facts.linkLabel)}</a>.</p>`
      : `<p>${esc(facts.note)}</p>`,
    `<h2>${esc(hero.quizTitle)}</h2>`,
    ...questions.map((q, n) => [
      `<section><h3>${esc(hero.quizLabel)} ${n + 1}: ${esc(q.subject)}</h3>`,
      `<p>${esc(q.question)}</p><ol type="A">`,
      ...q.options.map((o) => `<li>${esc(o)}</li>`),
      `</ol><p>Answer: ${letters[q.answer]}. ${esc(q.options[q.answer])}. ${esc(q.explanation)}</p></section>`,
    ].join('')),
    ...(page.slmcDisclaimer ? [`<p>${esc(page.slmcDisclaimer)}</p>`] : []),
    ...(statement ? [`<p>${esc(statement.kicker)}</p>`, `<h2>${esc(statement.line1)} ${esc(statement.line2)}</h2>`] : []),
    `<h2>${esc(kit.title)}</h2><ul>`,
    ...kit.stats.map((s) => `<li>${esc(s.value)} ${esc(s.label)}</li>`),
    '</ul>',
    ...kit.features.map((f) => `<h3>${esc(f.title)}</h3><p>${esc(f.text)}</p>`),
    `<h2>${esc(subjects.title)}</h2>`,
    ...subjects.items.map((x) => `<h3>${esc(x.name)} (${esc(x.lessons)} lessons)</h3><p>${x.topics.map(esc).join(', ')}.</p>`),
    ...(faculties ? [`<h2>${esc(faculties.title)}</h2>`, `<p>${esc(faculties.text)}</p>`] : []),
    `<h2>${esc(faqTitle)}</h2>`,
    ...faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`),
    `<h2>${esc(closing.title)}</h2><p>${esc(closing.text)}</p>`,
    `<p>${esc(page.disclaimerLabel)} ${esc(page.disclaimer)}${page.slmcDisclaimer ? ` ${esc(page.slmcDisclaimer)}` : ''}</p>`,
    '<p><a href="/">xyndrome home</a> · <a href="/erpm">ERPM</a> · <a href="/final-mbbs">Final MBBS</a> · <a href="/try">Free try</a> · <a href="/terms">Terms</a> · <a href="/privacy-policy">Privacy</a></p>',
    '</article>',
  ].join('\n');

  // index.html carries the homepage text block (docs/SEO.md S2.4); swap it for this page's text.
  replaceOnce(/<article id="lms-prerender"[\s\S]*?<\/article>/, body, 'the homepage text block (#lms-prerender)');
  return html;
}

for (const page of PAGES) {
  const outDir = path.join(distDir, page.meta.path.replace(/^\//, ''));
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, 'index.html'), render(page));
  console.log(`Prerendered ${path.relative(repoRoot, path.join(outDir, 'index.html'))} (${page.questions.length} questions, ${page.faq.length} FAQs)`);
}
