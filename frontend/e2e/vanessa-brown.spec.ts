// Traces to: L2-020, L2-021, L2-044, L2-045
import { expect, test } from '@playwright/test';

test.describe('Slice 027 — Vanessa Brown DueQ Ledger and Family Outings E2E', () => {
  test('renders seeded DueQ balance, persists mutations across reload, syncs Wife and Kids card, and persists saved Oggio outings', async ({
    page,
  }) => {
    await page.goto('/life-stack/wife-and-kids');
    await expect(page.getByTestId('vanessa-balance')).toHaveText('$528.00');

    await page.locator('[data-member="vanessa-brown"]').click();
    await page.waitForURL('**/life-stack/wife-and-kids/vanessa-brown');

    await expect(page.getByRole('heading', { level: 1, name: 'Vanessa Brown' })).toBeVisible();
    await expect(page.getByTestId('dueq-balance')).toHaveText('$528.00');
    await expect(page.getByTestId('dueq-breakdown')).toContainText('+$428.00 50/50 bills · +$200.00 lent · −$100.00 paid');
    await expect(page.getByTestId('dueq-range')).toHaveText('1–5 of 13');
    await expect(page.getByText('Active priorities')).toHaveCount(0);
    await expect(page.getByText('Next milestone')).toHaveCount(0);

    // Add a $84 50/50 bill -> +$42 => $570.00
    await page.getByTestId('dueq-open-bill').click();
    await page.getByRole('button', { name: 'Save bill' }).click();
    await expect(page.getByTestId('dueq-balance')).toHaveText('$570.00');

    // Record a $70 payment -> -$70 => $500.00
    await page.getByTestId('dueq-open-payment').click();
    await page.getByLabel('Amount received ($)').fill('70');
    await page.getByRole('button', { name: 'Save payment' }).click();
    await expect(page.getByTestId('dueq-balance')).toHaveText('$500.00');

    // Switch to Auto-debits and log $0 free promo for Swimming
    await page.getByTestId('dueq-filter-recurring').click();
    await page.getByTestId('dueq-rule-rule-swim').click();
    await page.getByTestId('dueq-log-rule-swim').click();
    await expect(page.getByTestId('dueq-balance')).toHaveText('$500.00');

    // Expand an Oggio outing and Save it
    await page.getByTestId('oggio-row-og-brickworks').click();
    await page.getByTestId('oggio-save-og-brickworks').click();
    await expect(page.getByTestId('oggio-save-og-brickworks')).toContainText('Saved');

    // Switch to 7 days and Search tabs
    await page.getByTestId('oggio-tab-ahead').click();
    await expect(page.getByText('Evening at home after Swimming')).toBeVisible();
    await page.getByTestId('oggio-tab-browse').click();
    await page.getByTestId('oggio-search').fill('dinosaur');
    await expect(page.getByText('Earth & Dinosaur Discovery Lab')).toBeVisible();

    // Reload and verify SQLite persistence
    await page.reload();
    await expect(page.getByTestId('dueq-balance')).toHaveText('$500.00');
    await expect(page.getByTestId('dueq-range')).toHaveText('1–5 of 16');
    await page.getByTestId('oggio-row-og-brickworks').click();
    await expect(page.getByTestId('oggio-save-og-brickworks')).toContainText('Saved');

    // Breadcrumb back to Wife and Kids shows synced live $500.00 balance
    await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Wife and Kids' }).click();
    await expect(page.getByTestId('vanessa-balance')).toHaveText('$500.00');
  });
});
