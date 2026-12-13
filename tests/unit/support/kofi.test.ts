import { expect, it } from 'vitest';
import { KOFI_DEFAULT_PAGE, kofiPage } from '../../../src/features/support/kofi';

it('shows the default Ko-fi page when KOFI_WIDGET is unset or empty', () => {
  expect(kofiPage(undefined)).toBe(KOFI_DEFAULT_PAGE);
  expect(kofiPage('  ')).toBe(KOFI_DEFAULT_PAGE);
});

it('uses a named Ko-fi page and turns the button off for off or malformed values', () => {
  expect(kofiPage('Some_Page1')).toBe('Some_Page1');
  expect(kofiPage('off')).toBeNull();
  expect(kofiPage("x'); alert(1)//")).toBeNull();
  expect(kofiPage('a'.repeat(65))).toBeNull();
});
