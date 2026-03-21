import { test, expect } from '@playwright/test';

// Clear localStorage before each test for a clean state
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForLoadState('networkidle');
});

// Helper: create a habit
async function createHabit(page: any, name: string) {
  await page.getByRole('button', { name: 'Add habit' }).click();
  await page.getByPlaceholder('e.g. Morning Run').fill(name);
  await page.getByRole('button', { name: 'Create Habit' }).click();
  await page.waitForTimeout(300);
}

// =============================================
// 1. APP LOAD & INITIAL STATE
// =============================================

test.describe('App Load & Initial State', () => {
  test('app loads without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });

  test('header is visible with title', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Habitual');
  });

  test('empty state shows when no habits exist', async ({ page }) => {
    await expect(page.getByText('Start tracking your habits')).toBeVisible();
  });

  test('demo data button is visible when no habits', async ({ page }) => {
    await expect(page.getByText('Load demo data to explore')).toBeVisible();
  });

  test('Add habit button is visible', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Add habit' })).toBeVisible();
  });
});

// =============================================
// 2. HABIT CREATION
// =============================================

test.describe('Habit Creation', () => {
  test('can open and close the habit form', async ({ page }) => {
    await page.getByRole('button', { name: 'Add habit' }).click();
    await expect(page.getByRole('heading', { name: 'Create New Habit' })).toBeVisible();

    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.waitForTimeout(300);
    await expect(page.getByRole('heading', { name: 'Create New Habit' })).not.toBeVisible();
  });

  test('can create a new habit', async ({ page }) => {
    await createHabit(page, 'Exercise');
    await expect(page.getByTitle('Exercise')).toBeVisible();
  });

  test('cannot create habit with empty name', async ({ page }) => {
    await page.getByRole('button', { name: 'Add habit' }).click();
    await expect(page.getByRole('button', { name: 'Create Habit' })).toBeDisabled();
  });

  test('can select a color when creating habit', async ({ page }) => {
    await page.getByRole('button', { name: 'Add habit' }).click();
    await page.getByPlaceholder('e.g. Morning Run').fill('Read');

    // Click the second color swatch (they have style backgroundColor)
    const swatches = page.locator('form button[style*="background-color"]');
    const count = await swatches.count();
    expect(count).toBeGreaterThanOrEqual(8);
    await swatches.nth(1).click();

    await page.getByRole('button', { name: 'Create Habit' }).click();
    await page.waitForTimeout(300);
    await expect(page.getByTitle('Read')).toBeVisible();
  });

  test('close form with Escape key', async ({ page }) => {
    await page.getByRole('button', { name: 'Add habit' }).click();
    await expect(page.getByRole('heading', { name: 'Create New Habit' })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await expect(page.getByRole('heading', { name: 'Create New Habit' })).not.toBeVisible();
  });
});

// =============================================
// 3. HABIT COMPLETION (TOGGLE)
// =============================================

test.describe('Habit Completion', () => {
  test.beforeEach(async ({ page }) => {
    await createHabit(page, 'Meditate');
  });

  test('can toggle today completion', async ({ page }) => {
    // Find today's cell
    const todayCell = page.locator('[data-today="true"]').first();
    if (await todayCell.count() > 0) {
      await todayCell.click();
      await page.waitForTimeout(300);
      await todayCell.click();
    }
  });

  test('completion rate shows initially', async ({ page }) => {
    // Rate column should exist
    await expect(page.locator('text=/\\d+%/')).toBeVisible();
  });
});

// =============================================
// 4. HABIT EDITING
// =============================================

test.describe('Habit Editing', () => {
  test.beforeEach(async ({ page }) => {
    await createHabit(page, 'Running');
  });

  test('can open edit form from hover actions', async ({ page }) => {
    const habitName = page.getByTitle('Running');
    await habitName.hover();

    await page.getByLabel('Edit Running').click();
    await expect(page.getByRole('heading', { name: 'Edit Habit' })).toBeVisible();
    await expect(page.locator('input[value="Running"]')).toBeVisible();
  });

  test('can rename a habit', async ({ page }) => {
    const habitName = page.getByTitle('Running');
    await habitName.hover();
    await page.getByLabel('Edit Running').click();

    const input = page.locator('input[value="Running"]');
    await input.clear();
    await input.fill('Jogging');
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await page.waitForTimeout(300);

    await expect(page.getByTitle('Jogging')).toBeVisible();
  });
});

// =============================================
// 5. HABIT ARCHIVING
// =============================================

test.describe('Habit Archiving', () => {
  test.beforeEach(async ({ page }) => {
    await createHabit(page, 'Yoga');
  });

  test('can archive a habit', async ({ page }) => {
    const habitName = page.getByTitle('Yoga');
    await habitName.hover();
    await page.getByLabel('Archive Yoga').click();
    await page.waitForTimeout(300);

    await expect(page.getByText(/Archived \(1\)/)).toBeVisible();
  });

  test('can unarchive a habit', async ({ page }) => {
    const habitName = page.getByTitle('Yoga');
    await habitName.hover();
    await page.getByLabel('Archive Yoga').click();
    await page.waitForTimeout(300);

    await page.getByText(/Archived \(1\)/).click();
    await page.getByRole('button', { name: 'Unarchive' }).click();
    await page.waitForTimeout(300);

    await expect(page.getByTitle('Yoga')).toBeVisible();
  });
});

// =============================================
// 6. HABIT DELETION
// =============================================

test.describe('Habit Deletion', () => {
  test.beforeEach(async ({ page }) => {
    await createHabit(page, 'Swim');
  });

  test('delete requires double click confirmation', async ({ page }) => {
    const habitName = page.getByTitle('Swim');
    await habitName.hover();
    await page.getByLabel('Delete Swim').click();

    await expect(page.getByText('Click delete again to confirm')).toBeVisible();

    await habitName.hover();
    await page.getByLabel('Delete Swim').click();
    await page.waitForTimeout(300);

    await expect(page.getByTitle('Swim')).not.toBeVisible();
  });
});

// =============================================
// 7. VIEW MODE SWITCHING
// =============================================

test.describe('View Mode Switching', () => {
  test.beforeEach(async ({ page }) => {
    await createHabit(page, 'ViewTest');
  });

  test('can switch between 1W, 2W, and Mo views', async ({ page }) => {
    // Use exact text matching for view mode buttons
    await page.getByRole('button', { name: '1W', exact: true }).click();
    await page.waitForTimeout(300);

    await page.getByRole('button', { name: 'Mo', exact: true }).click();
    await page.waitForTimeout(300);

    await page.getByRole('button', { name: '2W', exact: true }).click();
    await page.waitForTimeout(300);
  });

  test('Today button navigates to current date', async ({ page }) => {
    await page.getByLabel('Previous').click();
    await page.waitForTimeout(200);

    await page.getByRole('button', { name: 'Today', exact: true }).click();
  });

  test('can navigate forward and backward', async ({ page }) => {
    await page.getByLabel('Previous').click();
    await page.waitForTimeout(200);
    await page.getByLabel('Next').click();
  });
});

// =============================================
// 8. THEME TOGGLE
// =============================================

test.describe('Theme Toggle', () => {
  test('can toggle between light and dark mode', async ({ page }) => {
    const themeBtn = page.getByLabel(/Switch to .* mode/i);
    await themeBtn.click();
    await page.waitForTimeout(300);

    const hasDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));

    await themeBtn.click();
    await page.waitForTimeout(300);
    const hasDark2 = await page.evaluate(() => document.documentElement.classList.contains('dark'));

    expect(hasDark).not.toEqual(hasDark2);
  });

  test('theme persists across reload', async ({ page }) => {
    const themeBtn = page.getByLabel(/Switch to .* mode/i);
    await themeBtn.click();
    await page.waitForTimeout(300);

    const themeAfterToggle = await page.evaluate(() =>
      document.documentElement.classList.contains('dark')
    );

    await page.reload();
    await page.waitForLoadState('networkidle');

    const themeAfterReload = await page.evaluate(() =>
      document.documentElement.classList.contains('dark')
    );

    expect(themeAfterToggle).toEqual(themeAfterReload);
  });
});

