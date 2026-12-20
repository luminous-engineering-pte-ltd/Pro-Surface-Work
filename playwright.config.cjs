const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  testMatch: '*.spec.cjs',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4326', trace: 'retain-on-failure' },
  projects: [
    { name: 'android-chrome', use: { ...devices['Pixel 7'] } },
    { name: 'android-chrome-slow-cpu', use: { ...devices['Pixel 7'] } },
    { name: 'iphone-webkit', use: { ...devices['iPhone 13'], defaultBrowserType: 'webkit' } },
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    // Browser tests intercept every provider request; this is never a real key.
    env: { PUBLIC_WEB3FORMS_ACCESS_KEY: '00000000-0000-0000-0000-000000000000' },
    command: 'npm run build && npm run preview -- --port 4326',
    url: 'http://127.0.0.1:4326',
    timeout: 120000,
  },
});
