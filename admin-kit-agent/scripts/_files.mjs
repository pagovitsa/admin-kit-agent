// The one file-selection rule of the package. Scaffold, template sync and the release archive all
// collect their files here, so a stray, linked or secret file cannot travel by any of the three ways.
//
// Rules:
// - Every entry is examined with lstat. A symbolic link or a special file (FIFO, socket, device)
//   is never followed, read or copied: it fails the whole operation and the error names the path.
// - Names in the block list are pruned before anything below them is looked at.
// - `.env*` is blocked at any depth and in any letter case; `.env.example` is the only exception.
import { createHash } from 'node:crypto'
import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'

/** Raised when a file may not be selected. `path` is the offending entry. */
export class SelectionError extends Error {
  constructor(message, path) {
    super(message)
    this.name = 'SelectionError'
    this.code = 'E_SELECTION'
    this.path = path
  }
}

// Compared in lower case, so `Node_Modules` or `.DS_STORE` on a case-insensitive disk are caught too.
const BLOCKED_NAMES = new Set(
  [
    // dependencies
    'node_modules',
    '.pnpm-store',
    '.yarn',
    // build output and caches
    '.next',
    '.turbo',
    '.vercel',
    '.cache',
    '.eslintcache',
    '.swc',
    // version control
    '.git',
    '.svn',
    '.hg',
    // test and check output
    '.ui-check',
    'test-results',
    'coverage',
    '.vite',
    '.vitest',
    '.playwright',
    '.parcel-cache',
    '.output',
    '.nuxt',
    '.next-cache',
    'test-artifacts',
    'dist',
    'build',
    'playwright-report',
    '.nyc_output',
    // local settings of a person or a machine
    '.claude',
    '.agents',
    '.idea',
    '.vscode',
    '.npmrc',
    '.mcp.json',
    'settings.local.json',
    'claude.local.md',
    // operating system litter
    '.ds_store',
    'thumbs.db',
    'desktop.ini',
  ].map((name) => name.toLowerCase()),
)

const BLOCKED_SUFFIXES = ['.log', '.tsbuildinfo', '.tmp', '.temp', '.swp', '.swo', '.bak', '.orig', '.pid', '.pem', '.key', '~']

/** True for `.env`, `.env.local`, `.envrc`, `.env-backup`, `.ENV.PROD`…; false only for `.env.example`. */
export function isEnvFile(name) {
  return /^\.env/i.test(name) && name !== '.env.example'
}

/** Why an entry with this name is never distributed, or null when the name is allowed. */
export function blockReason(name) {
  if (isEnvFile(name)) return 'environment file'
  const lower = name.toLowerCase()
  if (BLOCKED_NAMES.has(lower)) return 'excluded name'
  if (BLOCKED_SUFFIXES.some((suffix) => lower.endsWith(suffix))) return 'excluded suffix'
  return null
}

function kindOf(stats) {
  if (stats.isFIFO()) return 'FIFO'
  if (stats.isSocket()) return 'socket'
  if (stats.isCharacterDevice() || stats.isBlockDevice()) return 'device'
  return 'special file'
}

function lstatOrFail(path) {
  try {
    return lstatSync(path)
  } catch (error) {
    throw new SelectionError(`Cannot read ${path}: ${error.code ?? error.message}`, path)
  }
}

/**
 * Every distributable regular file under `root`, as sorted paths relative to it with `/` separators.
 * `exclude` lists extra relative paths (files or folders) to prune for this one caller.
 * Throws SelectionError for a symbolic link or special file, at `root` itself or anywhere below it.
 */
export function collectFiles(root, { exclude = [] } = {}) {
  const top = lstatOrFail(root)
  if (top.isSymbolicLink()) throw new SelectionError(`Symbolic link not allowed: ${root}`, root)
  if (!top.isDirectory()) throw new SelectionError(`Not a folder: ${root}`, root)
  const excluded = new Set(exclude)
  const files = []
  const walk = (dir, rel) => {
    for (const name of readdirSync(dir)) {
      const relPath = rel ? `${rel}/${name}` : name
      if (blockReason(name) || excluded.has(relPath)) continue
      const path = join(dir, name)
      const stats = lstatOrFail(path)
      if (stats.isSymbolicLink()) throw new SelectionError(`Symbolic link not allowed: ${path}`, path)
      if (stats.isDirectory()) walk(path, relPath)
      else if (stats.isFile()) files.push(relPath)
      else throw new SelectionError(`${kindOf(stats)} not allowed: ${path}`, path)
    }
  }
  walk(root, '')
  return files.sort()
}

