#!/usr/bin/env node
// Claude Code copies a local marketplace recursively, even files ignored by Git.
// Keep this snapshot for as long as Claude Code uses the marketplace.
import { writeFileSync, mkdirSync, realpathSync, rmSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { copyFile, packageFiles } from './_files.mjs'
import { checkVersions } from './_version.mjs'

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)))
const both = process.argv[3] === '--both'
const catalog = {
  name: 'bcoders',
  interface: { displayName: 'bcoders' },
  plugins: [
    {
      name: 'admin-kit',
      source: { source: 'local', path: './admin-kit-agent' },
      policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
      category: 'Developer Tools',
    },
  ],
}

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
  if (!files.includes('.claude-plugin/marketplace.json'))
    throw Error('Missing local marketplace manifest')
  mkdirSync(output)
  try {
    if (both) {
      const dir = join(output, '.agents/plugins')
      mkdirSync(dir, { recursive: true })
      writeFileSync(join(dir, 'marketplace.json'), JSON.stringify(catalog, null, 2) + '\n')
    }
    const plugin = both ? join(output, 'admin-kit-agent') : output
    for (const file of files) copyFile(join(root, file), join(plugin, file))
  } catch (error) {
    rmSync(output, { recursive: true, force: true })
    throw error
  }
  console.log(output)
}
try {
  if (process.argv.length !== (both ? 4 : 3) || !process.argv[2])
    throw Error('Usage: node scripts/prepare-marketplace.mjs <new-folder> [--both]')
  prepare(process.argv[2])
} catch (error) {
  console.error('Marketplace preparation failed:', error.message)
  process.exitCode = 1
}
