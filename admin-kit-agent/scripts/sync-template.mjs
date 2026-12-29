#!/usr/bin/env node
// Keeps template/ equal to the working project, and a project's skill copies equal to the plugin.
//
// Sources of truth:
//   application code and configuration  ->  the working project (default: ../admin-kit next to the plugin)
//   skills and agents                   ->  skills/ and agents/ of the plugin
//
// Usage: node scripts/sync-template.mjs [project-folder] [options]
//   (no option)       copy the project into template/ and record the result in template.manifest.json
//   --check           list the differences and write nothing; exit 1 when there are any
//   --manifest-only   with --check: only compare template/ with template.manifest.json (no project needed)
//   --force           overwrite template files that were changed in template/ itself since the last sync
//   --init-manifest   record template/ as it is now as the last synced state, without copying
//   --verify-skills   check that <project>/.claude/skills, .agents/skills and .claude/agents equal the plugin's
//   --fix-skills      restore missing copies. Review --verify-skills and add --force to replace modified or extra files.
// Exit 0: done, or nothing differs. Exit 1: differences found (--check, --verify-skills) or the sync
// was refused. Exit 2: wrong usage, unusable project folder, or a file that may not be copied.
//
// Files go through the shared selection (scripts/_files.mjs): node_modules, .next, .claude, .agents,
// environment files, local settings, logs and links are never copied. `.gitignore` is stored as
// `gitignore` in the template, because npm would drop a `.gitignore` from a published package.
//
// template.manifest.json holds the SHA-256 of every template file after the last sync. A template
// file whose content matches neither that record nor the project was edited in template/ directly;
// the sync refuses to overwrite it unless --force is given.
import { chmodSync, existsSync, lstatSync, readFileSync, readdirSync, rmdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SelectionError, collectFiles, hashFile, readRegularFile, writeFileAtomic, projectSkill, sha256 } from './_files.mjs'
import { readKit } from './_kit.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const templateDir = join(root, 'template')
const manifestFile = join(root, 'template.manifest.json')
// Generated or local entries at the top of a project that are not part of the template.
const PROJECT_ONLY = ['next-env.d.ts', 'out', 'build', 'coverage']

const FLAGS = ['--check', '--manifest-only', '--force', '--init-manifest', '--verify-skills', '--fix-skills']
const args = process.argv.slice(2)
const flags = new Set(args.filter((arg) => arg.startsWith('--')))
const positional = args.filter((arg) => !arg.startsWith('--'))
const usage = (message) => {
  console.error(`${message}\nUsage: node scripts/sync-template.mjs [project-folder] [${FLAGS.join('] [')}]`)
  process.exit(2)
}
for (const flag of flags) if (!FLAGS.includes(flag)) usage(`Unknown option: ${flag}`)
if (positional.length > 1) usage('Give at most one project folder.')
if (flags.has('--manifest-only') && !flags.has('--check')) usage('--manifest-only needs --check.')
if (['--check', '--init-manifest', '--verify-skills', '--fix-skills'].filter(flag => flags.has(flag)).length > 1) {
  usage('Choose one sync or verification mode at a time.')
}
const source = resolve(positional[0]?.trim() || join(root, '..', 'admin-kit'))

const hashes = (dir, files, rename = (file) => file) => new Map(files.map((file) => [rename(file), hashFile(join(dir, file))]))

function readManifest() {
  if (!existsSync(manifestFile)) return null
  const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
  if (manifest?.formatVersion !== 1 || typeof manifest.files !== 'object' || manifest.files === null) {
    throw new Error(`${manifestFile} is not a template manifest this version understands`)
  }
  return new Map(Object.entries(manifest.files))
}

