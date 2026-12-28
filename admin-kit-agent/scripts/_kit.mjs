// The one definition of "this folder is an Admin Kit project", used by the hooks, the scaffold,
// the template sync and `scripts/kit-info.mjs` (which the builder agent runs).
//
// A folder is an Admin Kit project when its package.json has an `adminKit` object whose `version`
// is a semantic version string. An empty `adminKit: {}`, a look-alike folder layout or a file such
// as src/components/ui/button.tsx do not count.
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

// SemVer 2.0.0. Only build identifiers may consist of zero-padded digits.
const numeric = '(?:0|[1-9][0-9]*)'
const prerelease = '(?:' + numeric + '|[0-9]*[A-Za-z-][A-Za-z0-9-]*)'
const build = '[A-Za-z0-9-]+'
export const SEMVER = new RegExp(
  '^' + [numeric, numeric, numeric].join('\\.') +
  '(?:-' + prerelease + '(?:\\.' + prerelease + ')*)?' +
  '(?:\\+' + build + '(?:\\.' + build + ')*)?$',
)

/** `{ root, version }` when `dir` is the root of an Admin Kit project, otherwise null. */
export function readKit(dir) {
  try {
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    const marker = pkg?.adminKit
    if (typeof marker !== 'object' || marker === null) return null
    if (typeof marker.version !== 'string' || !SEMVER.test(marker.version)) return null
    return { root: dir, version: marker.version }
  } catch {
    return null
  }
}

export const isKitRoot = (dir) => readKit(dir) !== null

/** The nearest Admin Kit project at or above `start` as `{ root, version }`, or null. */
export function findKit(start) {
  let dir = resolve(start)
  for (;;) {
    const kit = readKit(dir)
    if (kit) return kit
    const parent = dirname(dir)
    if (parent === dir) return null
    dir = parent
  }
}

export const findKitRoot = (start) => findKit(start)?.root ?? null
