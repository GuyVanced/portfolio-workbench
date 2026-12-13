import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ARTIFACT_DIR = path.resolve('verification-artifacts');
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

const PORT = 4173;
const URL = `http://127.0.0.1:${PORT}`;
const viteBin = path.resolve('node_modules/vite/bin/vite.js');
const server = spawn(
  process.execPath,
  [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort', '--bypass-lock'],
  { stdio: 'pipe' }
);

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
  // Close HUD before subsequent views so screenshots stay uncluttered
  if (hudVisible && await hudBtn.isVisible().catch(() => false)) {
    await hudBtn.click();
    await page.waitForTimeout(150);
  }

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

  // Interactive check 4: Light theme toggle & SYS-03 branching DAG
  await page.locator('[data-testid="theme-toggle"]').click();
  await page.waitForTimeout(200);
  const lightThemeActive = await page.evaluate(() => document.documentElement.dataset.theme === 'light');
  await page.locator('[data-testid="system-tab-ai-reception-assistant"]').click();
  await page.waitForTimeout(200);
  await page.locator('[data-testid="dag-node-agent"]').click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '06-desktop-light-dag.png') });

  // Interactive check 5: Traces view + Fault Injection
  await page.locator('[data-testid="nav-traces"]').click();
  await page.waitForTimeout(200);
  const faultBtn = page.locator('button[aria-pressed]').filter({ hasText: /Simulate|Trigger/ }).first();
  await faultBtn.click();
  await page.waitForTimeout(200);
  const traceFaultVisible = await page.locator('text=fallback.recovery').isVisible().catch(() => false);
  const traceOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

  // Interactive check 6: Sandbox slider/stepper update
  await page.locator('[data-testid="nav-sandbox"]').click();
  await page.waitForTimeout(200);
  const readTtfa = () => page.evaluate(() => document.body.innerText.match(/TTFA \(Time-to-First-Audio\)\s+(\d+)/)?.[1] ?? null);
  const ttfaBefore = await readTtfa();
  await page.locator('button[aria-label="Increase STT VAD Window"]').click();
  await page.waitForTimeout(150);
  const ttfaAfter = await readTtfa();
  const sandboxUpdated = Boolean(ttfaBefore && ttfaAfter && ttfaBefore !== ttfaAfter);
  const sandboxOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

  // --- MOBILE PASS (390x844) ---
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const mPage = await mCtx.newPage();
  mPage.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`[mobile] ${m.text()}`); });
  mPage.on('pageerror', (e) => consoleErrors.push(`[mobile] ${e.message}`));
  await mPage.goto(URL, { waitUntil: 'networkidle' });
  await mPage.waitForTimeout(400);
  const mOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await mPage.screenshot({ path: path.join(ARTIFACT_DIR, '05-mobile-overview.png') });

  // Mobile DAG fallback + HUD clearance check
  await mPage.locator('[data-testid="mobile-nav-systems"]').click();
  await mPage.waitForTimeout(250);
  const mobileDagNodeCount = await mPage.locator('[data-testid^="mobile-dag-node-"]').count();
  await mPage.locator('[data-testid^="mobile-dag-node-"]').first().click();
  await mPage.waitForTimeout(200);
  await mPage.locator('[data-testid="hud-toggle"]').click();
  await mPage.waitForTimeout(200);
  const mobileDagOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  const mobileHudClearedDock = await mPage.evaluate(() => {
    const dock = document.querySelector('nav[aria-label="Mobile workbench navigation"]')?.getBoundingClientRect();
    const hud = document.querySelector('[data-testid="telemetry-hud"]')?.getBoundingClientRect();
    return Boolean(dock && hud && hud.bottom <= dock.top);
  });
  await mPage.screenshot({ path: path.join(ARTIFACT_DIR, '07-mobile-hud-dag.png') });

  report.checks = {
    desktopOverflow: dOverflow || traceOverflow || sandboxOverflow,
    mobileOverflow: mOverflow || mobileDagOverflow,
    cls,
    cmdDialogVisible,
    hudVisible,
    lightThemeActive,
    traceFaultVisible,
    sandboxUpdated,
    mobileDagNodeCount,
    mobileHudClearedDock,
    consoleErrorCount: consoleErrors.length
  };

  if (report.checks.desktopOverflow) report.errors.push('Desktop horizontal overflow detected');
  if (report.checks.mobileOverflow) report.errors.push('Mobile horizontal overflow detected');
  if (cls >= 0.01) report.errors.push(`CLS ${cls} exceeded 0.01 cap`);
  if (!cmdDialogVisible) report.errors.push('Command palette failed to open via Ctrl+K');
  if (!hudVisible) report.errors.push('Telemetry HUD failed to toggle');
  if (!lightThemeActive) report.errors.push('Light theme failed to toggle');
  if (!traceFaultVisible) report.errors.push('Trace fault injection failed to show recovery span');
  if (!sandboxUpdated) report.errors.push('Sandbox controls did not update TTFA');
  if (mobileDagNodeCount === 0) report.errors.push('Mobile DAG pipeline fallback rendered 0 nodes');
  if (!mobileHudClearedDock) report.errors.push('Mobile HUD overlapped MobileDock');
  if (consoleErrors.length > 0) report.errors.push(`Console/Page errors: ${consoleErrors.join(' | ')}`);

  report.passed = report.errors.length === 0;
  fs.writeFileSync(path.join(ARTIFACT_DIR, 'audit-report.json'), JSON.stringify(report, null, 2));
  await browser.close();
} finally {
  server.kill('SIGTERM');
}

console.log(JSON.stringify(report, null, 2));
if (!report.passed) process.exit(1);
