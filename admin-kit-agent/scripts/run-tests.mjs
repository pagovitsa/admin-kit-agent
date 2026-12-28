#!/usr/bin/env node
// The one way to run the package's tests. The README, verify.mjs and release.mjs all use it.
// Usage: node scripts/run-tests.mjs [--dir <folder>] [--strict] [--json <file>]
//   --dir     folder with the *.test.mjs files (default: tests/ of the package)
//   --strict  a skipped or todo test is a failure (the release uses this)
//   --json    also write the counts to this file
// Exit 0: at least one test ran and none failed. Exit 1: anything else, including "no test files"
// and "no test ran". Skipped tests are reported separately and never counted as passed.
//
// The test files are found here and handed to `node --test` one by one. `node --test <folder>`
// is not used: Node 20 accepts it and Node 24 treats the folder as a module to load.
import { spawnSync } from 'node:child_process'
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const options = { dir: join(root, 'tests'), strict: false, json: null }
for (let index = 0; index < args.length; index += 1) {
  const arg = args[index]
  if (arg === '--strict') options.strict = true
  else if (arg === '--dir' && args[index + 1]) options.dir = resolve(args[(index += 1)])
  else if (arg === '--json' && args[index + 1]) options.json = resolve(args[(index += 1)])
  else {
    console.error(`Unknown or incomplete option: ${arg}\nUsage: node scripts/run-tests.mjs [--dir <folder>] [--strict] [--json <file>]`)
    process.exit(1)
  }
}

const summary = { node: process.version, dir: options.dir, files: [], tests: 0, passed: 0, failed: 0, skipped: 0, todo: 0, cancelled: 0, ok: false, problems: [] }
const finish = () => {
  summary.ok = summary.problems.length === 0
  if (options.json) {
    mkdirSync(dirname(options.json), { recursive: true })
    writeFileSync(options.json, `${JSON.stringify(summary, null, 2)}\n`)
  }
  const counts = `${summary.tests} run, ${summary.passed} passed, ${summary.failed} failed, ${summary.skipped} skipped, ${summary.todo} todo, ${summary.cancelled} cancelled`
  const where = `Node ${process.version}, ${summary.files.length} test files`
  if (summary.ok) console.log(`\nTests OK: ${counts} (${where}).`)
  else console.error(`\nTests FAILED: ${counts} (${where}).\n${summary.problems.map((problem) => `  - ${problem}`).join('\n')}`)
  process.exit(summary.ok ? 0 : 1)
}

let names = []
try {
  names = readdirSync(options.dir)
    .filter((name) => name.endsWith('.test.mjs') && lstatSync(join(options.dir, name)).isFile())
    .sort()
} catch (error) {
  summary.problems.push(`cannot read ${options.dir}: ${error.code ?? error.message}`)
  finish()
}
if (names.length === 0) {
  summary.problems.push(`no test files (*.test.mjs) in ${options.dir}`)
  finish()
}
summary.files = names
const files = names.map((name) => join(options.dir, name))

// The human-readable report goes to the terminal; the same run also writes TAP to a file, and the
// counts are taken from there rather than trusted from the exit status alone.
const work = mkdtempSync(join(tmpdir(), 'admin-kit-tests-'))
const tap = join(work, 'report.tap')
const env = { ...process.env }
delete env.NODE_TEST_CONTEXT // set when this runner is itself started from a test; the child must report normally
const run = spawnSync(
  process.execPath,
  ['--test', '--test-reporter=spec', '--test-reporter-destination=stdout', '--test-reporter=tap', `--test-reporter-destination=${tap}`, ...files],
  { stdio: 'inherit', env },
)

let report = ''
try {
  report = readFileSync(tap, 'utf8')
} catch {
  // reported below
}
rmSync(work, { recursive: true, force: true })

const count = (label) => {
  const match = report.match(new RegExp(`^# ${label} (\\d+)$`, 'm'))
  return match ? Number(match[1]) : null
}
const counts = { tests: count('tests'), passed: count('pass'), failed: count('fail'), skipped: count('skipped'), todo: count('todo'), cancelled: count('cancelled') }
if (Object.values(counts).some((value) => value === null)) {
  summary.problems.push('the test run produced no readable summary')
} else {
  Object.assign(summary, counts)
  // Node 20 reports a test file that defines no test as one passing test named after the file.
  const emptyFiles = files.filter((file) => new RegExp(`^ok \\d+ - ${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'm').test(report))
  for (const file of emptyFiles) summary.problems.push(`${file} defines no test`)
  summary.tests -= emptyFiles.length
  summary.passed -= emptyFiles.length
  if (summary.tests <= 0 || summary.passed <= 0) summary.problems.push('no test ran')
  if (summary.failed > 0) summary.problems.push(`${summary.failed} failed`)
  if (summary.cancelled > 0) summary.problems.push(`${summary.cancelled} cancelled`)
  if (summary.passed + summary.failed + summary.skipped + summary.todo + summary.cancelled !== summary.tests) {
    summary.problems.push('the counts of the test run do not add up')
  }
  if (options.strict && summary.skipped + summary.todo > 0) {
    summary.problems.push(`${summary.skipped} skipped and ${summary.todo} todo: not allowed with --strict`)
  }
}
if (run.error) summary.problems.push(`node --test could not start: ${run.error.message}`)
else if (run.signal) summary.problems.push(`node --test was stopped by ${run.signal}`)
else if (run.status !== 0 && summary.problems.length === 0) summary.problems.push(`node --test ended with exit status ${run.status}`)
finish()
