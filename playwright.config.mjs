import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  // tests/ also holds node --test files (*.test.mjs); Playwright runs only specs.
  testMatch: "**/*.spec.mjs",
  outputDir: "./test-results",
  reporter: [["list"]],
  // 3D pages draw in software here, so the first view can take several seconds.
  timeout: 90000,
  expect: { timeout: 20000 },
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure"
  },
  webServer: {
    command: "node ./server.mjs",
    env: {
      HOST: "127.0.0.1",
      PORT: "4173"
    },
    reuseExistingServer: !process.env.CI,
    url: "http://127.0.0.1:4173"
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: {
          width: 1280,
          height: 900
        }
      }
    }
  ]
});
