import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ARTIFACT_DIR = path.resolve('verification-artifacts');
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

const PORT = 4173;
const URL = `http://127.0.0.1:${PORT}`;
const viteBin = path.resolve('node_modules/vite/bin/vite.js');
const server = spawn(process.execPath, [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
  stdio: 'pipe'
});

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Preview server failed to start in time');
}

const report = { passed: true, errors: [], checks: {} };

try {
  await waitForServer(URL);
  const browser = await chromium.launch({ headless: true });

  // --- DESKTOP PASS (1440x900) ---
  const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await dCtx.newPage();
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => consoleErrors.push(e.message));

  await page.addInitScript(() => {
    window.__CLS__ = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__CLS__ += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);

  const dOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  const cls = await page.evaluate(() => Number((window.__CLS__ || 0).toFixed(4)));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '01-desktop-overview.png') });

  // Interactive check 1: Open Command Palette (Ctrl+K)
  await page.keyboard.press('Control+k');
  await page.waitForTimeout(250);
  const cmdDialogVisible = await page.locator('[role="dialog"], [cmdk-dialog], [data-testid="command-palette"]').first().isVisible().catch(() => false);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '02-desktop-cmdk.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  // Interactive check 2: Toggle HUD overlay (Shift+D or button)
  const hudBtn = page.locator('[data-testid="hud-toggle"]').first();
  if (await hudBtn.isVisible().catch(() => false)) await hudBtn.click();
  else await page.keyboard.press('Shift+D');
  await page.waitForTimeout(250);
  const hudVisible = await page.locator('[data-testid="telemetry-hud"]').first().isVisible().catch(() => false);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '03-desktop-hud.png') });

  // Interactive check 3: Systems DAG view & node click
  const sysNav = page.locator('[data-testid="nav-systems"]').first();
  if (await sysNav.isVisible().catch(() => false)) {
    await sysNav.click();
    await page.waitForTimeout(300);
    const firstNode = page.locator('[data-testid^="dag-node-"]').first();
    if (await firstNode.isVisible().catch(() => false)) await firstNode.click();
    await page.waitForTimeout(250);
  }
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '04-desktop-dag.png') });

  // --- MOBILE PASS (390x844) ---
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const mPage = await mCtx.newPage();
  mPage.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`[mobile] ${m.text()}`); });
  mPage.on('pageerror', (e) => consoleErrors.push(`[mobile] ${e.message}`));
  await mPage.goto(URL, { waitUntil: 'networkidle' });
  await mPage.waitForTimeout(400);
  const mOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await mPage.screenshot({ path: path.join(ARTIFACT_DIR, '05-mobile-overview.png') });

  report.checks = {
    desktopOverflow: dOverflow,
    mobileOverflow: mOverflow,
    cls,
    cmdDialogVisible,
    hudVisible,
    consoleErrorCount: consoleErrors.length
  };

  if (dOverflow) report.errors.push('Desktop horizontal overflow detected');
  if (mOverflow) report.errors.push('Mobile horizontal overflow detected');
  if (cls >= 0.01) report.errors.push(`CLS ${cls} exceeded 0.01 cap`);
  if (!cmdDialogVisible) report.errors.push('Command palette failed to open via Ctrl+K');
  if (!hudVisible) report.errors.push('Telemetry HUD failed to toggle');
  if (consoleErrors.length > 0) report.errors.push(`Console/Page errors: ${consoleErrors.join(' | ')}`);

  report.passed = report.errors.length === 0;
  fs.writeFileSync(path.join(ARTIFACT_DIR, 'audit-report.json'), JSON.stringify(report, null, 2));
  await browser.close();
} finally {
  server.kill('SIGTERM');
}

console.log(JSON.stringify(report, null, 2));
if (!report.passed) process.exit(1);