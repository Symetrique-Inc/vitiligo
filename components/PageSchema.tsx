'use client';

import { usePathname } from 'next/navigation';
import { stripLocale } from '@/lib/i18n';

/**
 * Writes the current page's structured data (breadcrumbs, guide or article schema).
 * The schemas are built on the server (lib/pageSchema.ts); this only picks the one
 * for the current path. Client components render on the server too, so the JSON-LD
 * is in the page's HTML.
 */
export function PageSchema({ schemas }: { schemas: Record<string, object> }) {
  // Schemas are keyed by the English path; /hi/faqs uses the '/faqs' entry (built in Hindi).
  const pathname = stripLocale(usePathname() || '/');
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  const schema = schemas[path];
  if (!schema) return null;
  return (
    <script
      type="application/ld+json"
      // JSON-LD must not close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
    />
  );
}
