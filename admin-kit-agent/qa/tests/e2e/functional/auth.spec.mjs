// Flow: authentication samples. Empty submit shows a message and focuses the
// first invalid field; autocomplete attributes; OTP paste; resend timer.
import { test, expect } from '@playwright/test';
import { DESKTOP } from '../../../lib/config.mjs';
import { load, open } from '../../../lib/browser.mjs';

const FORMS = [
  { route: '/auth/sign-in', submit: /^sign in$/i, focus: /email/i },
  { route: '/auth/sign-up', submit: /create account/i, focus: /name/i },
  { route: '/auth/reset-password', submit: /send|reset/i, focus: /email/i },
  { route: '/auth/two-step-verification', submit: /confirm/i, focus: /Digit 1/ },
];

for (const f of FORMS) {
  test(`auth · ${f.route} · empty submit shows a message and focuses the first invalid field`, async ({ browser }) => {
    const { context, page, log } = await open(browser, DESKTOP);
    await load(page, f.route);
    const main = page.getByRole('main');
    const before = await main.innerText();
    await main.getByRole('button', { name: f.submit }).click();
    await expect(page.locator(':focus')).toHaveAccessibleName(f.focus);
    await expect(page).toHaveURL(new RegExp(f.route + '$'));
    // A message the user can read: an invalid field with a description, or an alert.
    // (text that was already there before the submit, such as a hint, does not count).
    const message = await main.evaluate((el, was) => {
      const invalid = el.querySelector('[aria-invalid="true"]');
      const owners = [invalid, invalid?.closest('[role="group"][aria-describedby]')].filter(Boolean);
      const ids = owners.flatMap((o) => (o.getAttribute('aria-describedby') || '').split(/\s+/)).filter(Boolean);
      const described = ids.map((id) => document.getElementById(id)?.innerText.trim()).filter((t) => t && !was.includes(t));
      const alerts = [...el.querySelectorAll('[role="alert"]')].map((a) => a.innerText.trim()).filter((t) => t && !was.includes(t));
      return [...described, ...alerts].join(' ');
    }, before);
    test.info().annotations.push({ type: 'observed', description: message });
    expect(message, 'visible validation message').not.toBe('');
    expect(log.pageErrors).toEqual([]);
    await context.close();
  });
}

test('auth · autocomplete attributes let a password manager fill the forms', async ({ browser }) => {
  const { context, page } = await open(browser, DESKTOP);
  const auto = (name) => page.getByRole('main').getByRole('textbox', { name, exact: true }).getAttribute('autocomplete');
  await load(page, '/auth/sign-in');
  expect(await page.getByRole('main').locator('input[type="email"]').getAttribute('autocomplete')).toBe('email');
  expect(await page.getByRole('main').locator('input[type="password"]').getAttribute('autocomplete')).toBe('current-password');
  await load(page, '/auth/sign-up');
  expect(await auto('Full name')).toBe('name');
  expect(await auto('Work email')).toBe('email');
  expect(await auto('Password')).toBe('new-password');
  expect(await auto('Confirm password')).toBe('new-password');
  await load(page, '/auth/reset-password');
  expect(await page.getByRole('main').locator('input[type="email"]').getAttribute('autocomplete')).toBe('email');
  await load(page, '/auth/two-step-verification');
  expect(await auto('Digit 1 of 6')).toBe('one-time-code');
  await context.close();
});

test('auth · pasting a 6-digit code fills the six boxes', async ({ browser }) => {
  const { context, page } = await open(browser, DESKTOP, { permissions: ['clipboard-read', 'clipboard-write'] });
  await load(page, '/auth/two-step-verification');
  await page.evaluate(() => navigator.clipboard.writeText('123456'));
  await page.getByRole('textbox', { name: 'Digit 1 of 6' }).click();
  await page.keyboard.press('ControlOrMeta+V');
  const boxes = page.getByRole('group', { name: 'Verification code' }).getByRole('textbox');
  await expect(boxes).toHaveCount(6);
  await expect.poll(() => boxes.evaluateAll((els) => els.map((e) => e.value).join(''))).toBe('123456');
  await context.close();
});

test('auth · the resend button counts down, becomes available and restarts', async ({ browser }) => {
  const { context, page } = await open(browser, DESKTOP);
  await page.clock.install();
  // The page's timers are under the test's control here, so load() (which waits on a page timer) is not used.
  await page.goto('/auth/two-step-verification', { waitUntil: 'load' });
  await page.waitForLoadState('networkidle');
  const main = page.getByRole('main');
  const waiting = main.getByRole('button', { name: /Resend code in \d+s/ });
  await expect(waiting).toBeDisabled();
  const first = Number((await waiting.innerText()).match(/(\d+)s/)[1]);
  await page.clock.runFor(1000);
  await expect.poll(async () => Number((await waiting.innerText()).match(/(\d+)s/)?.[1])).toBe(first - 1);
  await page.clock.runFor(31000);
  const resend = main.getByRole('button', { name: /^Resend code$/ });
  await expect(resend).toBeEnabled();
  await resend.click();
  await expect(main.getByRole('button', { name: /Resend code in (30|29)s/ })).toBeDisabled();
  await context.close();
});