function writeManifest(files) {
  const sorted = Object.fromEntries([...files.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
  writeFileAtomic(manifestFile, `${JSON.stringify({ formatVersion: 1, algorithm: 'sha256', files: sorted }, null, 2)}\n`)
}

const templateState = () => (existsSync(templateDir) ? hashes(templateDir, collectFiles(templateDir)) : new Map())

/** Differences that turn `current` into `wanted`, as sorted lists of paths. */
function compare(current, wanted) {
  const add = [...wanted.keys()].filter((file) => !current.has(file)).sort()
  const change = [...wanted.keys()].filter((file) => current.has(file) && current.get(file) !== wanted.get(file)).sort()
  const remove = [...current.keys()].filter((file) => !wanted.has(file)).sort()
  return { add, change, remove, count: add.length + change.length + remove.length }
}

function printDifferences(title, { add, change, remove }) {
  console.log(title)
  for (const file of add) console.log(`  + ${file}`)
  for (const file of change) console.log(`  ~ ${file}`)
  for (const file of remove) console.log(`  - ${file}`)
}

/** Removes folders that became empty, from the deepest up, never the folder `top` itself. */
function pruneEmptyFolders(top, removedFiles) {
  const folders = new Set()
  for (const file of removedFiles) {
    for (let dir = dirname(file); dir !== '.'; dir = dirname(dir)) folders.add(dir)
  }
  for (const dir of [...folders].sort((a, b) => b.length - a.length)) {
    try {
      if (readdirSync(join(top, dir)).length === 0) rmdirSync(join(top, dir))
    } catch {
      // not empty or already gone
    }
  }
}

/** Makes `destDir` hold exactly `wanted` (path -> hash), reading each file from `fromPath(path)`. */
function apply(destDir, current, wanted, fromPath, transform = (_, data) => data) {
  const { add, change, remove } = compare(current, wanted)
  for (const file of [...add, ...change]) {
    const { data, stats } = readRegularFile(fromPath(file))
    writeFileAtomic(join(destDir, file), transform(file, data))
    chmodSync(join(destDir, file), stats.mode & 0o777)
  }
  for (const file of remove) rmSync(join(destDir, file), { force: true })
  pruneEmptyFolders(destDir, remove)
}

function requireProject() {
  const kit = readKit(source)
  if (!kit) {
    console.error(`${source} is not an Admin Kit project (its package.json has no adminKit.version). Give the working project as the first argument.`)
    process.exit(2)
  }
}

function checkManifestOnly() {
  const manifest = readManifest()
  if (!manifest) {
    console.log(`No ${manifestFile}: the template has never been recorded. Run the sync, or --init-manifest.`)
    return 1
  }
  const differences = compare(manifest, templateState())
  if (differences.count === 0) {
    console.log(`template/ matches template.manifest.json (${manifest.size} files).`)
    return 0
  }
  printDifferences('template/ differs from template.manifest.json (+ only in template, ~ edited, - missing from template):', differences)
  return 1
}

function syncTemplate() {
  requireProject()
  const projectFiles = collectFiles(source, { exclude: PROJECT_ONLY })
  if (projectFiles.includes('gitignore')) throw new Error(`${source} has a file named gitignore, which would collide with its .gitignore in the template`)
  const toTemplate = (file) => (file === '.gitignore' ? 'gitignore' : file)
  const toProject = (file) => (file === 'gitignore' ? '.gitignore' : file)
  const wanted = hashes(source, projectFiles, toTemplate)
  const current = templateState()
  const manifest = readManifest()
  const differences = compare(current, wanted)

  // Edited in template/ itself: differs from the last synced state and from the project.
  const independent = [...new Set([...current.keys(), ...(manifest?.keys() ?? [])])]
    .filter((file) => current.get(file) !== manifest?.get(file) && current.get(file) !== wanted.get(file))
    .sort()
  const manifestStale = differences.count === 0 && (!manifest || compare(manifest, current).count > 0)

  if (flags.has('--check')) {
    if (differences.count === 0 && !manifestStale) {
      console.log(`template/ is in sync with ${source} (${wanted.size} files).`)
      return 0
    }
    if (differences.count > 0) printDifferences(`template/ is not in sync with ${source} (+ to add, ~ to update, - to remove):`, differences)
    if (independent.length > 0) {
      console.log(`Changed in template/ itself since the last sync${manifest ? '' : ' (no manifest: every differing file counts)'}; a sync needs --force to overwrite them:`)
      for (const file of independent) console.log(`  ! ${file}`)
    }
    if (manifestStale) console.log('template/ equals the project, but template.manifest.json does not record that state. Run the sync to update it.')
    return 1
  }

  if (independent.length > 0 && !flags.has('--force')) {
    console.error(
      `Sync refused, nothing was written. ${independent.length} file(s) were changed in template/ itself since the last sync${manifest ? '' : ' (there is no template.manifest.json, so every differing file counts)'}:`,
    )
    for (const file of independent) console.error(`  ! ${file}`)
    console.error('Move those changes into the working project, or run again with --force to overwrite them.')
    return 1
  }

  apply(templateDir, current, wanted, (file) => join(source, toProject(file)))
  const after = templateState()
  if (compare(after, wanted).count > 0) throw new Error('template/ does not equal the project after the copy; run the sync again')
  writeManifest(after)
  console.log(
    differences.count === 0
      ? `template/ already equals ${source}; template.manifest.json updated (${after.size} files).`
      : `template/ synced from ${source}: ${differences.add.length} added, ${differences.change.length} updated, ${differences.remove.length} removed (${after.size} files).`,
  )
  return 0
}

function skills() {
  requireProject()
  const pairs = [
    ['skills', '.claude/skills'],
    ['skills', '.agents/skills'],
    ['agents', '.claude/agents'],
  ]
  const plans = []
  for (const [from, to] of pairs) {
    for (const dir of [source, join(source, dirname(to))]) {
      const stats = lstatSync(dir, { throwIfNoEntry: false })
      if (stats && !stats.isDirectory()) throw new SelectionError('Not a real folder: ' + dir, dir)
    }
    const transform = to === '.agents/skills' ? projectSkill : (_, data) => data
    const wanted = new Map(collectFiles(join(root, from)).map(file => {
      const { data } = readRegularFile(join(root, from, file))
      return [file, sha256(transform(file, data))]
    }))
    const dest = join(source, to)
    const current = lstatSync(dest, { throwIfNoEntry: false }) ? hashes(dest, collectFiles(dest)) : new Map()
    const differences = compare(current, wanted)
    plans.push({ from, to, dest, current, wanted, differences, transform })
  }
  const fixing = flags.has('--fix-skills')
  const conflicts = plans.some(({ differences }) => differences.change.length || differences.remove.length)
  if (fixing && conflicts && !flags.has('--force')) {
    console.error('Skills sync refused. Review --verify-skills before using --fix-skills --force. No files changed.')
    return 1
  }
  let total = 0
  for (const { from, to, dest, current, wanted, differences, transform } of plans) {
    total += differences.count
    if (differences.count === 0) {
      console.log(`${to} equals the plugin's ${from}/ (${wanted.size} files).`)
    } else if (flags.has('--fix-skills')) {
      apply(dest, current, wanted, (file) => join(root, from, file), transform)
      console.log(`${to} updated from the plugin's ${from}/: ${differences.add.length} added, ${differences.change.length} updated, ${differences.remove.length} removed.`)
    } else {
      printDifferences(`${to} differs from the plugin's ${from}/ (+ missing in the project, ~ different, - only in the project):`, differences)
    }
  }
  return total > 0 && !flags.has('--fix-skills') ? 1 : 0
}

try {
  let status
  if (flags.has('--verify-skills') || flags.has('--fix-skills')) status = skills()
  else if (flags.has('--init-manifest')) {
    if (readManifest() && !flags.has('--force')) {
      console.error('template.manifest.json already exists. Use --force to replace it with the current state of template/.')
      status = 1
    } else {
      const state = templateState()
      writeManifest(state)
      console.log(`template.manifest.json records template/ as it is now (${state.size} files).`)
      status = 0
    }
  } else if (flags.has('--manifest-only')) status = checkManifestOnly()
  else status = syncTemplate()
  process.exit(status)
} catch (error) {
  console.error(error instanceof SelectionError ? `Sync stopped, a file may not be copied: ${error.message}` : `Sync failed: ${error.message}`)
  process.exit(2)
}
