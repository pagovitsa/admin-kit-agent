#!/usr/bin/env node
// Claude Code copies a local marketplace recursively, even files ignored by Git.
// Keep this snapshot for as long as Claude Code uses the marketplace.
import { mkdirSync, realpathSync, rmSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { copyFile, packageFiles } from './_files.mjs'
import { checkVersions } from './_version.mjs'

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)))
function prepare(destination) {
  const { problems } = checkVersions(root)
  if (problems.length) throw Error(problems.join('\n'))
  const target = resolve(destination)
  const output = join(realpathSync(dirname(target)), basename(target))
  const rel = relative(root, output)
  if (!isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + sep)) {
    throw Error('Choose a new folder outside the plugin.')
  }
  const { files } = packageFiles(root)
  if (!files.includes('.claude-plugin/marketplace.json')) throw Error('Missing local marketplace manifest')
  mkdirSync(output)
  try {
    for (const file of files) copyFile(join(root, file), join(output, file))
  } catch (error) {
    rmSync(output, { recursive: true, force: true })
    throw error
  }
  console.log(output)
}
try {
  if (process.argv.length !== 3 || !process.argv[2]) throw Error('Usage: node scripts/prepare-marketplace.mjs <new-folder>')
  prepare(process.argv[2])
} catch (error) {
  console.error('Marketplace preparation failed:', error.message)
  process.exitCode = 1
}
