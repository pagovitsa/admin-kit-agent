#!/usr/bin/env node
// Copies the Admin Kit template and its skills into a new project folder.
// Usage: node scaffold.mjs [target-folder]   (default: ./admin-kit)
// Exit 0: created. Exit 1: refused or failed, nothing was written. Exit 129/130/143: interrupted
// by SIGHUP/SIGINT/SIGTERM, nothing was written.
//
// The project is built in a sibling staging folder and moved into place with one rename, so the
// target either appears complete or not at all. The staging folder carries an ownership record
// (owner.json: tool, process id, host, start time); a later run removes a staging folder only when
// that record shows its owner is gone, so a run killed with SIGKILL can simply be retried and a
// run that is still working is never disturbed.
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmdirSync, rmSync, writeFileSync } from 'node:fs'
import { hostname } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { collectFiles, copyFile } from './_files.mjs'
import { findKit } from './_kit.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const TOOL = 'admin-kit-scaffold'
const OWNER_FILE = 'owner.json'
const ABANDONED_AFTER_MS = 24 * 60 * 60 * 1000 // no scaffold runs this long
const UNMARKED_GRACE_MS = 10 * 60 * 1000 // a run writes its ownership record within milliseconds
// Test seam: wait this long after copying, before the final rename (tests interrupt the run there).
const HOLD_MS = Number(process.env.ADMIN_KIT_SCAFFOLD_HOLD_MS) || 0

class Refusal extends Error {}
class Cancelled extends Error {}

const EXIT_CODES = { SIGHUP: 129, SIGINT: 130, SIGTERM: 143 }
let cancelledBy = null
let wake = null
for (const signal of Object.keys(EXIT_CODES)) {
  process.on(signal, () => {
    cancelledBy ??= signal
    wake?.()
  })
}
const checkCancelled = () => {
  if (cancelledBy) throw new Cancelled(cancelledBy)
}
/** Lets pending signals be delivered; with `ms`, waits that long or until a signal arrives. */
const pause = (ms = 0) =>
  new Promise((done) => {
    const timer = ms > 0 ? setTimeout(done, ms) : setImmediate(done)
    wake = () => {
      if (ms > 0) clearTimeout(timer)
      done()
    }
  }).then(() => {
    wake = null
    checkCancelled()
  })

const lstatOrNull = (path) => {
  try {
    return lstatSync(path)
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

function processIsAlive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error.code === 'EPERM' // it exists but belongs to someone else
  }
}

/** Removes staging folders that earlier, interrupted runs for this target left behind. */
function reclaimStaleStaging(parent, prefix) {
  for (const name of readdirSync(parent)) {
    if (!name.startsWith(prefix)) continue
    const dir = join(parent, name)
    const stats = lstatOrNull(dir)
    if (!stats?.isDirectory()) continue // a link or file with a similar name is not ours to touch
    let owner = null
    try {
      owner = JSON.parse(readFileSync(join(dir, OWNER_FILE), 'utf8'))
    } catch {
      // no readable ownership record
    }
    if (owner?.tool !== TOOL || owner.target !== target || !Number.isInteger(owner.pid) || typeof owner.startedAt !== 'number') {
      // A run killed before it could finish writing its record leaves an (almost) empty folder.
      let entries
      try {
        entries = readdirSync(dir)
      } catch {
        continue // its owner has just finished and removed it
      }
      const onlyRecord = entries.every((entry) => entry === OWNER_FILE)
      if (onlyRecord && Date.now() - stats.mtimeMs > UNMARKED_GRACE_MS) rmSync(dir, { recursive: true, force: true })
      else console.error(`Left alone: ${dir} looks like a staging folder but has no valid ownership record.`)
      continue
    }
    const abandoned = Date.now() - owner.startedAt > ABANDONED_AFTER_MS
    const sameHost = owner.host === hostname()
    if (!abandoned && (!sameHost || processIsAlive(owner.pid))) {
      console.error(
        sameHost
          ? `Another scaffold (process ${owner.pid}) is working on this target; its staging folder ${dir} was left alone.`
          : `Left alone: ${dir} was started on another machine (${owner.host}) less than a day ago.`,
      )
      continue
    }
    rmSync(dir, { recursive: true, force: true })
    console.error(`Removed the staging folder of an interrupted run: ${dir}`)
  }
}

const target = resolve(process.argv[2]?.trim() || 'admin-kit') // a missing and an empty argument mean the default
let staging = null
let createdParent = null

