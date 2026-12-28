/**
 * Keeps data/page-dates.json up to date: the real "last updated" date of every public page.
 *
 * Each page has a fingerprint of its source files (the `sources` in lib/routes.ts). When the
 * fingerprint changes, the page's date becomes today; otherwise the date stays as it is. Dates
 * therefore change only when a page's content does, and no git history is needed at build time
 * (hosting builds and Docker images don't have it).
 *
 * Runs at the start of `npm run build`. Run `npm run dates` before committing a content change
 * and commit data/page-dates.json with it, so every later build shows the same date.
 *
 * A source may name one export of a file ("file.ts#exportName") when several pages share it.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(root, 'data', 'page-dates.json');
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()); // YYYY-MM-DD

/** Every route's path and sources, read from lib/routes.ts (one route per line there). */
export function readRoutes() {
  const text = readFileSync(path.join(root, 'lib', 'routes.ts'), 'utf-8');
  const routes = [...text.matchAll(/^\s*\{ path: '([^']+)'.*?sources: \[((?:'[^']*'(?:,\s*)?)+)\]/gm)].map((m) => ({
    path: m[1],
    sources: [...m[2].matchAll(/'([^']*)'/g)].map((s) => s[1]),
  }));
  const expected = (text.match(/^\s*\{ path: '/gm) ?? []).length;
  if (!routes.length || routes.length !== expected) throw new Error(`read ${routes.length} of ${expected} routes from lib/routes.ts`);
  return routes;
}

function filesIn(target) {
  if (statSync(target).isFile()) return [target];
  return readdirSync(target).sort().flatMap((name) => filesIn(path.join(target, name)));
}

/** Fingerprint of a page's sources; line endings are ignored so Windows and Linux agree. */
export function fingerprint(sources) {
  const hash = createHash('sha256');
  for (const source of sources) {
    const [file, exportName] = source.split('#');
    const target = path.join(root, file);
    if (!existsSync(target)) throw new Error(`source not found: ${file}`);
    for (const f of filesIn(target)) {
      let text = readFileSync(f, 'utf-8').replace(/\r\n/g, '\n');
      if (exportName) {
        const start = text.indexOf(`export const ${exportName}`);
        const end = text.indexOf('\n};', start);
        if (start < 0 || end < 0) throw new Error(`export not found: ${source}`);
        text = text.slice(start, end);
      }
      hash.update(`${path.relative(root, f).split(path.sep).join('/')}\n${text}\n`);
    }
  }
  return hash.digest('hex').slice(0, 16);
}

function main() {
  const saved = existsSync(outFile) ? JSON.parse(readFileSync(outFile, 'utf-8')) : {};
  const next = {};
  const changed = [];
  for (const route of readRoutes()) {
    const hash = fingerprint(route.sources);
    const old = saved[route.path];
    if (old && old.hash === hash) next[route.path] = old;
    else {
      next[route.path] = { modified: today, published: old?.published ?? today, hash };
      changed.push(route.path);
    }
  }
  const text = JSON.stringify(next, null, 2) + '\n';
  if (!existsSync(outFile) || readFileSync(outFile, 'utf-8').replace(/\r\n/g, '\n') !== text) writeFileSync(outFile, text);
  console.log(changed.length ? `Page dates: ${changed.join(', ')} updated to ${today}` : 'Page dates: no page changed');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    // A date problem must never stop a deploy: the last saved dates are used instead.
    console.warn('Page dates not updated:', error instanceof Error ? error.message : error);
  }
}
