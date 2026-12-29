// Shared fixtures for the test files. Everything is created under the system temp folder;
// the real package, template and working project are only ever read.
import { spawn, spawnSync } from 'node:child_process'
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const isRoot = typeof process.getuid === 'function' && process.getuid() === 0

/** A fresh temp folder (real path, so comparisons with paths printed by child processes hold). */
export const makeWork = (prefix) => realpathSync(mkdtempSync(join(tmpdir(), `${prefix}-`)))

const cleanEnv = (extra = {}) => {
  const env = { ...process.env, ...extra }
  delete env.NODE_TEST_CONTEXT
  return env
}

/** Runs a Node script to the end. */
export const node = (args, { cwd, env, input } = {}) => spawnSync(process.execPath, args, { cwd, input, encoding: 'utf8', env: cleanEnv(env) })

/** Starts a Node script and returns the child plus a promise of `{ status, signal, stdout, stderr }`. */
export function nodeAsync(args, { cwd, env, input } = {}) {
  const child = spawn(process.execPath, args, { cwd, env: cleanEnv(env), stdio: ['pipe', 'pipe', 'pipe'] })
  let stdout = ''
  let stderr = ''
  child.stdout.on('data', (chunk) => (stdout += chunk))
  child.stderr.on('data', (chunk) => (stderr += chunk))
  child.stdin.end(input ?? '')
  const done = new Promise((settle) => child.on('close', (status, signal) => settle({ status, signal, stdout, stderr })))
  return { child, done }
}

/** Polls until `check()` returns something truthy; fails after `timeoutMs`. */
export async function waitFor(check, what, timeoutMs = 15_000) {
  const end = Date.now() + timeoutMs
  for (;;) {
    const value = check()
    if (value) return value
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`)
    await new Promise((next) => setTimeout(next, 10))
  }
}

export const isAlive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

/** Every file under `dir` as sorted relative paths; links are listed, not followed. */
export function listTree(dir, rel = '') {
  return readdirSync(join(dir, rel), { withFileTypes: true })
    .flatMap((entry) => {
      const path = rel ? `${rel}/${entry.name}` : entry.name
      return entry.isDirectory() ? listTree(dir, path) : [path]
    })
    .sort()
}

export function write(path, content = '') {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

/** A copy of the real package: its own scripts, hooks and bin, with the real template, skills and agents. */
export function copyRealPlugin(dest) {
  for (const dir of ['.claude-plugin', 'scripts', 'hooks', 'bin', 'template', 'skills', 'agents']) {
    cpSync(join(pkgRoot, dir), join(dest, dir), { recursive: true })
  }
  return dest
}

/**
 * A small but complete package: the real scripts, hooks, bin, commands and manifest, with a tiny
 * template, one skill, one agent and one passing test. Fast to copy, and a release of it is real.
 */
export function makeMiniPlugin(dest, { version = '1.2.3' } = {}) {
  for (const dir of ['scripts', 'hooks', 'bin', 'commands']) cpSync(join(pkgRoot, dir), join(dest, dir), { recursive: true })
  write(join(dest, 'scripts/backend/package-lock.json'), JSON.stringify({ version, packages: { '': { version } } }))
  write(join(dest, '.claude-plugin/plugin.json'), JSON.stringify({ name: 'admin-kit', version }, null, 2))
  write(join(dest, 'README.md'), '# Mini\n')
  write(join(dest, 'CHANGELOG.md'), `# Changelog\n\n## ${version} — today\n\n- test fixture\n`)
  write(join(dest, 'skills/demo/SKILL.md'), '---\nname: demo\n---\nA skill.\n')
  write(join(dest, 'skills/demo/references/notes.md'), 'notes\n')
  write(join(dest, 'agents/demo.md'), '---\nname: demo\n---\nAn agent.\n')
  write(join(dest, 'tests/sample.test.mjs'), "import { test } from 'node:test'\ntest('sample passes', () => {})\n")
  writeMiniProject(join(dest, 'template'), { version, asTemplate: true })
  return dest
}

/** The files of a tiny Admin Kit project, as a working project or (with `asTemplate`) as template/. */
export function writeMiniProject(dir, { version = '1.2.3', asTemplate = false } = {}) {
  write(join(dir, 'package.json'), `${JSON.stringify({ name: 'admin-kit', version, private: true, adminKit: { version } }, null, 2)}\n`)
  write(
    join(dir, 'package-lock.json'),
    `${JSON.stringify({ name: 'admin-kit', version, lockfileVersion: 3, packages: { '': { name: 'admin-kit', version } } }, null, 2)}\n`,
  )
  write(join(dir, asTemplate ? 'gitignore' : '.gitignore'), 'node_modules\n.next\n.env*\n!.env.example\n')
  write(join(dir, '.env.example'), 'EXAMPLE=1\n')
  write(join(dir, 'src/app/page.tsx'), 'export default function Page() {\n  return null\n}\n')
  write(join(dir, 'src/components/ui/button.tsx'), 'export const Button = () => null\n')
  return dir
}

/** Installs a fake project tool (a shell script) in <root>/node_modules/.bin. */
export function fakeTool(root, name, { status = 0, stdout = '', stderr = '', script } = {}) {
  const bin = join(root, 'node_modules/.bin')
  mkdirSync(bin, { recursive: true })
  const body = script ?? `printf '%s' ${JSON.stringify(stdout)}; printf '%s' ${JSON.stringify(stderr)} >&2; exit ${status}`
  writeFileSync(join(bin, name), `#!/bin/sh\n${body}\n`)
  chmodSync(join(bin, name), 0o755)
}

export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
export { existsSync }
