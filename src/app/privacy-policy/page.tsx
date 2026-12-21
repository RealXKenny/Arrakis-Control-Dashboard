import type { Metadata } from 'next';
import { PRIVACY_POLICY } from '../../features/legal/documents';
import { LegalDocument } from '../../features/legal/components/legal-document';

export const metadata: Metadata = { title: PRIVACY_POLICY.title, description: PRIVACY_POLICY.summary };

/** Public: the Discord application listing links here, so it never asks anyone to sign in. */
export default function PrivacyPolicyPage() {
  return <LegalDocument document={PRIVACY_POLICY} />;
}
