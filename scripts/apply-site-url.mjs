// Puts NEXT_PUBLIC_SITE_URL into the plain files that cannot read .env (robots.txt, llms.txt and
// the MCP server card). Only the Docker build runs this, on its own copy of the files.
import { readFileSync, writeFileSync } from 'node:fs';

const builtIn = readFileSync('lib/site.ts', 'utf8').match(/NEXT_PUBLIC_SITE_URL \|\| '([^']+)'/)?.[1];
if (!builtIn) throw new Error('The fallback address was not found in lib/site.ts');
const site = (process.env.NEXT_PUBLIC_SITE_URL || builtIn).replace(/\/+$/, '');
new URL(site); // stops the build on a mistyped address

for (const file of ['app/robots.txt', 'public/llms.txt', 'public/.well-known/mcp/server-card.json']) {
  writeFileSync(file, readFileSync(file, 'utf8').replaceAll(builtIn, site));
}
console.log(`Site address: ${site}`);
