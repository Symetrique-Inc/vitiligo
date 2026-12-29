// Builds a starter knowledge file from the site's FAQ source and page list, so the
// assistant has content until the full website .md is added to assistant/knowledge/.
// Delete knowledge/00-starter-faqs.md once the full file covers the FAQs.
// Run from the repo root:
//   node --experimental-strip-types assistant/scripts/build_starter_knowledge.mjs
import { readFileSync, writeFileSync } from 'node:fs';

// Always the built-in address: the assistant swaps it for SITE_URL when it starts.
const SITE = 'https://www.onevitiligo.com';
const { FAQ_CATEGORIES, FAQ_ITEMS } = await import(new URL('../../data/faqData.ts', import.meta.url).href);
const pages = JSON.parse(readFileSync(new URL('../app/data/pages.json', import.meta.url), 'utf8'));

const lines = ['# OneVitiligo: pages and FAQs (starter)', '', '## Pages', ''];
for (const p of pages) {
  lines.push(`- [${p.title}](${SITE}${p.path === '/' ? '' : p.path}): ${p.description}`);
}

lines.push('', `## Frequently asked questions (${SITE}/faqs)`);
for (const category of FAQ_CATEGORIES) {
  const items = FAQ_ITEMS.filter((i) => i.category === category.id);
  if (!items.length) continue;
  lines.push('', `### ${category.title}`);
  for (const item of items) {
    lines.push('', `#### ${item.question}`, '', ...item.answer.map((a) => `${a}\n`));
    if (item.medicalAdvice) lines.push(`Medical note: ${item.medicalAdvice}`, '');
    const links = (item.relatedLinks ?? []).filter((l) => l.href?.startsWith('/'));
    if (links.length) lines.push(`Related: ${links.map((l) => `[${l.label}](${SITE}${l.href})`).join(', ')}`, '');
  }
}

const out = new URL('../knowledge/00-starter-faqs.md', import.meta.url);
writeFileSync(out, lines.join('\n').replace(/\n{3,}/g, '\n\n') + '\n', 'utf8');
console.log(`Wrote ${pages.length} pages and ${FAQ_ITEMS.length} FAQs to assistant/knowledge/00-starter-faqs.md`);
