import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_DOCUMENTS,
  LEGAL_UPDATED,
  PRIVACY_POLICY,
  TERMS_OF_SERVICE,
} from '../../../src/features/legal/documents';
import { translatePhrase } from '../../../src/lib/i18n/phrases';

describe('legal documents', () => {
  it('has a valid last-updated date', () => {
    expect(LEGAL_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(LEGAL_UPDATED))).toBe(false);
  });

  it('gives every section a unique anchor and some text', () => {
    for (const document of LEGAL_DOCUMENTS) {
      const ids = document.sections.map((section) => section.id);
      expect(new Set(ids).size, document.slug).toBe(ids.length);
      for (const section of document.sections) {
        expect(section.id).toMatch(/^[a-z][a-z-]*$/);
        expect(section.heading.trim()).not.toBe('');
        expect(section.body.length, section.id).toBeGreaterThan(0);
        for (const block of section.body) {
          const lines = typeof block === 'string' ? [block] : block;
          expect(lines.length).toBeGreaterThan(0);
          for (const line of lines) {
            expect(line.trim()).not.toBe('');
            // Only `**lead-in**` markup is rendered; anything else would show as raw text.
            expect(line).not.toMatch(/<[a-z]|\]\(/i);
            expect(line.split('**').length % 2, line).toBe(1);
          }
        }
      }
    }
  });

  it('serves each document from its own public page outside the signed-in workspace', () => {
    for (const document of LEGAL_DOCUMENTS) {
      const page = path.resolve('src/app', document.slug, 'page.tsx');
      expect(existsSync(page), page).toBe(true);
      expect(readFileSync(page, 'utf8')).toContain('<LegalDocument');
    }
  });

  it('names the controls the policy promises', () => {
    const text = JSON.stringify(PRIVACY_POLICY);
    for (const control of ['Personal data page', 'Privacy center', 'Sessions page', '/chat optout'])
      expect(text).toContain(control);
    expect(JSON.stringify(TERMS_OF_SERVICE)).toContain('Privacy Policy');
  });

  it('gives a contact email and West Virginia governing law', () => {
    expect(LEGAL_CONTACT_EMAIL).toBe('support@crimson-skies.org');
    for (const document of LEGAL_DOCUMENTS) {
      const contact = document.sections.find((section) => section.id === 'contact')!;
      expect(JSON.stringify(contact.body)).toContain(LEGAL_CONTACT_EMAIL);
      expect(JSON.stringify(contact.body)).toContain('support ticket');
    }
    const law = TERMS_OF_SERVICE.sections.find((section) => section.id === 'governing-law')!;
    expect(JSON.stringify(law.body)).toContain('State of West Virginia');
  });

  it('links both pages from the site footer, translated', () => {
    const footer = readFileSync(path.resolve('src/components/layout/site-footer.tsx'), 'utf8');
    expect(footer).toContain('href="/terms"');
    expect(footer).toContain('href="/privacy-policy"');
    for (const label of ['Terms of Service', 'Privacy Policy', 'Contents', 'Legal']) {
      expect(translatePhrase('de', label), label).not.toBe(label);
      expect(translatePhrase('fr', label), label).not.toBe(label);
    }
  });
});
