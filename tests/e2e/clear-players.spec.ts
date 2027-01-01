import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

/**
 * Beheer → Prullenbak: de spelerskant leegmaken. Only the guard: every spec
 * shares one archive, so the last button is never pressed here. What it does is
 * in `tests/unit/clear-players.test.ts`.
 */
test('de spelerskant leegmaken vraagt eerst een zin', async ({ page }) => {
  await signIn(page, 'Keeper', 'abbeytower34');
  await page.goto('/admin?tab=trash');
  const block = page.getByTestId('clear-players');
  await block.getByRole('button', { name: 'Spelerskant leegmaken' }).click();

  const go = block.getByRole('button', { name: 'Alles naar de prullenbak' });
  const box = block.getByLabel(/om te bevestigen/);
  await expect(go).toBeDisabled();
  await box.fill('akkoord');
  await expect(go).toBeDisabled();
  await box.fill('Spelerskant leegmaken');
  await expect(go).toBeEnabled();

  await block.getByRole('button', { name: 'Annuleren' }).click();
  await expect(box).toHaveCount(0);
});
