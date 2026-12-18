'use client';

import Link from '@/components/LocaleLink';
import { useLanguage } from '@/components/LanguageContext';

/**
 * In-body links between guides, with descriptive anchors ("Vitiligo treatment options"
 * rather than "click here"), so readers and search engines see how the guides connect.
 */
export function RelatedLinks({ items }: { items: { href: string; label: string }[] }) {
  const { t } = useLanguage();
  return (
    <p className="my-0 text-sm text-[#5B6785]">
      <span className="font-semibold text-[#0B1F6B]">{t('Related:')}</span>{' '}
      {items.map((item, i) => (
        <span key={item.href}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          <Link href={item.href} className="text-[#1D5FE0] font-semibold hover:underline underline-offset-4">
            {t(item.label)}
          </Link>
        </span>
      ))}
    </p>
  );
}
