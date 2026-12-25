const { test, expect } = require('@playwright/test');

test('floating WhatsApp icon click exposes its label to GTM Click Text', async ({ page }) => {
  await page.route(/https?:\/\/(?!127\.0\.0\.1)/, route => route.abort());
  await page.goto('/');
  await page.evaluate(() => {
    document.querySelector('.whatsapp').addEventListener('click', event => {
      event.preventDefault();
      window.clickedWhatsApp = { tag: event.target.tagName, text: event.target.innerText };
    });
  });

  await page.locator('.whatsapp svg path').click({ force: true });
  expect(await page.evaluate(() => window.clickedWhatsApp)).toEqual({ tag: 'A', text: 'WhatsApp Us' });
  await expect(page.locator('.whatsapp')).toHaveAttribute('href', /^https:\/\/wa\.me\//);
  await expect(page.locator('.whatsapp')).toHaveAttribute('aria-label', 'WhatsApp Us');
});