async function main() {
  const existing = lstatOrNull(target)
  if (existing?.isSymbolicLink()) throw new Refusal(`${target} is a symbolic link. Give the real folder.`)
  if (existing && !existing.isDirectory()) throw new Refusal(`${target} exists and is not a folder.`)
  if (existing && readdirSync(target).length > 0) throw new Refusal(`${target} exists and is not empty.`)
  const parent = dirname(target)
  const surrounding = findKit(parent)
  if (surrounding) {
    throw new Refusal(
      `${target} is inside an existing Admin Kit project (${surrounding.root}, version ${surrounding.version}). Work in that project, or choose a folder outside it.`,
    )
  }

  // Select every file first: a link or special file in the sources stops the run before anything is written.
  const focused = process.argv[3] === '--brief'
  if (process.argv.length > 3 && (!focused || process.argv.length !== 5)) throw new Refusal('Usage: scaffold.mjs <target> [--brief <json-file|->]')
  const generator = focused ? await import('./_focused.mjs') : null
  const brief = focused ? JSON.parse(readFileSync(process.argv[4] === '-' ? 0 : process.argv[4], 'utf8')) : null
  const template = collectFiles(join(root, 'template'))
  if (!template.includes('gitignore')) throw new Error(`the template has no gitignore file (${join(root, 'template', 'gitignore')})`)
  if (template.includes('.gitignore')) throw new Error('the template has both gitignore and .gitignore')
  const skills = collectFiles(join(root, 'skills'))
  const agents = collectFiles(join(root, 'agents'))
  // Skills travel with the project so it works without the plugin and in other agents:
  // Claude Code reads .claude/skills, Codex and other AGENTS.md tools read .agents/skills.
  const plan = [
    ...template.filter((file) => !generator || generator.focusedFile(file)).map((file) => [join(root, 'template', file), file === 'gitignore' ? '.gitignore' : file]),
    ...skills.map((file) => [join(root, 'skills', file), `.claude/skills/${file}`]),
    ...skills.map((file) => [join(root, 'skills', file), `.agents/skills/${file}`]),
    ...agents.map((file) => [join(root, 'agents', file), `.claude/agents/${file}`]),
  ]

  createdParent = mkdirSync(parent, { recursive: true }) ?? null
  const prefix = `.${basename(target)}-staging-`
  reclaimStaleStaging(parent, prefix)
  checkCancelled()

  staging = mkdtempSync(join(parent, prefix))
  writeFileSync(join(staging, OWNER_FILE), JSON.stringify({ tool: TOOL, pid: process.pid, host: hostname(), startedAt: Date.now(), target }))
  const project = join(staging, 'project')
  mkdirSync(project)

  let copied = 0
  for (const [from, to] of plan) {
    copyFile(from, join(project, to), { projectSkillPath: to.startsWith('.agents/skills/') ? to : undefined })
    if (++copied % 20 === 0) await pause()
  }
  if (generator) generator.focus(project, root, brief)
  if (HOLD_MS > 0) {
    // Release the test barrier explicitly after a second writer has committed. Elapsed
    // wall time alone cannot establish ordering when the build host is saturated.
    const until = Date.now() + HOLD_MS
    while (!lstatOrNull(join(staging, 'resume')) && Date.now() < until) await pause(25)
  } else await pause()

  // One rename puts the project in place. It replaces an empty folder and fails on anything else,
  // so two runs for the same target cannot mix their files: the second one fails here.
  const now = lstatOrNull(target)
  if (now?.isSymbolicLink()) throw new Refusal(`${target} became a symbolic link while the project was being built.`)
  try {
    try {
      renameSync(project, target)
    } catch (error) {
      // Windows cannot rename onto an existing empty folder; rmdir removes only an empty one.
      if (!now?.isDirectory() || !['EPERM', 'EEXIST', 'EACCES'].includes(error.code)) throw error
      rmdirSync(target)
      renameSync(project, target)
    }
  } catch (error) {
    if (['ENOTEMPTY', 'EEXIST', 'ENOTDIR', 'EISDIR'].includes(error.code)) {
      throw new Refusal(`${target} was created or filled by another process while this one was working.`)
    }
    throw error
  }
  const done = staging
  staging = null // the project is in place: from here on nothing may undo it
  rmSync(done, { recursive: true, force: true })
}

function cleanUp() {
  if (staging) rmSync(staging, { recursive: true, force: true })
  // Folders that this run created above the target are removed again, as long as they are empty.
  for (let dir = dirname(target); createdParent && dir.startsWith(createdParent); dir = dirname(dir)) {
    try {
      rmdirSync(dir)
    } catch {
      break
    }
    if (dir === createdParent) break
  }
}

try {
  await main()
} catch (error) {
  try {
    cleanUp()
  } catch (cleanupError) {
    console.error(`Could not remove ${staging}: ${cleanupError.message}`)
  }
  if (error instanceof Cancelled) {
    console.error(`Scaffold interrupted by ${error.message}, nothing was written to ${target}.`)
    process.exit(EXIT_CODES[error.message])
  }
  if (error instanceof Refusal) console.error(`Refusing to scaffold: ${error.message}`)
  else console.error(`Scaffold failed, nothing was written to ${target}: ${error.message}`)
  process.exit(1)
}

console.log(`Admin Kit scaffolded into ${target}`)
console.log('Next: cd into it, run "npm ci", then ' + (process.argv[3] === '--brief' ? '"npm run format", ' : '') + '"npm run check" and "npm run dev".')
if (process.argv[3] === '--brief') {
  console.log(existsSync(join(target,'prisma/schema.prisma'))
    ? 'Read BACKEND.md before use. Configure Supabase and deploy the migration explicitly.'
    : 'Focused admin. Sample data is public. Authentication and persistent writes are not included.')
} else console.log(
  'Note: the sign-in, sign-up and verification screens are UI demos. They do not authenticate anyone;\n' +
    'add real authentication and server-side permission checks before using real data.',
)
