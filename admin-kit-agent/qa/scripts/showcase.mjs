import { expect } from '@playwright/test'
import assert from 'node:assert/strict'

export async function testShowcase(page, slug = '@library.showcase') {
  const library = page.locator('[data-preview="' + slug + '"]')
  // React Aria overlays and the close button are rendered in a portal outside the example.
  const role = (role, name) => {
    const scope =
      ['menu', 'menuitem', 'dialog', 'option'].includes(role) || name === 'Close panel'
        ? page
        : library
    return scope.getByRole(role, { name, exact: true })
  }
  const button = (name) => role('button', name)
  const visible = (text) => page.getByText(text, { exact: true }).first().waitFor()
  const combo = role('combobox', 'Destination')
  await combo.scrollIntoViewIfNeeded()
  await combo.click()
  await combo.fill('Ath')
  await expect(page.getByRole('option')).toHaveCount(1)
  await page.locator('[data-entering]').first().waitFor({ state: 'hidden' })
  await role('option', 'Athens').click()
  await expect(combo).toHaveValue('Athens')
  await role('combobox', 'View').selectOption({ label: 'Garden' })
  const nights = role('slider', 'Nights')
  await nights.press('ArrowRight')
  assert.equal(await nights.inputValue(), '5')
  await button('Pool').click()
  assert.equal(await button('Pool').getAttribute('aria-pressed'), 'true')
  await button('File').click()
  await role('menuitem', 'Save draft').click()
  await visible('Draft saved')
  await library.getByText('BK-1048').click({ button: 'right' })
  await role('menu', 'Options').getByRole('menuitem', { name: 'Request review' }).click()
  await visible('Review requested')
  await role('menu', 'Options').waitFor({ state: 'hidden' })
  await button('Open details').click()
  await visible('Guest details')
  await role('dialog', 'Guest details').evaluate(async (el) => {
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    await Promise.allSettled(
      el.parentElement.parentElement.getAnimations({ subtree: true }).map((a) => a.finished),
    )
  })
  await page.waitForTimeout(500)
  await button('Close panel').click()
  await role('dialog', 'Guest details').waitFor({ state: 'hidden' })
  assert(await button('Next').isDisabled())
  await library.getByText('Early', { exact: true }).click()
  await button('Next').click()
  await library.getByText('Parking', { exact: true }).click()
  await button('Back').click()
  assert(await role('radio', 'Early').isChecked())
  await button('Next').click()
  assert(await role('checkbox', 'Parking').isChecked())
  await button('Next').click()
  await role('textbox', 'Comment').fill('Friendly staff')
  await button('Finish').click()
  await button('Start again').click()
  await button('Activity').click()
  await visible('Guest checked in at 10:45.')
  await button('Reception').hover()
  await visible('Front desk · Open all day')
  await button('Copy code').click()
  await page
    .getByText(/Copied|Select and copy the text below/)
    .first()
    .waitFor()
  assert.equal(await library.locator('[lang="ar"]').first().getAttribute('dir'), 'rtl')
}
