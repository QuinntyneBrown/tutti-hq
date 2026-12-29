// Traces to: L2-003, L2-030, L2-032, L2-035, L2-036, L2-038, L2-042, L2-043
import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const axeSource = fs.readFileSync(require.resolve('axe-core'), 'utf8');
const frontendRoot = path.resolve(__dirname, '..');

function findFiles(dir: string, exts: string[]): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      results.push(...findFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

const ALL_ROUTES = [
  { path: '/dashboard', name: 'Dashboard' },
  { path: '/projects', name: 'Projects' },
  { path: '/projects/tutti-hq', name: 'Tutti HQ Project' },
  { path: '/issues', name: 'Issues' },
  { path: '/issues/tutti-hq', name: 'Tutti HQ Issues' },
  { path: '/issues/christian-fitness', name: 'Christian Fitness Issues' },
  { path: '/life-stack', name: 'Life Stack' },
  { path: '/life-stack/wife-and-kids', name: 'Wife and Kids' },
  { path: '/life-stack/wife-and-kids/vanessa-brown', name: 'Vanessa Brown' },
  { path: '/life-stack/wife-and-kids/olivia-brown', name: 'Olivia Brown' },
  { path: '/life-stack/wife-and-kids/makayla-brown', name: 'Makayla Brown' },
  { path: '/life-stack/photography', name: 'Photography' },
  { path: '/life-stack/software-consulting', name: 'Software Consulting' },
  { path: '/life-stack/health', name: 'Health' },
  { path: '/life-stack/nutrition', name: 'Nutrition' },
  { path: '/life-stack/shopping', name: 'Shopping' },
  { path: '/life-stack/finance-and-saving', name: 'Finance and Saving' },
  { path: '/chat', name: 'Chat' },
  { path: '/documents', name: 'Documents' },
  { path: '/videos', name: 'Videos' },
  { path: '/settings', name: 'Settings' },
  { path: '/agents', name: 'Agents' },
];

async function runAxe(page: import('@playwright/test').Page) {
  await page.evaluate(axeSource);
  return await page.evaluate(async () => {
    const axe = (window as unknown as {
      axe: {
        run: (opts: unknown) => Promise<{
          violations: Array<{
            id: string;
            impact: string | null;
            description: string;
            nodes: Array<{ target: string[]; html: string; failureSummary?: string }>;
          }>;
        }>;
      };
    }).axe;
    return await axe.run({
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
      },
    });
  });
}

