import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { lstatSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'

export const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
export const filename = (engine, slug, width, theme) =>
  (engine === 'chromium' ? '' : '@' + engine + '-') + slug + '-' + width + '-' + theme + '.png'

// Only use files published by the successful run, even in a reused directory.
// Keep verified bytes in memory so a later run cannot replace them mid-comparison.
export function readBaseline(dir) {
  const json = (name) => JSON.parse(readFileSync(join(dir, name), 'utf8'))
  try {
    const run = json('run.json')
    assert(
      run.status === 'passed' && run.ok === true && run.runId,
      'expected a completed, successful run',
    )
    const rows = json('report.json')
    assert(Array.isArray(rows) && rows.length > 0 && rows.length === run.total, 'incomplete report')
    const images = new Map()
    for (const row of rows) {
      assert(row.runId === run.runId, 'mixed run IDs')
      assert(
        row.examples?.length && row.screenshots?.length === row.examples.length,
        'missing screenshot inventory',
      )
      for (const [index, entry] of row.screenshots.entries()) {
        const file = filename(row.engine, row.examples[index], row.width, row.theme)
        assert(
          entry.file === file && basename(file) === file && !images.has(file),
          'invalid screenshot inventory',
        )
        const path = join(dir, file)
        assert(lstatSync(path).isFile(), 'expected a regular image file')
        const bytes = readFileSync(path)
        assert(digest(bytes) === entry.sha256, 'changed baseline image ' + file)
        images.set(file, bytes)
      }
    }
    assert(images.size === run.imageCount, 'incomplete screenshot inventory')
    return images
  } catch (error) {
    throw Error('Invalid baseline. Capture a fresh doctor.6 baseline. ' + error.message)
  }
}

// Executed in the browser so QA needs no private Playwright APIs or image dependencies.
export async function pixelDelta([before, after]) {
  const decode = async (data) => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + data
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0)
    return ctx.getImageData(0, 0, canvas.width, canvas.height)
  }
  const [a, b] = await Promise.all([decode(before), decode(after)])
  const width = a.width,
    height = a.height
  if (width !== b.width || height !== b.height)
    return { width, height, resizedTo: [b.width, b.height] }
  let count = 0,
    maxDelta = 0,
    left = width,
    top = height,
    right = 0,
    bottom = 0
  for (let i = 0; i < a.data.length; i += 4) {
    let delta = 0
    for (let j = 0; j < 4; j++) delta = Math.max(delta, Math.abs(a.data[i + j] - b.data[i + j]))
    if (!delta) continue
    const x = (i / 4) % width,
      y = Math.floor(i / 4 / width)
    count++
    maxDelta = Math.max(maxDelta, delta)
    left = Math.min(left, x)
    top = Math.min(top, y)
    right = Math.max(right, x)
    bottom = Math.max(bottom, y)
  }
  return { width, height, count, maxDelta, bounds: count ? [left, top, right, bottom] : null }
}

// Strict mode rejects every byte mismatch. Otherwise allow only sparse rounding noise.
export function withinTolerance(diff, tolerance) {
  return (
    tolerance === 1 &&
    !diff.resizedTo &&
    diff.maxDelta <= 1 &&
    diff.count * 10000 <= diff.width * diff.height
  )
}