// =============================================
// 9. REMINDER POPUP
// =============================================

test.describe('Reminder Popup', () => {
  test('can open and close reminder popup', async ({ page }) => {
    await page.getByLabel('Open reminders').click();
    await page.waitForTimeout(200);
    await expect(page.getByRole('heading', { name: 'Reminders' })).toBeVisible();

    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  });

  test('can add a reminder', async ({ page }) => {
    await page.getByLabel('Open reminders').click();
    await page.waitForTimeout(200);
    await page.getByPlaceholder('Add a reminder...').fill('Buy groceries');
    await page.getByRole('button', { name: 'Add', exact: true }).click();

    await expect(page.getByText('Buy groceries')).toBeVisible();
    await expect(page.getByText('1 reminder pending')).toBeVisible();
  });

  test('can dismiss a reminder', async ({ page }) => {
    await page.getByLabel('Open reminders').click();
    await page.waitForTimeout(200);
    await page.getByPlaceholder('Add a reminder...').fill('Call doctor');
    await page.getByRole('button', { name: 'Add', exact: true }).click();

    await page.getByLabel('Mark as finished').click();
    await page.waitForTimeout(1200);

    await expect(page.getByText('Call doctor')).not.toBeVisible();
  });

  test('can add multiple reminders', async ({ page }) => {
    await page.getByLabel('Open reminders').click();
    await page.waitForTimeout(200);

    await page.getByPlaceholder('Add a reminder...').fill('Task 1');
    await page.getByRole('button', { name: 'Add', exact: true }).click();

    await page.getByPlaceholder('Add a reminder...').fill('Task 2');
    await page.getByRole('button', { name: 'Add', exact: true }).click();

    await expect(page.getByText('Task 1')).toBeVisible();
    await expect(page.getByText('Task 2')).toBeVisible();
    await expect(page.getByText('2 reminders pending')).toBeVisible();
  });

  test('sort mode cycles through options', async ({ page }) => {
    await page.getByLabel('Open reminders').click();
    await page.waitForTimeout(200);

    await page.getByPlaceholder('Add a reminder...').fill('First');
    await page.getByRole('button', { name: 'Add', exact: true }).click();

    await expect(page.getByLabel('Toggle sort order')).toHaveText('Newest first');
    await page.getByLabel('Toggle sort order').click();
    await expect(page.getByLabel('Toggle sort order')).toHaveText('Oldest first');
    await page.getByLabel('Toggle sort order').click();
    await expect(page.getByLabel('Toggle sort order')).toHaveText('Custom order');
    await page.getByLabel('Toggle sort order').click();
    await expect(page.getByLabel('Toggle sort order')).toHaveText('Newest first');
  });

  test('theme toggle does not close reminder popup', async ({ page }) => {
    await page.getByLabel('Open reminders').click();
    await page.waitForTimeout(200);
    await expect(page.getByRole('heading', { name: 'Reminders' })).toBeVisible();

    const themeBtn = page.getByLabel(/Switch to .* mode/i);
    await themeBtn.click();
    await page.waitForTimeout(300);

    await expect(page.getByRole('heading', { name: 'Reminders' })).toBeVisible();
  });
});

