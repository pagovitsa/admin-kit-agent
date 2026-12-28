#!/usr/bin/env node
// Checks that every version field of the package agrees. Usage: node scripts/check-version.mjs
// Exit 0: all equal. Exit 1: a mismatch, listed one per line.
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkVersions } from './_version.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { version, fields, problems } = checkVersions(root)
if (problems.length > 0) {
  console.error(`Version mismatch (reference: .claude-plugin/plugin.json = ${JSON.stringify(version)}):`)
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}
console.log(`Version ${version}: ${Object.keys(fields).length} places agree.`)
