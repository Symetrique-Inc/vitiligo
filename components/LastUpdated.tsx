import { pageLastUpdated } from '@/lib/pageSchema';
import { currentLocale } from '@/lib/seo';
import { PageDateProvider } from '@/components/PageDate';

/**
 * Server component: gives a guide or article page its last-updated date (the same git date
 * as its dateModified schema), which the page shows with <LastUpdatedLine />. Pages without
 * a date (non-guide pages) get none.
 */
export async function PageDateScope({ path, children }: { path: string; children: React.ReactNode }) {
  const iso = pageLastUpdated(path);
  const locale = await currentLocale();
  const value = iso
    ? {
        iso,
        shown: new Intl.DateTimeFormat(locale === 'hi' ? 'hi-IN' : 'en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'Asia/Kolkata',
        }).format(new Date(iso)),
      }
    : null;
  return <PageDateProvider value={value}>{children}</PageDateProvider>;
}
