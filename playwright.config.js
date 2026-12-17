const { defineConfig } = require('@playwright/test');

const port = Number(process.env.FRONTEND_TEST_PORT) || 3000;
const baseURL = process.env.APP_URL || `http://127.0.0.1:${port}`;

module.exports = defineConfig({
  testDir: './tests',
  testMatch: 'frontend.spec.js',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    headless: true,
  },
  webServer: process.env.APP_URL
    ? undefined
    : {
        command: `node -e "require('./src/app').listen(${port})"`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
});
