import path from 'path';
import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';
import env from './config/env.json';
import reqresEnv from './config/reqres.json';

dotenv.config({ path: path.resolve(__dirname, '.env') });

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['junit', { outputFile: 'reports/junit/results.xml' }],
  ],
  projects: [
    {
      name: 'jsonplaceholder',
      testIgnore: /reqres\//,
      use: {
        baseURL: env.baseUrl,
        extraHTTPHeaders: {
          Accept: 'application/json',
        },
      },
    },
    {
      name: 'reqres',
      testMatch: /reqres\/.*\.spec\.ts/,
      use: {
        baseURL: reqresEnv.baseUrl,
        extraHTTPHeaders: {
          Accept: 'application/json',
        },
      },
    },
  ],
});
