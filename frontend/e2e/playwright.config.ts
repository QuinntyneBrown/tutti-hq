import { defineConfig } from '@playwright/test';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(__dirname, '../..');
const tmpDir = path.join(os.tmpdir(), 'tutti-hq-e2e-' + process.pid);
const port = 5189;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: __dirname,
  timeout: 30_000,
  retries: 0,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `dotnet run --no-build --project backend/src/TuttiHq.Api --urls ${baseURL}`,
    cwd: root,
    url: `${baseURL}/healthz`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      ASPNETCORE_ENVIRONMENT: 'Development',
      TuttiHq__DatabasePath: path.join(tmpDir, 'e2e.db'),
      TuttiHq__UploadsPath: path.join(tmpDir, 'uploads'),
      TuttiHq__StaticRoot: path.join(root, 'frontend/dist/tutti-hq-app/browser'),
    },
  },
});