// What a release archive may contain: these top-level entries of the package and nothing else.
export const PACKAGE_DIRS = ['.claude-plugin', '.codex-plugin', 'agents', 'bin', 'commands', 'hooks', 'qa', 'scripts', 'skills', 'template', 'tests']
export const PACKAGE_FILES = [
  'README.md',
  'CHANGELOG.md',
  'THIRD-PARTY-NOTICES.md',
  'LICENSE',
  'LICENSE.md',
  'NOTICE.md',
  'mcp.example.json',
  'template.manifest.json',
]
// A QA run can create reports, screenshots and PDFs whose names depend on the caller.
// Ship only the suite sources, its input fixtures and the reproducible tool configuration.
const QA_ENTRIES = new Set(['.gitignore', 'fixtures', 'lib', 'tests', 'scripts', 'README.md', 'package.json', 'package-lock.json', 'playwright.config.mjs'])
const PACKAGE_REQUIRED = ['.claude-plugin', 'agents', 'bin', 'commands', 'hooks', 'scripts', 'skills', 'template', 'tests', 'README.md', 'CHANGELOG.md']

/**
 * The files of the package that go into a release, relative to the package root, plus the
 * top-level entries that were left out because they are not on the allow-list.
 */
export function packageFiles(root) {
  const files = []
  for (const name of PACKAGE_REQUIRED) {
    try {
      lstatSync(join(root, name))
    } catch {
      throw new SelectionError(`Required package entry is missing: ${join(root, name)}`, join(root, name))
    }
  }
  for (const name of PACKAGE_DIRS) {
    const path = join(root, name)
    let stats
    try {
      stats = lstatSync(path)
    } catch {
      continue
    }
    if (stats.isSymbolicLink()) throw new SelectionError(`Symbolic link not allowed: ${path}`, path)
    if (!stats.isDirectory()) throw new SelectionError(`Expected a folder: ${path}`, path)
    const exclude = name === 'qa' ? readdirSync(path).filter((entry) => !QA_ENTRIES.has(entry)) : []
    for (const file of collectFiles(path, { exclude })) files.push(`${name}/${file}`)
  }
  for (const name of PACKAGE_FILES) {
    const path = join(root, name)
    let stats
    try {
      stats = lstatSync(path)
    } catch {
      continue
    }
    if (stats.isSymbolicLink()) throw new SelectionError(`Symbolic link not allowed: ${path}`, path)
    if (!stats.isFile()) throw new SelectionError(`Expected a regular file: ${path}`, path)
    files.push(name)
  }
  const allowed = new Set([...PACKAGE_DIRS, ...PACKAGE_FILES])
  const notDistributed = readdirSync(root)
    .filter((name) => !allowed.has(name))
    .sort()
  return { files: files.sort(), notDistributed }
}

/**
 * Reads a regular file without following a symbolic link in its last component.
 * Returns the bytes and the file's stats, taken from the same open file.
 */
export function readRegularFile(path) {
  let fd
  try {
    fd = openSync(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0))
  } catch (error) {
    const reason = error.code === 'ELOOP' || error.code === 'EMLINK' ? 'Symbolic link not allowed' : `Cannot read (${error.code ?? error.message})`
    throw new SelectionError(`${reason}: ${path}`, path)
  }
  try {
    const stats = fstatSync(fd)
    if (!stats.isFile()) throw new SelectionError(`Not a regular file: ${path}`, path)
    return { data: readFileSync(fd), stats }
  } finally {
    closeSync(fd)
  }
}

export const sha256 = (data) => createHash('sha256').update(data).digest('hex')

// Codex prefixes installed plugin skills automatically. Project-local skills
// use their bare frontmatter name, which can collide with global installations.
export function projectSkill(file, data) {
  if (!file.endsWith('/SKILL.md')) return data
  const names = /^(---\r?\nname: )(accessibility|vercel-composition-patterns|vercel-react-best-practices|web-design-guidelines)(?=\r?\n)/
  return Buffer.from(data.toString('utf8').replace(names, '$1bcoders-$2'))
}

/** SHA-256 of a regular file (never through a symbolic link). */
export const hashFile = (path) => sha256(readRegularFile(path).data)

/**
 * Copies one selected file. The destination must not exist (`wx`), so a file or link planted at the
 * destination is never written through. Returns the SHA-256 of the bytes that were copied.
 */
export function copyFile(from, to, { keepTimes = false, projectSkillPath } = {}) {
  const { data: original, stats } = readRegularFile(from)
  const data = projectSkillPath ? projectSkill(projectSkillPath, original) : original
  mkdirSync(dirname(to), { recursive: true })
  writeFileSync(to, data, { flag: 'wx', mode: stats.mode & 0o777 })
  if (keepTimes) utimesSync(to, stats.atime, stats.mtime)
  return sha256(data)
}

/** Writes a file so that readers see either the old content or the new one, never a part. */
export function writeFileAtomic(path, data, { mode } = {}) {
  mkdirSync(dirname(path), { recursive: true })
  // The `.tmp` suffix is on the block list, so a temporary file left by a crash is never distributed.
  const temp = join(dirname(path), `.${process.pid}-${Math.random().toString(36).slice(2, 10)}.tmp`)
  try {
    writeFileSync(temp, data, { flag: 'wx', ...(mode === undefined ? {} : { mode }) })
    renameSync(temp, path)
  } catch (error) {
    rmSync(temp, { force: true })
    throw error
  }
}
