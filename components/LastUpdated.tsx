import { pageLastUpdated, pageReview } from '@/lib/pageSchema';
import { currentLocale } from '@/lib/seo';
import { PageDateProvider } from '@/components/PageDate';

/**
 * Server component: gives a guide or article page its last-updated date (the same date as its
 * dateModified schema), shown with <LastUpdatedLine />, and its recorded medical review, shown
 * with <ReviewedByLine />. Pages without one of them simply don't show that line.
 */
export async function PageDateScope({ path, children }: { path: string; children: React.ReactNode }) {
  const locale = await currentLocale();
  const show = (iso: string) => ({
    iso,
    shown: new Intl.DateTimeFormat(locale === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    }).format(new Date(iso)),
  });
  const updated = pageLastUpdated(path);
  const review = pageReview(path);
  return (
    <PageDateProvider
      value={{
        updated: updated ? show(updated) : null,
        review: review
          ? { name: review.reviewerName, credentials: review.credentials, url: review.reviewerUrl, date: show(review.lastReviewed) }
          : null,
      }}
    >
      {children}
    </PageDateProvider>
  );
}