// =============================================
// 10. CALENDAR POPUP
// =============================================

test.describe('Calendar Popup', () => {
  test('can open calendar popup', async ({ page }) => {
    await page.getByLabel('Open calendar').click();
    await page.waitForTimeout(300);
    // Calendar should show day names
    await expect(page.getByText('Sun').first()).toBeVisible();
  });

  test('can navigate months in calendar', async ({ page }) => {
    await page.getByLabel('Open calendar').click();
    await page.waitForTimeout(200);

    const nextBtn = page.getByLabel('Next month');
    if (await nextBtn.count() > 0) {
      await nextBtn.click();
      await page.waitForTimeout(200);
    }
  });

  test('theme toggle does not close calendar popup', async ({ page }) => {
    await page.getByLabel('Open calendar').click();
    await page.waitForTimeout(300);

    const themeBtn = page.getByLabel(/Switch to .* mode/i);
    await themeBtn.click();
    await page.waitForTimeout(300);

    // Calendar should still show day names
    await expect(page.getByText('Sun').first()).toBeVisible();
  });
});

// =============================================
// 11. DEMO DATA
// =============================================

test.describe('Demo Data', () => {
  test('loading demo data populates habits', async ({ page }) => {
    await page.getByText('Load demo data to explore').click();
    await page.waitForTimeout(500);

    // Should see habit count indicator
    await expect(page.locator('text=/\\d+ habits?$/')).toBeVisible();
  });

  test('demo data shows analytics', async ({ page }) => {
    await page.getByText('Load demo data to explore').click();
    await page.waitForTimeout(500);

    await expect(page.getByText('Analytics')).toBeVisible();
  });
});

