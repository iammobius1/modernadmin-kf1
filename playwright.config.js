// SPDX-License-Identifier: GPL-3.0-only
const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:8765",
    channel: process.env.PW_CHANNEL || undefined,
    headless: true,
    viewport: { width: 1440, height: 1150 }
  },
  webServer: {
    command: "python tools/build.py && python tools/preview.py",
    url: "http://127.0.0.1:8765/ServerAdmin/",
    reuseExistingServer: false
  }
});
