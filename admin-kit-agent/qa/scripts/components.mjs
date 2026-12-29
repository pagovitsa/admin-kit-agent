import { digest, filename, readBaseline, pixelDelta, withinTolerance } from './component-images.mjs'
import { withComponentReport } from './component-report.mjs'
import { testShowcase } from './showcase.mjs'
import { execFileSync, spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'

const root = resolve(process.argv[2] || '.')
const out = resolve(process.argv[3] || join(root, '.next', 'component-reports'))
const baseline = process.argv[4] && resolve(process.argv[4])
assert.notEqual(out, baseline)
if (baseline && existsSync(out) && existsSync(baseline))
  assert.notEqual(realpathSync(baseline), realpathSync(out))
await withComponentReport(out, async (results, runId) => {
  const previous = baseline && readBaseline(baseline)
  const setting = process.env.ADMIN_PIXEL_TOLERANCE ?? '1'
  assert(['0', '1'].includes(setting), 'ADMIN_PIXEL_TOLERANCE must be 0 or 1')
  const tolerance = Number(setting)
  const admin = (action) =>
    execFileSync(process.execPath, ['scripts/admin.mjs', action], { cwd: root, encoding: 'utf8' })
  admin('sync')
  const expected = JSON.parse(admin('registry')).flatMap(
    (item) => item.examples ?? (item.preview ? [item.slug] : []),
  )
  const library = readFileSync(join(root, 'src/app/component-preview/page.tsx'), 'utf8').match(
    /data-preview="(@?library\.showcase)"/,
  )?.[1]
  const customExamples = [...expected]
  const required = (process.env.ADMIN_REQUIRED_PREVIEWS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  for (const slug of required)
    assert(customExamples.includes(slug), 'Missing required custom preview: ' + slug)
  if (process.env.ADMIN_REQUIRE_CUSTOM === '1')
    assert(customExamples.length, 'No custom previews to test')
  if (library) expected.push(library)
  assert(expected.length, 'Generate a component with a .preview.tsx example first')
  const engines = { chromium, firefox, webkit }
  const requested = process.env.ADMIN_BROWSERS || 'chromium'
  const names = requested === 'all' ? Object.keys(engines) : requested.split(',')
  assert(
    names.every((n) => Object.hasOwn(engines, n)),
    'Use chromium, firefox, webkit or all',
  )
  const widths = [390, 768, 1440],
    themes = ['light', 'dark']
  const files = new Set(
    names.flatMap((engine) =>
      expected.flatMap((slug) =>
        widths.flatMap((width) => themes.map((theme) => filename(engine, slug, width, theme))),
      ),
    ),
  )
  assert.equal(files.size, names.length * expected.length * 6, 'Conflicting screenshot names')
  const removed = previous ? [...previous.keys()].filter((file) => !files.has(file)) : []
  if (removed.length) {
    console.error('Removed screenshots:', removed)
    process.exitCode = 1
  }
  const server = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'dev', '--webpack', '-H', '127.0.0.1', '-p', '0'],
    {
      cwd: root,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', NO_COLOR: '1' },
      stdio: ['ignore', 'pipe', 'inherit'],
    },
  )
  let log = '',
    browser
  server.stdout.on('data', (chunk) => {
    log += chunk
  })
  try {
    for (let i = 0; i < 300 && !log.includes('Ready in') && server.exitCode === null; i++)
      await delay(100)
    const base = log.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
    assert(base && server.exitCode === null, log)
    for (const engine of names) {
      browser = await engines[engine].launch()
      for (const width of widths)
        for (const theme of themes) {
          const page = await browser.newPage({
            viewport: { width, height: 960 },
            colorScheme: theme,
            reducedMotion: 'reduce',
          })
          const errors = []
          page.on('pageerror', (err) => errors.push(err.message))
          page.on('console', (message) => {
            if (
              message.type() === 'error' &&
              /hydration failed|tree hydrated but/i.test(message.text())
            )
              errors.push(message.text().slice(0, 600))
          })
          await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
          const response = await page.goto(base + '/component-preview', { timeout: 90000 })
          assert.equal(response.status(), 200)
          await page
            .locator('html.' + theme + ' [data-preview]')
            .first()
            .waitFor()
          await page.evaluate(() => document.fonts.ready)
          await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' })
          const parts = page.locator('[data-preview]')
          assert.deepEqual(
            await parts.evaluateAll((nodes) => nodes.map((n) => n.dataset.preview)),
            expected,
          )
          await page.addScriptTag({
            path: createRequire(import.meta.url).resolve('axe-core/axe.min.js'),
          })
          const violations = await page.evaluate(async () =>
            (await window.axe.run('main')).violations
              .filter((v) => ['serious', 'critical'].includes(v.impact))
              .map((v) => v.id),
          )
          const overflow = await page.evaluate(() =>
            [...document.querySelectorAll('main,[data-preview]')]
              .filter((el) => el.scrollWidth > el.clientWidth + 1)
              .map((el) => el.id || 'main'),
          )
          // A nested scroll container clips locator screenshots taller than its viewport.
          const height = await page.locator('main').evaluate((el) => el.scrollHeight)
          if (height > 960)
            await page.setViewportSize({ width, height: Math.min(height + 8, 12000) })
          await page.evaluate(async () => {
            await document.fonts.ready
            await new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            )
          })
          const changes = [],
            screenshots = [],
            differences = []
          for (const [index, slug] of expected.entries()) {
            const file = filename(engine, slug, width, theme)
            const image = await parts
              .nth(index)
              // The default hides carets by mutating inline styles during React hydration.
              .screenshot({
                path: join(out, file),
                animations: 'disabled',
                caret: 'initial',
                style: 'input, textarea, [contenteditable] {caret-color: transparent !important}',
              })
            screenshots.push({ file, sha256: digest(image) })
            if (!previous) continue
            const original = previous.get(file)
            if (!original) {
              changes.push(file)
              differences.push({ file, added: true })
            } else if (!image.equals(original)) {
              const diff = await page.evaluate(pixelDelta, [
                original.toString('base64'),
                image.toString('base64'),
              ])
              const accepted = withinTolerance(diff, tolerance)
              differences.push({ file, ...diff, accepted })
              if (!accepted) changes.push(file)
            }
          }
          const interactions = process.env.ADMIN_TEST_SHOWCASE === '1' && Boolean(library)
          if (interactions) {
            await page.setViewportSize({ width, height: 960 })
            await page.reload()
            await page
              .locator('html.' + theme + ' [data-preview]')
              .first()
              .waitFor()
            await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' })
            page.setDefaultTimeout(6000)
            try {
              await testShowcase(page, library)
            } catch (error) {
              errors.push(error.message.slice(0, 600))
            }
          }
          await page.close()
          const result = {
            runId,
            engine,
            interactions,
            removed,
            width,
            theme,
            examples: expected,
            customExamples,
            libraryExamples: library ? [library] : [],
            required,
            errors,
            violations,
            overflow,
            compared: Boolean(baseline),
            tolerance,
            screenshots,
            differences,
            changes,
          }
          results.push(result)
          console.log(JSON.stringify(result))
          if (errors.length + violations.length + overflow.length + changes.length)
            process.exitCode = 1
        }
      await browser.close()
      browser = undefined
    }
  } finally {
    server.kill()
    await browser?.close()
  }
  return !process.exitCode
})
