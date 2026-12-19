import type { Metadata } from 'next';
import { PageHeader } from '../../../components/ui/page-header';
import { requireSession } from '../../auth/server/session';
import { TranslationSuggestions } from './translation-suggestions';

export const metadata: Metadata = { title: 'Suggest a better translation' };

/** `/translations` (#218): members suggest better wording for page text; administrators review on the same page. */
export default async function TranslationsPage() {
  const session = await requireSession();
  return (
    <>
      <PageHeader
        eyebrow="Dashboard languages"
        title="Suggest a better translation"
        description="Found wording that reads oddly in your language? Suggest a better one. Reviewers check each suggestion before it ships in a dashboard update."
      />
      <TranslationSuggestions key={session.user.id} />
    </>
  );
}
