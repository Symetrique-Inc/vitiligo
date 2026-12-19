import { buildPageSchema } from '@/lib/pageSchema';
import { currentLocale } from '@/lib/seo';

/**
 * Server component: writes one page's structured data (breadcrumbs, guide or article schema)
 * straight into the HTML. Rendered from each route's own layout or page with its path, so
 * crawlers that do not run JavaScript still see it.
 */
export async function PageSchema({ path }: { path: string }) {
  const schema = buildPageSchema(path, await currentLocale());
  if (!schema) return null;
  return (
    <script
      type="application/ld+json"
      // JSON-LD must not close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
    />
  );
}
