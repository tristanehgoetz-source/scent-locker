import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  timeout: 20000,
  expect: { timeout: 4000 },
  use: {
    baseURL: "http://127.0.0.1:4174/cabinet/",
    launchOptions: process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : {},
    viewport: { width: 390, height: 844 },
    actionTimeout: 4500,
  },
  webServer: { command: "node tests/serve.mjs", port: 4174 },
});
