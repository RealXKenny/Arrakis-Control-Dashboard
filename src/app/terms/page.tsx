import type { Metadata } from 'next';
import { TERMS_OF_SERVICE } from '../../features/legal/documents';
import { LegalDocument } from '../../features/legal/components/legal-document';

export const metadata: Metadata = { title: TERMS_OF_SERVICE.title, description: TERMS_OF_SERVICE.summary };

/** Public: the Discord application listing links here, so it never asks anyone to sign in. */
export default function TermsPage() {
  return <LegalDocument document={TERMS_OF_SERVICE} />;
}
