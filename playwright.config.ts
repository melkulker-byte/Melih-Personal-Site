import { defineConfig, devices } from '@playwright/test';
import { samplePort, sampleSite } from './tests/samples';

// Astro moves its server to the background when an AI agent starts it, which would end the tests.
// --ignore-lock keeps it in the foreground for everyone.
export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4321' },
  projects: [
    { name: 'computer', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  // Always starts its own server: reusing one could test an older build.
  webServer: [
    {
      command: 'npm run build && npm run preview -- --ignore-lock',
      url: 'http://localhost:4321',
      reuseExistingServer: false,
    },
    {
      command: `npm run build -- --config tests/samples.config.ts && npm run preview -- --config tests/samples.config.ts --port ${samplePort} --ignore-lock`,
      url: sampleSite,
      reuseExistingServer: false,
    },
  ],
});
