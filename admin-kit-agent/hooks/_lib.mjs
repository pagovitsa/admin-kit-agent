// Shared parts of the hooks: payload, session state, running project tools within a time budget,
// and reporting. "Is this an Admin Kit project" is defined once, in scripts/_kit.mjs.
import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { isKitRoot } from '../scripts/_kit.mjs'

export { findKitRoot, isKitRoot } from '../scripts/_kit.mjs'

/** Reads the hook payload Claude Code sends on stdin. */
export function readInput() {
  try {
    const input = JSON.parse(readFileSync(0, 'utf8'))
    return typeof input === 'object' && input !== null ? input : {}
  } catch {
    return {}
  }
}

const envNumber = (name, fallback) => {
  const value = Number(process.env[name])
  return Number.isFinite(value) && value > 0 ? value : fallback
}

/**
 * Time a hook may spend on project tools, in milliseconds. hooks.json gives the PostToolUse hook
 * 60 s and the Stop hook 120 s; the budgets (45 s and 100 s) end well before, so the hook itself
 * stops the tools and reports, instead of being cut off without a message.
 * ADMIN_KIT_HOOK_BUDGET_MS overrides the budget (the tests use short ones).
 */
export const budgetMs = (fallback) => Math.min(fallback, envNumber('ADMIN_KIT_HOOK_BUDGET_MS', fallback))

// --- session state -----------------------------------------------------------------------------
// <state>/<session key>/<project key>.json, one small file per project a session edited.
// Keys are SHA-256 prefixes, so any session id (slashes, Unicode, 300 characters) gives a
// fixed-length name and two different ids never share a file. Each record is written to a
// temporary file and renamed, so concurrent hooks cannot lose each other's projects.

const STATE_TTL_MS = envNumber('ADMIN_KIT_HOOKS_STATE_TTL_MS', 7 * 24 * 60 * 60 * 1000)
const TEMP_TTL_MS = 60 * 60 * 1000
const key = (text) => createHash('sha256').update(text).digest('hex').slice(0, 32)

export function stateDir() {
  if (process.env.ADMIN_KIT_HOOKS_STATE_DIR) return process.env.ADMIN_KIT_HOOKS_STATE_DIR
  const user = typeof process.getuid === 'function' ? process.getuid() : 'user'
  return join(tmpdir(), `admin-kit-hooks-${user}`)
}

/** A real folder that belongs to this user, or an error: state is never written through a link. */
function ownFolder(dir) {
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const stats = lstatSync(dir)
  if (!stats.isDirectory()) throw new Error(`${dir} is not a folder`)
  if (typeof process.getuid === 'function' && stats.uid !== process.getuid()) throw new Error(`${dir} belongs to another user`)
  return dir
}

/**
 * Fixed-length key of the session, from the full session id (or, without one, the transcript path).
 * Null when the payload identifies no session: then nothing is stored, rather than mixing
 * unrelated sessions in one shared record.
 */
export function sessionKey(input) {
  if (typeof input?.session_id === 'string' && input.session_id.length > 0) return key(`session\0${input.session_id}`)
  if (typeof input?.transcript_path === 'string' && input.transcript_path.length > 0) return key(`transcript\0${input.transcript_path}`)
  return null
}

function writeAtomic(dir, name, content) {
  const temp = join(dir, `${name}.${process.pid}.${Math.random().toString(36).slice(2, 10)}.tmp`)
  writeFileSync(temp, content, { flag: 'wx', mode: 0o600 })
  renameSync(temp, join(dir, name))
}

/** Remembers that this session edited the kit project at `root`. Returns false when it could not. */
export function rememberKitRoot(session, root) {
  if (!session) return false
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const dir = ownFolder(join(ownFolder(stateDir()), session))
      writeAtomic(dir, `${key(root)}.json`, JSON.stringify({ root, touchedAt: Date.now() }))
      return true
    } catch {
      // A concurrent clean-up may have removed the empty session folder: try once more.
    }
  }
  return false // best effort: the Stop hook still finds the project when the session runs inside it
}

