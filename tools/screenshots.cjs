// SPDX-License-Identifier: GPL-3.0-only
const { execFileSync } = require('node:child_process');
execFileSync(process.execPath, [require.resolve('@playwright/test/cli'), 'test', 'tests/browser/screenshots.spec.js', 'tests/browser/settings-layout.spec.js', 'tests/browser/section-organization.spec.js', '--project=chromium'], { stdio: 'inherit', env: { ...process.env, UPDATE_SCREENSHOTS: '1' }, windowsHide: true });