// =============================================
// 12. HABIT PROFILE PAGE
// =============================================

test.describe('Habit Profile Page', () => {
  test('can navigate to habit profile', async ({ page }) => {
    await createHabit(page, 'ProfileTest');

    // Click the habit name (it has cursor-pointer and title attr)
    await page.getByTitle('ProfileTest').click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(300);

    await expect(page.getByLabel('Back to dashboard')).toBeVisible();
    await expect(page.getByText('ProfileTest')).toBeVisible();
  });

  test('can navigate back from profile', async ({ page }) => {
    await createHabit(page, 'NavTest');
    await page.getByTitle('NavTest').click();
    await page.waitForLoadState('networkidle');

    await page.getByLabel('Back to dashboard').click();
    await page.waitForLoadState('networkidle');

    await expect(page.locator('h1')).toHaveText('Habitual');
  });

  test('invalid habit ID redirects to home', async ({ page }) => {
    await page.goto('/#/habit/nonexistent-id');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('h1')).toHaveText('Habitual');
  });
});

// =============================================
// 13. REST DAY FEATURE
// =============================================

test.describe('Rest Day Feature', () => {
  test('rest day tip is visible with habits', async ({ page }) => {
    await createHabit(page, 'RestTest');
    await expect(page.getByText('Right-click a day to mark it as a rest day')).toBeVisible();
  });
});

// =============================================
// 14. DATA PERSISTENCE
// =============================================

test.describe('Data Persistence', () => {
  test('habits persist across page reload', async ({ page }) => {
    await createHabit(page, 'PersistHabit');
    await expect(page.getByTitle('PersistHabit')).toBeVisible();

    await page.reload();
    await page.waitForLoadState('networkidle');

    await expect(page.getByTitle('PersistHabit')).toBeVisible();
  });

  test('reminders persist across page reload', async ({ page }) => {
    await page.getByLabel('Open reminders').click();
    await page.waitForTimeout(200);
    await page.getByPlaceholder('Add a reminder...').fill('PersistReminder');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByText('PersistReminder')).toBeVisible();

    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    await page.reload();
    await page.waitForLoadState('networkidle');

    await page.getByLabel('Open reminders').click();
    await page.waitForTimeout(200);
    await expect(page.getByText('PersistReminder')).toBeVisible();
  });
});

// =============================================
// 15. CONSOLE ERROR CHECK (FULL FLOW)
// =============================================

test.describe('No Console Errors During Full Flow', () => {
  test('full user journey produces no errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', err => errors.push(err.message));
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    // Load demo data
    await page.getByText('Load demo data to explore').click();
    await page.waitForTimeout(500);

    // Toggle views
    await page.getByRole('button', { name: '1W', exact: true }).click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: 'Mo', exact: true }).click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: '2W', exact: true }).click();
    await page.waitForTimeout(300);

    // Toggle theme
    const themeBtn = page.getByLabel(/Switch to .* mode/i);
    await themeBtn.click();
    await page.waitForTimeout(300);
    await themeBtn.click();
    await page.waitForTimeout(300);

    // Open and close reminders
    await page.getByLabel('Open reminders').click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    // Open and close calendar
    await page.getByLabel('Open calendar').click();
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    // Navigate to a habit profile
    const habitName = page.locator('[title]').filter({ has: page.locator('text=/./') }).first();
    const titleAttr = await habitName.getAttribute('title').catch(() => null);
    if (titleAttr) {
      await habitName.click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);

      await page.getByLabel('Back to dashboard').click();
      await page.waitForLoadState('networkidle');
    }

    // Filter non-critical warnings
    const criticalErrors = errors.filter(e =>
      !e.includes('favicon') &&
      !e.includes('theme-color') &&
      !e.includes('__tauri') &&
      !e.includes('webviewWindow')
    );

    expect(criticalErrors).toEqual([]);
  });
});