/** Kit projects this session edited that still exist. Records of deleted projects and expired records are dropped. */
export function recallKitRoots(session) {
  if (!session) return []
  const dir = join(stateDir(), session)
  let names
  try {
    if (!lstatSync(stateDir()).isDirectory() || !lstatSync(dir).isDirectory()) return []
    names = readdirSync(dir)
  } catch {
    return []
  }
  const roots = []
  for (const name of names) {
    if (!name.endsWith('.json')) continue
    const file = join(dir, name)
    try {
      if (!lstatSync(file).isFile()) continue
      const record = JSON.parse(readFileSync(file, 'utf8'))
      const fresh = typeof record.touchedAt === 'number' && Date.now() - record.touchedAt <= STATE_TTL_MS
      if (fresh && typeof record.root === 'string' && isKitRoot(record.root)) roots.push(record.root)
      else rmSync(file, { force: true })
    } catch {
      rmSync(file, { force: true })
    }
  }
  return [...new Set(roots)].sort()
}

/** True the first time it is called for this session, project and topic; false afterwards. */
export function firstTime(session, root, topic) {
  if (!session) return true
  try {
    const dir = ownFolder(join(ownFolder(stateDir()), session))
    writeFileSync(join(dir, `${key(root)}.${topic}`), '', { flag: 'wx', mode: 0o600 })
    return true
  } catch (error) {
    return error.code !== 'EEXIST'
  }
}

/** Removes expired records, stale temporary files and empty session folders, here and in the 0.2.0 location. */
export function sweepState(now = Date.now()) {
  const expired = (file, ttl) => {
    try {
      return now - statSync(file).mtimeMs > ttl
    } catch {
      return false
    }
  }
  try {
    const base = stateDir()
    if (!lstatSync(base).isDirectory()) return
    for (const session of readdirSync(base).slice(0, 2000)) {
      const dir = join(base, session)
      let names
      try {
        if (!lstatSync(dir).isDirectory()) continue
        names = readdirSync(dir)
      } catch {
        continue
      }
      let left = names.length
      for (const name of names) {
        const file = join(dir, name)
        if (expired(file, name.endsWith('.tmp') ? TEMP_TTL_MS : STATE_TTL_MS)) {
          rmSync(file, { force: true })
          left -= 1
        }
      }
      if (left === 0) {
        try {
          rmdirSync(dir) // refuses a folder that a concurrent hook has just written into
        } catch {
          // still in use
        }
      }
    }
  } catch {
    // nothing stored yet
  }
  try {
    // Version 0.2.0 kept one JSON file per session here and never removed them.
    const legacy = join(tmpdir(), 'admin-kit-hooks')
    if (lstatSync(legacy).isDirectory()) {
      for (const name of readdirSync(legacy).slice(0, 2000)) {
        if (name.endsWith('.json') && expired(join(legacy, name), STATE_TTL_MS)) rmSync(join(legacy, name), { force: true })
      }
    }
  } catch {
    // no legacy folder
  }
}

// --- running project tools ---------------------------------------------------------------------

const running = new Set()

/** Stops a tool and everything it started (it runs in its own process group). */
function killTree(child, signal) {
  if (child.pid === undefined) return
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
    return
  }
  try {
    process.kill(-child.pid, signal)
  } catch {
    try {
      child.kill(signal)
    } catch {
      // already gone
    }
  }
}

// If Claude Code cancels the hook, the tools go with it.
for (const [signal, code] of [['SIGHUP', 129], ['SIGINT', 130], ['SIGTERM', 143]]) {
  process.on(signal, () => {
    for (const child of running) killTree(child, 'SIGKILL')
    process.exit(code)
  })
}

const MAX_OUTPUT = 512 * 1024
const KILL_GRACE_MS = 400

/**
 * Runs a project tool until `deadline` (a Date.now() value) and says plainly whether it worked.
 * `ok` is true only for exit status 0. A tool that cannot start, is stopped by a signal, exits with
 * another status or is still running at the deadline is a failure; at the deadline the tool and its
 * child processes are stopped (SIGTERM, then SIGKILL) before the promise resolves.
 */
