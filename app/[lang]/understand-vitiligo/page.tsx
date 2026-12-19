import { PageSchema } from '@/components/PageSchema';
import { PageDateScope } from '@/components/LastUpdated';
import { UnderstandVitiligoContent } from './UnderstandVitiligoContent';

// The schema and date live here, not in ./layout.tsx: that layout also wraps the biology and
// myths pages, which have their own.
export default function UnderstandVitiligoPage() {
  return (
    <>
      <PageSchema path="/understand-vitiligo" />
      <PageDateScope path="/understand-vitiligo">
        <UnderstandVitiligoContent />
      </PageDateScope>
    </>
  );
}
