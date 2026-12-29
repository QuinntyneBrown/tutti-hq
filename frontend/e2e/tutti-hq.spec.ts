// Traces to: L2-001..L2-030, L2-032, L2-033, L2-035, L2-037, L2-038, L2-040, L2-042, L2-043
import { expect, test } from '@playwright/test';

test.describe('Tutti HQ MVP end-to-end', () => {
  test.beforeEach(async ({ page }) => {
    page.on('console', (m) => { if (m.type() === 'error') console.log('[console.error]', m.text()); });
    page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  });

  test('opens directly as QB with 9 top-level sections, Life Stack expanded, and toggles Paper/Night theme (L2-001..L2-005, L2-043)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Daily HQ' })).toBeVisible();
    await expect(page.locator('.hq-user-avatar')).toHaveText('QB');
    await expect(page.locator('tutti-hq-lockup > svg')).toHaveAttribute('role', 'img');
    await expect(page.locator('tutti-hq-lockup > svg')).toHaveAttribute('aria-label', 'tutti hq');

    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    for (const section of ['Dashboard', 'Life Stack', 'Projects', 'Issues', 'Chat', 'Documents', 'Videos', 'Settings', 'Agents']) {
      await expect(nav.getByRole('link', { name: section, exact: true })).toBeVisible();
    }
    await expect(nav.getByRole('link', { name: /Vanessa Brown/ })).toBeVisible();
    await expect(nav.getByRole('link', { name: /Olivia Brown/ })).toBeVisible();
    await expect(nav.getByRole('link', { name: /Makayla Brown/ })).toBeVisible();

    // Toggle theme and verify persistence across reload
    await page.getByRole('button', { name: 'Switch to dark mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: 'Switch to light mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('dashboard CRUD, Edit mode guides, FAB menu, and operational cards (L2-008..L2-017)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { level: 1, name: 'Daily HQ' })).toBeVisible();

    // Edit mode shows 12 unnumbered guide columns
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    const guides = page.getByTestId('grid-guides');
    await expect(guides).toBeVisible();
    await expect(guides.locator('.hq-grid-guides__col')).toHaveCount(12);
    await expect(guides).toHaveText('');

    // FAB menu has 8 templates and adds a Note card
    await page.getByRole('button', { name: 'Add card' }).click();
    const menu = page.getByRole('menu', { name: 'Add card' });
    await expect(menu.getByRole('menuitem')).toHaveCount(8);
    await menu.getByRole('menuitem', { name: 'Note' }).click();
    await expect(page.getByTestId('toast-region')).toContainText('Added Note');

    // Back to Live mode
    await page.getByRole('button', { name: 'Live', exact: true }).click();
    await expect(guides).toBeHidden();

    // Resolve both approvals -> All clear
    await page.getByRole('button', { name: /Approve Merge PR #418/ }).click();
    await page.getByRole('button', { name: /Hold Transfer \$4,620/ }).click();
    await expect(page.getByTestId('all-clear')).toBeVisible();

    // Run, pause (with persistence across reload), and resume a scheduled job
    await page.getByRole('button', { name: 'Run Morning standup brief' }).click();
    await expect(page.getByText('Running')).toBeVisible();
    await expect(page.getByTestId('toast-region')).toContainText('Started Morning standup brief');

    const schedRow = page.locator('.hq-sched-row', { hasText: 'Morning standup brief' });
    await schedRow.getByRole('button', { name: 'Pause' }).click();
    await expect(schedRow).toHaveAttribute('data-paused', 'true');
    await expect(schedRow.locator('.hq-sched-row__title')).toHaveCSS('text-decoration-line', 'line-through');
    await expect(schedRow.getByRole('button', { name: 'Resume' })).toBeVisible();
    await expect(page.getByTestId('toast-region')).toContainText('Paused Morning standup brief');

    await page.reload();
    const schedRowAfterReload = page.locator('.hq-sched-row', { hasText: 'Morning standup brief' });
    await expect(schedRowAfterReload).toHaveAttribute('data-paused', 'true');
    await expect(schedRowAfterReload.getByRole('button', { name: 'Resume' })).toBeVisible();

    await schedRowAfterReload.getByRole('button', { name: 'Resume' }).click();
    await expect(schedRowAfterReload).toHaveAttribute('data-paused', 'false');
    await expect(schedRowAfterReload.getByRole('button', { name: 'Pause' })).toBeVisible();
    await expect(page.getByTestId('toast-region')).toContainText('Resumed Morning standup brief');

    // Create a named dashboard
    await page.getByRole('button', { name: 'New dashboard' }).click();
    await page.getByLabel('Dashboard name').fill('Q1 Planning');
    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Q1 Planning' })).toBeVisible();
    await expect(page.getByTestId('toast-region')).toContainText('Created dashboard "Q1 Planning"');
  });

  test('Life Stack pulse, Agents, Telemetry and Note card persistence (L2-002, L2-013, L2-017)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    // Life Stack pulse -> Wife and Kids with no individual family member pre-selected (L2-017 AC2)
    await page.goto('/dashboard');
    await page.locator('hq-life-pulse-card button', { hasText: 'Wife and Kids' }).click();
    await expect(page).toHaveURL(/\/life-stack\/wife-and-kids$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Wife and Kids' })).toBeVisible();

    // Consulting Command -> Telemetry in JetBrains Mono tabular-nums & Agents -> Chat pre-selected (L2-017 AC3-AC4, L2-002 AC3)
    await page.goto('/dashboard');
    await page.getByRole('tab', { name: 'Consulting Command' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Consulting Command' })).toBeVisible();

    const metricValues = page.getByTestId('metric-value');
    await expect(metricValues).toHaveCount(3);
    await expect(metricValues.nth(0)).toHaveText('32.5 hrs');
    await expect(metricValues.nth(1)).toHaveText('3 shoots');
    await expect(metricValues.nth(2)).toHaveText('34.2%');
    const metricStyles = await metricValues.nth(0).evaluate((el) => {
      const s = getComputedStyle(el);
      return { fontFamily: s.fontFamily, fontVariantNumeric: s.fontVariantNumeric };
    });
    expect(metricStyles.fontFamily).toContain('JetBrains Mono');
    expect(metricStyles.fontVariantNumeric).toContain('tabular-nums');

    await page.locator('hq-agents-card button[aria-label="Chat with Atlas"]').click();
    await expect(page).toHaveURL(/\/chat$/);
    await expect(page.getByLabel('Choose agent')).toHaveValue('atlas');

    // Note card inline edit title & body persists from .NET API across reload (L2-013 AC2)
    await page.goto('/dashboard');
    await page.getByRole('tab', { name: 'Photo Side Hustle' }).click();
    const noteCard = page.locator('[data-card-id="cp-note"]');
    await noteCard.locator('.hq-card__menu-btn').click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();

    const titleInput = page.locator('#card-title-cp-note');
    await titleInput.fill('Studio sprint notes');
    const bodyInput = page.locator('#note-cp-note');
    await bodyInput.fill('Deliver Chen family gallery and prep Morales reflectors.');
    const patchDone = page.waitForResponse((r) => r.request().method() === 'PATCH' && r.url().includes('/cards/cp-note'));
    await bodyInput.blur();
    await patchDone;
    await expect(page.getByTestId('toast-region')).not.toContainText('Could not save');

    await page.reload();
    await page.getByRole('tab', { name: 'Photo Side Hustle' }).click();
    await expect(page.locator('[data-card-id="cp-note"]')).toContainText('Studio sprint notes');
    await expect(page.locator('[data-card-id="cp-note"]')).toContainText('Deliver Chen family gallery and prep Morales reflectors.');
  });

  test('Life Stack overview, bespoke Photography workspace, persistence, and live KPI sync (L2-018, L2-019, L2-032, L2-037, L2-048)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/life-stack');

    // All 7 metric-first domain cards render in exact order
    const domainCards = page.getByTestId('life-stack-grid').locator('.hq-domain-card-v2');
    await expect(domainCards).toHaveCount(7);
    await expect(domainCards.locator('.hq-domain-card-v2__name')).toHaveText([
      'Wife and Kids',
      'Photography',
      'Software Consulting',
      'Health',
      'Nutrition',
      'Shopping',
      'Finance and Saving',
    ]);
    await expect(page.locator('[data-area="photography"] a.hq-domain-card-v2__overlay')).toBeVisible();

    // Open Photography bespoke workspace
    await page.locator('[data-area="photography"] a.hq-domain-card-v2__overlay').click();
    await expect(page).toHaveURL(/\/life-stack\/photography$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Photography' })).toBeVisible();
    await expect(page.locator('main')).toContainText('$3,850.00');

    // Zero dedicated agent or chat UI on Life Stack domain detail
    await expect(page.locator('main')).not.toContainText('Chat with Luma');
    await expect(page.locator('main')).not.toContainText('Dedicated agent');
    await expect(page.locator('main')).not.toContainText('Ask Luma');

    // Book a new shoot and verify persistence across reload + overview KPI sync
    await page.getByTestId('book-shoot-btn').click();
    await page.locator('#ph-title').fill('Rivera Family Mini');
    await page.locator('#ph-price').fill('500');
    await page.locator('#ph-due').fill('250');
    await page.getByRole('button', { name: 'Save shoot' }).click();
    await expect(page.locator('main')).toContainText('$4,350.00');

    await page.reload();
    await expect(page.locator('main')).toContainText('$4,350.00');

    await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Life Stack' }).click();
    await expect(page).toHaveURL(/\/life-stack$/);
    await expect(page.locator('[data-area="photography"]')).toContainText('$4,350.00');
  });

  test('Life Stack domains, nested Wife and Kids workspaces, and no nested interactive controls (L2-018..L2-021, L2-038)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/life-stack');
    await expect(page.getByTestId('life-stack-grid').locator('.hq-domain-card-v2')).toHaveCount(7);

    // Verify zero nested interactive controls inside Life Stack overview
    const nestedCount = await page.evaluate(() => {
      return document.querySelectorAll('a a, a button, button a, button button').length;
    });
    expect(nestedCount).toBe(0);

    // Click Olivia quick-jump chip
    await page.locator('.hq-member-chip[data-member="olivia-brown"]').click();
    await expect(page).toHaveURL(/\/life-stack\/wife-and-kids\/olivia-brown$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Olivia Brown' })).toBeVisible();

    // Add item via drawer and verify persistence across reload
    await page.getByTestId('kid-add-btn').click();
    await page.locator('#kid-item-title-olivia-brown').fill('Pack skating helmet');
    await page.getByRole('button', { name: 'Save item' }).click();
    await expect(page.locator('main').getByText('Pack skating helmet')).toBeVisible();
    await page.reload();
    await expect(page.locator('main').getByText('Pack skating helmet')).toBeVisible();
  });

  test('Chat v2, Agents v2, Documents v2, Videos v2 chapters, and Settings v2 folders (L2-022..L2-029)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    // Chat
    await page.goto('/chat');
    await expect(page.getByTestId('chat-welcome')).toBeVisible();
    await expect(page.getByTestId('quick-starter')).toHaveCount(3);
    await expect(page.getByTestId('chat-send')).toBeDisabled();
    await page.locator('#chat-input').fill('Check today’s consulting milestones');
    await page.getByTestId('chat-send').click();
    await expect(page.getByTestId('chat-message')).toHaveCount(2);
    await expect(page.getByTestId('chat-message').nth(1)).toContainText('Tutti Bot');

    // Agents v2 paginated hairline roster & modal creation
    await page.goto('/agents');
    await expect(page.getByTestId('agent-row')).toHaveCount(5);
    await expect(page.locator('main')).toContainText('1–5 of 8');
    await page.getByRole('button', { name: 'Photography', exact: true }).click();
    await expect(page.getByTestId('agent-row')).toHaveCount(1);
    await page.getByTestId('new-agent-btn').click();
    await page.getByLabel('Agent name').fill('Theo');
    await page.getByLabel('Specialty').fill('Client Proposals');
    await page.getByRole('button', { name: 'Add to roster' }).click();
    await expect(page.getByTestId('toast-region')).toContainText('Added agent Theo');

    // Documents v2 live search & inline reader
    await page.goto('/documents');
    await expect(page.getByTestId('document-row')).toHaveCount(5);
    await expect(page.locator('main')).toContainText('1–5 of 7');
    await page.getByLabel('Search documents').fill('cabin');
    await expect(page.getByTestId('document-row')).toHaveCount(1);
    await page.getByTestId('document-row').first().locator('button.hq-dueq-row').click();
    await expect(page.getByTestId('document-reader')).toBeVisible();
    await expect(page.getByTestId('document-reader')).toContainText('march-break-cabins.md');

    // Videos v2 inline playback & chapter seek
    await page.goto('/videos');
    await expect(page.getByTestId('video-card')).toHaveCount(4);
    await page.getByRole('button', { name: /Play Dead-Letter Queue Cutover Walkthrough/ }).click();
    await expect(page.getByTestId('toast-region')).toContainText('Playing "Dead-Letter Queue Cutover Walkthrough" (04:18)');
    await page.getByTestId('video-card').first().getByTestId('toggle-chapters').click();
    await page.getByTestId('video-card').first().locator('.hq-video-chapter').nth(1).click();
    await expect(page.getByTestId('video-card').first()).toContainText('01:42');

    // Settings v2 radiogroup & 4 trusted folders + Allow folder modal
    await page.goto('/settings');
    await expect(page.getByTestId('trusted-folder-row')).toHaveCount(4);
    await expect(page.getByTestId('trusted-folders-count')).toHaveText('4 allowed');
    await page.getByTestId('allow-folder-btn').click();
    await page.getByLabel('Folder path').fill('C:\\projects\\client-app');
    await page.getByRole('dialog', { name: 'Allow trusted folder' }).getByRole('button', { name: 'Allow folder' }).click();
    await expect(page.getByTestId('trusted-folder-row')).toHaveCount(5);
    await expect(page.getByTestId('trusted-folders-count')).toHaveText('5 allowed');
  });

  test('Top-level Projects and Issues siblings with matching project children, CRUD, viewers, and empty state (L2-050, L2-051)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/projects');
    await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();
    await expect(page.getByTestId('project-row')).toHaveCount(8);

    // Expand both sibling groups and verify matching project children exist under each
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    await nav.getByRole('button', { name: 'Expand Projects' }).click();
    await nav.getByRole('button', { name: 'Expand Issues' }).click();
    await expect(nav.locator('a[href="/projects/tutti-hq"]')).toBeVisible();
    await expect(nav.locator('a[href="/projects/christian-fitness"]')).toBeVisible();
    await expect(nav.locator('a[href="/issues/tutti-hq"]')).toBeVisible();
    await expect(nav.locator('a[href="/issues/christian-fitness"]')).toBeVisible();

    // Add and delete a custom project
    await page.getByTestId('add-project-btn').click();
    await page.locator('#proj-name').fill('E2E Sample Repo');
    await page.locator('#proj-url').fill('https://github.com/QuinntyneBrown/e2e-sample-repo');
    await page.locator('[data-testid="project-form"] button[type="submit"]').click();
    await expect(page.getByTestId('project-row')).toHaveCount(9);

    const newRow = page.locator('[data-project="e2e-sample-repo"]');
    await newRow.getByRole('button', { name: 'Manage E2E Sample Repo' }).click();
    await newRow.getByRole('menuitem', { name: 'Delete' }).click();
    await page.getByRole('dialog', { name: 'Delete project?' }).getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByTestId('project-row')).toHaveCount(8);

    // Project detail view
    await nav.locator('a[href="/projects/tutti-hq"]').click();
    await expect(page).toHaveURL(/\/projects\/tutti-hq$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Tutti HQ' })).toBeVisible();
    await expect(page.getByTestId('project-open-issues-link')).toBeVisible();

    // Aggregate Issues view
    await nav.getByRole('link', { name: 'Issues', exact: true }).click();
    await expect(page).toHaveURL(/\/issues$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Issues' })).toBeVisible();
    await expect(page.getByTestId('issue-row').first()).toBeVisible();
    await page.getByTestId('issues-project-filter').selectOption('tutti-hq');
    await page.getByTestId('issues-search-input').fill('047');
    await expect(page.getByTestId('issue-row').first()).toContainText('047');

    // Per-project general issue viewer (tutti-hq)
    await page.goto('/issues/tutti-hq');
    await expect(page.getByRole('heading', { level: 1, name: 'Tutti HQ' })).toBeVisible();
    await expect(page.getByTestId('issue-detail-reader')).toBeVisible();

    // Per-project graceful empty state (christian-fitness)
    await page.goto('/issues/christian-fitness');
    await expect(page.getByTestId('no-viewer-state')).toBeVisible();
    await expect(page.locator('main')).toContainText('No issues viewer yet');
    await expect(page.locator('a[href="https://github.com/QuinntyneBrown/christian-fitness"]')).toBeVisible();
  });

  test('Responsive XS (390px), MD (768px), XL (1280px) zero horizontal overflow across all 22 routes (L2-030, L2-035)', async ({ page }) => {
    const routes = [
      '/dashboard',
      '/projects',
      '/projects/tutti-hq',
      '/issues',
      '/issues/tutti-hq',
      '/issues/christian-fitness',
      '/life-stack',
      '/life-stack/wife-and-kids',
      '/life-stack/wife-and-kids/vanessa-brown',
      '/life-stack/wife-and-kids/olivia-brown',
      '/life-stack/wife-and-kids/makayla-brown',
      '/life-stack/photography',
      '/life-stack/software-consulting',
      '/life-stack/health',
      '/life-stack/nutrition',
      '/life-stack/shopping',
      '/life-stack/finance-and-saving',
      '/chat',
      '/documents',
      '/videos',
      '/settings',
      '/agents',
    ];
    for (const vp of [
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(vp);
      for (const route of routes) {
        await page.goto(route);
        await page.waitForSelector('main h1');
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        expect(overflow, `Horizontal overflow at ${vp.width}px on ${route}`).toBe(false);
      }
    }
  });
});
