// Flows at 375 px: Chats (select, send, back) and Email (select, star, reply,
// compose from the mobile menu, back). Nothing leaves the browser: the kit's
// messaging screens are local samples.
import { test, expect } from '@playwright/test';
import { MOBILE } from '../../../lib/config.mjs';
import { load, open } from '../../../lib/browser.mjs';

const toasts = (page) => page.getByRole('region', { name: /notifications/i });

test('chats at 375 · open a conversation, send with Enter, go back to the list', async ({ browser }) => {
  const { context, page, log } = await open(browser, MOBILE);
  await load(page, '/chats');
  await page.getByRole('row', { name: 'Ilse Varga' }).click();
  const pane = page.getByRole('region', { name: 'Conversation with Ilse Varga' });
  await expect(pane).toBeVisible();
  await expect(page).toHaveURL(/\/chats\?c=/);
  const box = pane.getByRole('textbox', { name: 'Message Ilse Varga' });
  await expect(pane.getByRole('button', { name: 'Send' })).toBeDisabled();
  await box.fill('Bcoders QA: a fresh link is on its way.');
  await expect(pane.getByRole('button', { name: 'Send' })).toBeEnabled();
  await box.press('Enter');
  await expect(pane.getByText('Bcoders QA: a fresh link is on its way.')).toBeVisible();
  await expect(box).toHaveValue('');
  await pane.getByRole('button', { name: 'Back to conversations' }).click();
  const row = page.getByRole('row', { name: 'Ilse Varga' });
  await expect(row).toBeVisible();
  await expect(row, 'the list shows the new preview').toContainText('Bcoders QA: a fresh link is on its way.');
  expect(log.pageErrors).toEqual([]);
  await context.close();
});

test('email at 375 · star keeps its state inside the message, reply, back', async ({ browser }) => {
  const { context, page, log } = await open(browser, MOBILE);
  await load(page, '/email');
  const subject = 'Renewal terms for next year';
  const star = page.getByRole('button', { name: `Star “${subject}”` });
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  // Open the message by its row (away from the star button).
  await page.getByRole('row', { name: /Odalys Brennecke/ }).click({ position: { x: 60, y: 20 } });
  const reading = page.getByRole('region', { name: 'Reading pane' });
  await expect(reading.getByRole('heading', { name: subject })).toBeVisible();
  await expect(reading.getByRole('button', { name: `Star “${subject}”` })).toHaveAttribute('aria-pressed', 'false');
  const reply = reading.getByRole('textbox', { name: /^Reply to/ });
  await reply.fill('Thank you, the renewal terms work for us.');
  await reading.getByRole('button', { name: 'Send reply' }).click();
  await expect(toasts(page).getByRole('listitem').first()).toBeVisible();
  await expect(reply).toHaveValue('');
  await reading.getByRole('button', { name: 'Back to message list' }).click();
  await expect(page.getByRole('grid', { name: 'Inbox messages' })).toBeVisible();
  expect(log.pageErrors).toEqual([]);
  await context.close();
});

test('email at 375 · compose from the mobile menu validates and confirms', async ({ browser }) => {
  const { context, page, log } = await open(browser, MOBILE);
  await load(page, '/email');
  await page.getByRole('button', { name: 'Open folders and labels' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Compose' }).click();
  const dialog = page.getByRole('dialog', { name: 'New email' });
  await expect(dialog).toBeVisible();
  // Empty form: stays open.
  await dialog.getByRole('button', { name: 'Send email' }).click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('textbox', { name: 'To' }).fill('qa@bcoders.test');
  await dialog.getByRole('textbox', { name: 'Subject' }).fill('Bcoders QA');
  await dialog.getByRole('textbox', { name: 'Message' }).fill('A sample message that is not sent anywhere.');
  await dialog.getByRole('button', { name: 'Send email' }).click();
  await expect(dialog).toBeHidden();
  await expect(toasts(page).getByRole('listitem').first()).toBeVisible();
  expect(log.pageErrors).toEqual([]);
  await context.close();
});
