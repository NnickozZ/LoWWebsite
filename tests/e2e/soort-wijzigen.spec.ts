import { expect, test } from '@playwright/test';
import { editArticle, openInfoboxFold, signIn } from './helpers';

/** Nick, 1 januari 2027: de soort van een bestaand artikel veranderen. */
test('een artikel krijgt een andere soort, en weer terug met zijn velden', async ({ page }, info) => {
  test.setTimeout(120_000);
  const name = `Vergist ${info.project.name} ${Date.now().toString(36)}`;
  await signIn(page, 'Keeper', 'abbeytower34');
  const made = await page.request.post('/api/entries', { data: { name, typeSlug: 'character' } });
  expect(made.ok()).toBe(true);
  const { id, slug } = ((await made.json()) as { entry: { id: string; slug: string } }).entry;
  expect((await page.request.patch(`/api/entries/${id}`, { data: { fields: { occupation: 'Visser' } } })).ok()).toBe(true);
  await page.goto(`/e/${slug}`);
  await expect(page.getByTestId('soort-wijzigen')).toHaveCount(0);
  await editArticle(page);
  await openInfoboxFold(page);

  const sheet = page.getByRole('dialog', { name: 'Soort wijzigen' });
  const change = async (label: string, note: RegExp) => {
    await page.getByTestId('soort-wijzigen').click();
    const go = sheet.getByRole('button', { name: 'Soort wijzigen' });
    await expect(go).toBeDisabled();
    await sheet.getByRole('radio', { name: label, exact: true }).click();
    await expect(sheet.getByTestId('retype-note')).toContainText(note);
    await go.click();
    await expect(sheet).toHaveCount(0);
    await expect(page.getByTestId('infobox-soort')).toHaveText(label, { timeout: 15_000 });
  };

  await change('Locaties', /Beroep/);
  await expect(page.locator('#field-occupation')).toHaveCount(0);
  await expect(page.locator('#field-region, [id^="field-"]').first()).toBeVisible();

  await change('Personen', /blijft staan/);
  await expect(page.locator('#field-occupation')).toContainText('Visser');
});