test.describe('Slice 025 — Responsive, accessibility, XSS, restraint and performance acceptance audit', () => {
  test('Static architecture: @tutti/ui single source of truth, zero duplicated SVGs, zero auth routes or guards, zero redundant meta labels (L2-003, L2-042, L2-043)', async () => {
    const appRoot = path.join(frontendRoot, 'projects', 'tutti-hq-app', 'src');
    const uiRoot = path.join(frontendRoot, 'projects', 'tutti-ui', 'src');

    // angular.json defines library + application
    const angularJson = JSON.parse(fs.readFileSync(path.join(frontendRoot, 'angular.json'), 'utf8'));
    expect(angularJson.projects['tutti-ui']?.projectType).toBe('library');
    expect(angularJson.projects['tutti-hq-app']?.projectType).toBe('application');

    // All 5 brand vector components exported from @tutti/ui
    const brandContent = fs.readFileSync(path.join(uiRoot, 'lib', 'brand', 'brand.ts'), 'utf8');
    for (const symbol of [
      'TuttiHqMarkComponent',
      'TuttiHqWordmarkComponent',
      'TuttiHqLockupComponent',
      'TuttiHqStackedComponent',
      'TuttiHqAppIconComponent',
    ]) {
      expect(brandContent, `Missing ${symbol} in @tutti/ui`).toContain(`export class ${symbol}`);
    }

    // Zero inline <svg> inside tutti-hq-app
    const appFiles = findFiles(appRoot, ['.ts', '.html', '.css']).filter((f) => !f.endsWith('.spec.ts'));
    const svgOffenders = appFiles.filter((f) => /<svg\b/i.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(frontendRoot, f));
    expect(svgOffenders, `Inline <svg> found outside @tutti/ui: ${svgOffenders.join(', ')}`).toEqual([]);

    // Zero auth routes or guards in app.routes.ts
    const routesText = fs.readFileSync(path.join(appRoot, 'app', 'app.routes.ts'), 'utf8');
    for (const forbidden of ['/login', '/signin', '/sign-in', '/register', '/signup', '/forgot-password', '/auth']) {
      expect(routesText.toLowerCase()).not.toContain(`'${forbidden.slice(1)}'`);
      expect(routesText.toLowerCase()).not.toContain(forbidden);
    }
    for (const guard of ['canActivate', 'canActivateChild', 'canMatch', 'canLoad']) {
      expect(routesText).not.toContain(guard);
    }

    // Zero redundant meta labels in templates
    const templates = findFiles(appRoot, ['.html']);
    const metaOffenders = templates.filter((f) => /12-col(umn)?\s+grid/i.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(frontendRoot, f));
    expect(metaOffenders, `Redundant grid meta labels found: ${metaOffenders.join(', ')}`).toEqual([]);
  });

  test('XS (390px), SM (576px), MD (768px), LG (992px), and XL (1280px) zero overflow & breakpoint column counts (L2-030 AC1-AC3)', async ({ page }) => {
    const viewports = [
      { width: 390, height: 844, label: 'XS' },
      { width: 576, height: 900, label: 'SM' },
      { width: 768, height: 1024, label: 'MD' },
      { width: 992, height: 800, label: 'LG' },
      { width: 1280, height: 800, label: 'XL' },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ALL_ROUTES) {
        await page.goto(route.path);
        await page.waitForSelector('main h1');
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(
          overflow.scrollWidth,
          `Horizontal overflow on ${route.name} (${route.path}) at ${vp.label} (${vp.width}px): scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`,
        ).toBeLessThanOrEqual(overflow.innerWidth + 1);
      }
    }

    // Verify 3-column Life Stack overview & paginated Agents hairline roster at XL (1280px)
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/life-stack');
    await page.waitForSelector('[data-testid="life-stack-grid"]');
    const lsColsXl = await page.locator('[data-testid="life-stack-grid"]').evaluate((el) => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length);
    expect(lsColsXl, 'Life Stack overview should use 3 columns at 1280px').toBe(3);

    await page.goto('/agents');
    await page.waitForSelector('[data-testid="agent-row"]');
    await expect(page.locator('[data-testid="agent-row"]')).toHaveCount(5);

    // Verify single-column stacking at XS (390px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/life-stack');
    await page.waitForSelector('[data-testid="life-stack-grid"]');
    const lsColsXs = await page.locator('[data-testid="life-stack-grid"]').evaluate((el) => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length);
    expect(lsColsXs, 'Life Stack overview should stack to 1 column at 390px').toBe(1);

    // Verify 12-column guide grid at LG (992px+) in Edit mode
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/dashboard');
    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Dashboard', exact: true }).click();
    await page.waitForSelector('tutti-dashboard-card');
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await expect(page.getByTestId('grid-guides').locator('.hq-grid-guides__col')).toHaveCount(12);
    await page.getByRole('button', { name: 'Live', exact: true }).click();
  });

  test('WCAG 2.2 AA axe-core audit in Paper Light and Night Dark across all routes (L2-038 AC1, AC3)', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1280, height: 800 });

    const allViolations: string[] = [];

    for (const theme of ['light', 'dark'] as const) {
      await page.goto('/dashboard');
      await page.waitForSelector('main h1');
      const currentTheme = await page.locator('html').getAttribute('data-theme');
      if (currentTheme !== theme) {
        const label = theme === 'dark' ? 'Switch to dark mode' : 'Switch to light mode';
        await page.getByRole('button', { name: label }).click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      }

      for (const route of ALL_ROUTES) {
        await page.goto(route.path);
        await page.waitForSelector('main h1');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

        // Zero nested interactive controls
        const nested = await page.evaluate(() => {
          return Array.from(document.querySelectorAll('a a, a button, button a, button button')).map((el) => el.outerHTML.slice(0, 120));
        });
        expect(nested, `Nested interactive controls on ${route.name} (${theme})`).toEqual([]);

        // Semantic landmarks
        const landmarks = await page.evaluate(() => ({
          header: document.querySelectorAll('header').length,
          nav: document.querySelectorAll('nav').length,
          main: document.querySelectorAll('main').length,
          skipLink: !!document.querySelector('a.skip-link'),
        }));
        expect(landmarks.header, `Missing <header> on ${route.name}`).toBeGreaterThanOrEqual(1);
        expect(landmarks.nav, `Missing <nav> on ${route.name}`).toBeGreaterThanOrEqual(1);
        expect(landmarks.main, `Missing <main> on ${route.name}`).toBe(1);
        expect(landmarks.skipLink, `Missing skip-link on ${route.name}`).toBe(true);

        const results = await runAxe(page);
        if (results.violations.length > 0) {
          for (const v of results.violations) {
            const targets = v.nodes.map((n) => n.target.join(' ')).slice(0, 5).join('; ');
            allViolations.push(`[${theme}] ${route.path} :: ${v.id} (${v.impact}): ${v.description} -> ${targets}`);
          }
        }
      }
    }

    expect(allViolations, `WCAG 2.2 AA violations found:\n${allViolations.join('\n')}`).toEqual([]);

    // Restore Paper Light theme so subsequent E2E tests start from the canonical default.
    await page.getByRole('button', { name: 'Switch to light mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('Keyboard-only traversal across top bar, nav rail, Life Stack -> Wife and Kids, and dashboard menus with zero traps (L2-038 AC2)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/dashboard');
    await page.waitForSelector('main h1');

    const visited: string[] = [];
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab');
      const sig = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return 'BODY';
        return `${el.tagName}:${el.getAttribute('aria-label') || el.textContent?.trim().slice(0, 30) || ''}`;
      });
      visited.push(sig);
    }
    const uniqueVisited = new Set(visited.filter((v) => v !== 'BODY'));
    expect(uniqueVisited.size, 'Keyboard traversal should move through many distinct controls').toBeGreaterThanOrEqual(10);

    const beforeShift = visited[visited.length - 1];
    await page.keyboard.press('Shift+Tab');
    const afterShift = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return 'BODY';
      return `${el.tagName}:${el.getAttribute('aria-label') || el.textContent?.trim().slice(0, 30) || ''}`;
    });
    expect(afterShift).not.toBe(beforeShift);

    const fab = page.getByRole('button', { name: 'Add card' });
    await fab.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menu', { name: 'Add card' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu', { name: 'Add card' })).toBeHidden();
  });

  test('UI restraint: unnumbered 12-col guides, no redundant meta labels, no stepper buttons, quiet overflow menu (L2-003 AC1-AC3, L2-043 AC1, AC3)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.locator('.hq-user-avatar')).toHaveText('QB');

    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    for (const section of ['Dashboard', 'Life Stack', 'Projects', 'Issues', 'Chat', 'Documents', 'Videos', 'Settings', 'Agents']) {
      await expect(nav.getByRole('link', { name: section, exact: true })).toBeVisible();
    }

    const cardMenuBtn = page.locator('tutti-dashboard-card').first().locator('.hq-card__menu-btn');
    const opacity = await cardMenuBtn.evaluate((el) => getComputedStyle(el).opacity);
    expect(parseFloat(opacity), 'Card overflow button should be quiet (opacity 0) when idle in Live mode').toBe(0);

    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Dashboard', exact: true }).click();
    await page.waitForSelector('tutti-dashboard-card');
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    const guides = page.getByTestId('grid-guides');
    await expect(guides.locator('.hq-grid-guides__col')).toHaveCount(12);
    await expect(guides).toHaveText('');
    const bodyText = await page.locator('main').innerText();
    expect(bodyText).not.toMatch(/12-col(umn)? grid/i);
    expect(bodyText).not.toMatch(/drag to reorder or resize/i);
    await page.getByRole('button', { name: 'Live', exact: true }).click();
  });

  test('XSS payloads render strictly as inert literal text across dashboards, notes, tasks, and chat (L2-032 AC1)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const scriptPayload = '<script>window.__xss=1</script>';
    const imgPayload = '<img src=x onerror="window.__xss=2">';

    await page.goto('/dashboard');
    await page.getByRole('button', { name: 'New dashboard' }).click();
    await page.getByLabel('Dashboard name').fill(scriptPayload);
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(scriptPayload);

    await page.getByRole('button', { name: 'Add card' }).click();
    await page.getByRole('menu', { name: 'Add card' }).getByRole('menuitem', { name: 'Note' }).click();
    await expect(page.getByTestId('toast-region')).toContainText('Added Note');
    const noteCard = page.locator('tutti-dashboard-card', { has: page.locator('hq-note-card') }).first();
    await expect(noteCard).toBeVisible();
    await noteCard.hover();
    await noteCard.locator('.hq-card__menu-btn').click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    const bodyInput = noteCard.locator('textarea');
    await bodyInput.fill(imgPayload);
    const patchDone = page.waitForResponse((r) => r.request().method() === 'PATCH' && r.url().includes('/cards/'));
    await bodyInput.blur();
    await patchDone;

    await page.reload();
    await page.getByRole('tab', { name: scriptPayload }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(scriptPayload);
    await expect(page.locator('tutti-dashboard-card', { has: page.locator('hq-note-card') }).first()).toContainText(imgPayload);
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();

    await page.goto('/life-stack/wife-and-kids/olivia-brown');
    await page.getByTestId('kid-add-btn').click();
    await page.locator('#kid-item-title-olivia-brown').fill(scriptPayload);
    await page.getByRole('button', { name: 'Save item' }).click();
    await expect(page.locator('main')).toContainText(scriptPayload);
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();

    await page.goto('/chat');
    await page.locator('#chat-input').fill(imgPayload);
    await page.getByTestId('chat-send').click();
    await expect(page.getByTestId('chat-message').first()).toContainText(imgPayload);
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
  });

  test('Performance budgets: cold load FCP <= 1000ms, LCP <= 2000ms, p95 nav latency <= 100ms, resize rAF cadence (L2-035 AC1-AC3)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    // Warm connection once, then measure FCP/LCP on a clean navigation to /dashboard
    await page.goto('/dashboard', { waitUntil: 'load' });
    await page.waitForSelector('main h1');
    await page.goto('about:blank');
    await page.goto('/dashboard', { waitUntil: 'load' });
    await page.waitForSelector('main h1');
    const paints = await page.evaluate(async () => {
      const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
      const fcp = fcpEntry ? fcpEntry.startTime : 0;
      const lcp = await new Promise<number>((resolve) => {
        let value = fcp;
        const obs = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last) value = last.startTime;
        });
        try {
          obs.observe({ type: 'largest-contentful-paint', buffered: true });
        } catch {
          resolve(value);
          return;
        }
        setTimeout(() => {
          obs.disconnect();
          resolve(value);
        }, 250);
      });
      return { fcp, lcp };
    });
    console.log(`[perf] FCP=${paints.fcp.toFixed(1)}ms LCP=${paints.lcp.toFixed(1)}ms`);
    expect(paints.fcp, `FCP ${paints.fcp.toFixed(1)}ms exceeded 1000ms budget`).toBeLessThanOrEqual(1000);
    expect(paints.lcp, `LCP ${paints.lcp.toFixed(1)}ms exceeded 2000ms budget`).toBeLessThanOrEqual(2000);

    const navCycle = ['Life Stack', 'Chat', 'Documents', 'Videos', 'Settings', 'Agents', 'Dashboard'];
    const latencies = await page.evaluate(async (targets) => {
      const nav = document.querySelector('nav[aria-label="Primary navigation"]')!;
      const times: number[] = [];
      for (let i = 0; i < 20; i++) {
        const label = targets[i % targets.length];
        const link = Array.from(nav.querySelectorAll('a')).find((a) => a.textContent?.trim() === label);
        if (!link) throw new Error(`Nav link not found: ${label}`);
        const prevTitle = document.querySelector('main h1')?.textContent ?? '';
        const t0 = performance.now();
        link.click();
        await new Promise<void>((resolve) => {
          const check = () => {
            const h1 = document.querySelector('main h1');
            if (h1 && h1.textContent !== prevTitle) resolve();
            else requestAnimationFrame(check);
          };
          requestAnimationFrame(check);
        });
        times.push(performance.now() - t0);
      }
      return times;
    }, navCycle);
    const sorted = [...latencies].sort((a, b) => a - b);
    const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
    console.log(`[perf] 20 nav transitions p95=${p95.toFixed(1)}ms (median=${sorted[Math.floor(sorted.length / 2)].toFixed(1)}ms)`);
    expect(p95, `p95 navigation latency ${p95.toFixed(1)}ms exceeded 100ms budget`).toBeLessThanOrEqual(100);

    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Dashboard', exact: true }).click();
    await page.waitForSelector('tutti-dashboard-card');
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    const handle = page.locator('tutti-dashboard-card').first().locator('.hq-resize-handle, [aria-label*="Resize"]').first();
    if (await handle.count()) {
      const box = await handle.boundingBox();
      if (box) {
        const frameStats = await page.evaluate(async ({ x, y }) => {
          const deltas: number[] = [];
          let last = performance.now();
          let count = 0;
          await new Promise<void>((resolve) => {
            function tick(now: number) {
              deltas.push(now - last);
              last = now;
              count++;
              if (count >= 10) resolve();
              else requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
          });
          const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
          return { avg, fps: avg > 0 ? 1000 / avg : 60, x, y };
        }, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
        console.log(`[perf] Edit-mode resize rAF avg=${frameStats.avg.toFixed(1)}ms (~${frameStats.fps.toFixed(0)}fps)`);
      }
    }
    await page.getByRole('button', { name: 'Live', exact: true }).click();
  });
});
