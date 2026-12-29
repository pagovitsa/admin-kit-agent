// The one definition of "this folder is an Admin Kit project", used by the hooks, the scaffold,
// the template sync and `scripts/kit-info.mjs` (which the builder agent runs).
//
// A folder is an Admin Kit project when its package.json has an `adminKit` object whose `version`
// is a semantic version string. An empty `adminKit: {}`, a look-alike folder layout or a file such
// as src/components/ui/button.tsx do not count.
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

import { validVersion } from './starter/semver.mjs'
export { SEMVER } from './starter/semver.mjs'

/** `{ root, version }` when `dir` is the root of an Admin Kit project, otherwise null. */
export function readKit(dir) {
  try {
    const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
    const marker = pkg?.adminKit
    if (typeof marker !== 'object' || marker === null) return null
    if (!validVersion(marker.version)) return null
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
