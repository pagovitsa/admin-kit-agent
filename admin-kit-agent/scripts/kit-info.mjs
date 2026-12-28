#!/usr/bin/env node
// Says whether a folder is inside an Admin Kit project, with the same rule the hooks use.
// Usage: node scripts/kit-info.mjs [folder]   (default: the current folder)
// Prints one JSON line. Exit 0: inside a kit project. Exit 1: not a kit project. Exit 2: bad usage.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findKit } from './_kit.mjs'

const pluginRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
if (args.length > 1 || args[0]?.startsWith('--')) {
  console.error('Usage: node scripts/kit-info.mjs [folder]')
  process.exit(2)
}
const start = resolve(args[0]?.trim() || '.')

let isFolder = false
try {
  isFolder = statSync(start).isDirectory()
} catch {
  // reported below
}
if (!isFolder) {
  console.error(`Not a folder: ${start}`)
  process.exit(2)
}

let pluginVersion = null
try {
  pluginVersion = JSON.parse(readFileSync(join(pluginRoot, '.claude-plugin/plugin.json'), 'utf8')).version ?? null
} catch {
  // The script also runs from a copy without the manifest; the answer about the folder still holds.
}

const kit = findKit(start)
if (!kit) {
  console.log(JSON.stringify({ kit: false, start, pluginVersion }))
  process.exit(1)
}
console.log(
  JSON.stringify({
    kit: true,
    root: kit.root,
    version: kit.version,
    pluginVersion,
    sameVersion: pluginVersion === null ? null : kit.version === pluginVersion,
    dependenciesInstalled: existsSync(join(kit.root, 'node_modules')),
  }),
)
