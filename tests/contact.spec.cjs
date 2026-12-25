const { test, expect } = require('@playwright/test');

const endpoint = 'https://api.web3forms.com/submit';
const accepted = { success: true, message: 'Email sent successfully!' };
const enquiry = {
  name: 'Test Customer', email: 'customer@example.com', phone: '+65 8000 0000',
  property: 'Commercial', surface: 'Marble', area: '500 sq ft',
  date: '2027-01-15', message: 'Please help restore our marble floor.\nThank you.',
};

async function submitForm(page) {
  const button = page.locator('.contact-form button[type="submit"]');
  if (test.info().project.use.isMobile) await button.tap();
  else await button.click();
}

async function fillForm(page) {
  for (const [name, value] of Object.entries(enquiry)) {
    const field = page.locator(`[name="${name}"]`);
    if (name === 'property') await field.selectOption(value);
    else await field.fill(value);
  }
}

test.beforeEach(async ({ page }) => {
  // Tests never send customer data or setup emails to the real provider.
  await page.route(/https?:\/\/(?!127\.0\.0\.1)/, route => route.abort());
  await page.goto('/contact/');
});

test('sends all fields once and shows a visible, accessible confirmation only after acceptance', async ({ page }, info) => {
  let requests = 0;
  let payload;
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route(endpoint, async route => {
    requests++;
    payload = route.request().postDataJSON();
    await pending;
    await route.fulfill({ json: accepted });
  });
  await fillForm(page);
  const service = await page.locator('[name="service"]').inputValue();
  const button = page.locator('.contact-form button[type="submit"]');
  const status = page.getByRole('status');
  await submitForm(page);
  await expect(button).toBeDisabled();
  await expect(button).toHaveText('Sending your message…');
  await expect(status).toHaveAttribute('data-state', 'sending');
  expect(await page.evaluate(() => window.dataLayer.filter(item => item?.event === 'web3forms_submit_success'))).toEqual([]);
  await expect(page.locator('[name="name"]')).toHaveValue(enquiry.name);
  await page.locator('form.contact-form').evaluate(form => form.requestSubmit());
  release();
  await expect(status).toHaveAttribute('data-state', 'success');
  expect(await page.evaluate(() => window.dataLayer.filter(item => item?.event === 'web3forms_submit_success'))).toEqual([
    { event: 'web3forms_submit_success', form_id: 'quote-request', form_name: 'Quote request form', form_provider: 'Web3Forms' },
  ]);
  expect(requests).toBe(1);
  expect(payload).toMatchObject({ ...enquiry, service, access_key: '00000000-0000-0000-0000-000000000000', from_name: 'Pro Surface Works website' });
  expect(payload.subject).toContain('quote enquiry');
  expect(payload).not.toHaveProperty('redirect');
  expect(payload).not.toHaveProperty('botcheck');
  await expect(status).toContainText('Thank you! Your message has been sent.');
  await expect(status).toContainText('Our support team will get back to you as soon as possible.');
  await expect(status).toBeFocused();
  await expect(status).toBeInViewport({ ratio: 1 });
  await expect(page.locator('[name="name"]')).toHaveValue('');
  await expect(button).toBeEnabled();
  await expect(button).toHaveText('Request a Free Quote');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath(`${info.project.name}-contact-success.png`), fullPage: false });
});

test('invalid required fields do not send a request', async ({ page }) => {
  let requests = 0;
  await page.route(endpoint, route => { requests++; return route.fulfill({ json: accepted }); });
  await submitForm(page);
  await expect(page.locator('[name="name"]')).toBeFocused();
  await expect(page.getByRole('status')).toBeHidden();
  await fillForm(page);
  await page.locator('[name="email"]').fill('invalid-email');
  await submitForm(page);
  expect(await page.locator('[name="email"]').evaluate(input => input.validity.typeMismatch)).toBe(true);
  await expect(page.getByRole('status')).toBeHidden();
  expect(requests).toBe(0);
});

for (const failure of ['server error', 'provider rejection', 'invalid response', 'offline', 'timeout']) {
  test(`${failure} preserves details and lets the customer retry`, async ({ page }) => {
    await page.route(endpoint, async route => {
      if (failure === 'offline') return route.abort('failed');
      if (failure === 'timeout') return;
      if (failure === 'server error') return route.fulfill({ status: 503, json: { success: false } });
      if (failure === 'provider rejection') return route.fulfill({ json: { success: false, message: 'Submission rejected.' } });
      return route.fulfill({ contentType: 'text/html', body: '<h1>Service unavailable</h1>' });
    });
    await fillForm(page);
    if (failure === 'timeout') await page.clock.install();
    const button = page.locator('.contact-form button[type="submit"]');
    await submitForm(page);
    const status = page.getByRole('status');
    if (failure === 'timeout') {
      await expect(status).toHaveAttribute('data-state', 'sending');
      await page.clock.fastForward(45001);
    }
    await expect(status).toHaveAttribute('data-state', 'error');
    expect(await page.evaluate(() => window.dataLayer.filter(item => item?.event === 'web3forms_submit_success'))).toEqual([]);
    await expect(status).toContainText('Your details are still here.');
    await expect(status).toBeFocused();
    await expect(status.getByRole('link', { name: 'Email support' })).toHaveAttribute('href', 'mailto:support@prosurfaceworks.com');
    await expect(status.getByRole('link', { name: 'Contact us on WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa.me\//);
    for (const [name, value] of Object.entries(enquiry)) await expect(page.locator(`[name="${name}"]`)).toHaveValue(value);
    await expect(button).toBeEnabled();
    await page.route(endpoint, route => route.fulfill({ json: accepted }));
    await submitForm(page);
    await expect(status).toHaveAttribute('data-state', 'success');
    await expect(status.getByRole('link', { name: 'Email support' })).toBeHidden();
  });
}

test('missing configuration does not send or falsely report success', async ({ page }) => {
  let requests = 0;
  await page.route(endpoint, route => { requests++; return route.fulfill({ json: accepted }); });
  await fillForm(page);
  await page.locator('[name="access_key"]').evaluate(input => { input.value = ''; });
  await submitForm(page);
  await expect(page.getByRole('status')).toHaveAttribute('data-state', 'error');
  expect(requests).toBe(0);
  await expect(page.locator('[name="message"]')).toHaveValue(enquiry.message);
});

test('confirmation fits a narrow mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.route(endpoint, route => route.fulfill({ json: accepted }));
  await fillForm(page);
  await submitForm(page);
  await expect(page.getByRole('status')).toHaveAttribute('data-state', 'success');
  await expect(page.getByRole('status')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
