// SPDX-License-Identifier: GPL-3.0-only
const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "./tests/browser",
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}) } },
    { name: 'firefox', use: { browserName: 'firefox' } }
  ],
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:8765",
    headless: true,
    viewport: { width: 1440, height: 1150 }
  },
  webServer: {
    command: "node tools/build.cjs && node tools/preview.cjs",
    url: "http://127.0.0.1:8765/ServerAdmin/",
    reuseExistingServer: false
  }
});