export function runTool(command, args, cwd, deadline) {
  return new Promise((resolve) => {
    const remaining = deadline - Date.now()
    if (remaining <= 0) {
      resolve({ ok: false, output: '', reason: 'not started: the time budget of the hook was already used up', timedOut: true })
      return
    }
    const started = Date.now()
    let child
    try {
      child = spawn(command, args, { cwd, detached: process.platform !== 'win32', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
    } catch (error) {
      resolve({ ok: false, output: error.message, reason: `could not start (${error.code ?? error.message})` })
      return
    }
    running.add(child)
    const chunks = { stdout: '', stderr: '' }
    for (const stream of ['stdout', 'stderr']) {
      child[stream].setEncoding('utf8')
      child[stream].on('data', (text) => {
        if (chunks[stream].length < MAX_OUTPUT) chunks[stream] += text
      })
    }
    let settled = false
    let timedOut = false
    let forced
    const finish = (result) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      clearTimeout(forced)
      running.delete(child)
      const output = [chunks.stdout, chunks.stderr].filter(Boolean).join('\n').trim()
      resolve({ ...result, output: output || result.output || '' })
    }
    const timeoutResult = () => ({
      ok: false,
      timedOut: true,
      reason: `stopped by the hook after ${((Date.now() - started) / 1000).toFixed(1)} s: it did not finish within the hook's time budget`,
    })
    const timer = setTimeout(() => {
      timedOut = true
      killTree(child, 'SIGTERM')
      forced = setTimeout(() => {
        killTree(child, 'SIGKILL')
        finish(timeoutResult())
      }, KILL_GRACE_MS)
    }, remaining)
    child.on('error', (error) => finish({ ok: false, reason: `could not start (${error.code ?? error.message})`, output: error.message }))
    child.on('close', (status, signal) => {
      if (timedOut) {
        killTree(child, 'SIGKILL') // anything in the group that ignored SIGTERM
        finish(timeoutResult())
      } else if (signal) finish({ ok: false, reason: `stopped by signal ${signal}` })
      else if (status !== 0) finish({ ok: false, reason: `exit status ${status}` })
      else finish({ ok: true, reason: '' })
    })
  })
}

/** Path of a tool the project installed, or null. */
export function projectTool(root, name) {
  const path = join(root, 'node_modules/.bin', name)
  return existsSync(path) ? path : null
}

/**
 * "installed": node_modules exists. A project with no node_modules at all has simply not been
 * installed yet (a fresh scaffold): there is nothing to run, and that is not a failure.
 * A project that has node_modules but lacks a tool is a partial install, and that is reported.
 */
export const dependenciesInstalled = (root) => existsSync(join(root, 'node_modules'))

export const missingTool = (name) => ({
  ok: false,
  output: '',
  reason: `node_modules/.bin/${name} is missing although node_modules exists: partial install, run "npm install" in the project`,
})

/** One failure as text, with at most `maxLines` lines of the tool's output. */
export function describeFailure({ tool, target, result }, maxLines = 30) {
  const text = (result.output || '').trim()
  const shownLines = text ? text.split('\n') : []
  const shown = shownLines.slice(0, maxLines).join('\n')
  const more = shownLines.length > maxLines ? `\n… ${shownLines.length - maxLines} more lines` : ''
  const nothing = result.timedOut || result.reason.includes('is missing') ? '' : ' It printed nothing.'
  return `${tool} failed for ${target} (${result.reason}).${shown ? `\n${shown}${more}` : nothing}`
}

/** Writes to a stream and exits once the text has left the process. */
export function exitWith(code, stream, text) {
  if (!text) process.exit(code)
  stream.write(text.endsWith('\n') ? text : `${text}\n`, () => process.exit(code))
}

/** Sends every failure back to the agent in one message (exit 2). */
export function reportFailures(failures, heading) {
  const maxLines = failures.length === 1 ? 30 : Math.max(8, Math.floor(40 / failures.length))
  const body = failures.map((failure, index) => (failures.length === 1 ? '' : `[${index + 1}/${failures.length}] `) + describeFailure(failure, maxLines))
  exitWith(2, process.stderr, [heading, ...body].filter(Boolean).join('\n\n'))
}

/** A note for the user that does not block anything (exit 0). */
export function notify(message) {
  exitWith(0, process.stdout, JSON.stringify({ systemMessage: message }))
}
