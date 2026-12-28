#!/usr/bin/env node
// The full plugin-side verification, in one command. Usage:
//   node scripts/verify.mjs [--source <project-folder>] [--require-source] [--strict] [--json <file>]
// Steps (all of them run, even after a failure, so one run shows everything that is wrong):
//   1. versions       every version field of the package agrees (scripts/_version.mjs)
//   2. files          the release file selection has no link, special file or missing part
//   3. template       template/ equals the working project and template.manifest.json
//   4. skills         the working project's skill and agent copies equal the plugin's
//   5. tests          scripts/run-tests.mjs
// --source           the working project (default: ../admin-kit next to the plugin)
// --require-source   fail when the working project is not there (the release uses this)
// --strict           a skipped test is a failure (the release uses this)
// --json             also write the result of every step to this file
// Without the working project (for example in an unpacked archive), step 3 compares template/ with
// template.manifest.json only and step 4 is reported as "not run"; the output says so.
// Exit 0: every step that ran passed. Exit 1: at least one step failed.
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { packageFiles } from './_files.mjs'
import { readKit } from './_kit.mjs'
import { checkVersions } from './_version.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const options = { source: join(root, '..', 'admin-kit'), requireSource: false, strict: false, json: null }
for (let index = 0; index < args.length; index += 1) {
  const arg = args[index]
  if (arg === '--require-source') options.requireSource = true
  else if (arg === '--strict') options.strict = true
  else if (arg === '--source' && args[index + 1]) options.source = resolve(args[(index += 1)])
  else if (arg === '--json' && args[index + 1]) options.json = resolve(args[(index += 1)])
  else {
    console.error(`Unknown or incomplete option: ${arg}\nUsage: node scripts/verify.mjs [--source <project-folder>] [--require-source] [--strict] [--json <file>]`)
    process.exit(1)
  }
}

const steps = []
const record = (name, status, detail) => {
  steps.push({ name, status, detail })
  console.log(`[${status}] ${name}: ${detail}`)
}
const script = (name, scriptArgs) => {
  const env = { ...process.env }
  delete env.NODE_TEST_CONTEXT
  return spawnSync(process.execPath, [join(root, 'scripts', name), ...scriptArgs], { stdio: 'inherit', env }).status
}

console.log(`Verifying ${root} with Node ${process.version}\n`)

const versions = checkVersions(root)
if (versions.problems.length === 0) record('versions', 'pass', `${versions.version} in ${Object.keys(versions.fields).length} places`)
else record('versions', 'FAIL', versions.problems.join('; '))

try {
  const { files, notDistributed } = packageFiles(root)
  record('files', 'pass', `${files.length} files selected for a release${notDistributed.length ? `; not distributed: ${notDistributed.join(', ')}` : ''}`)
} catch (error) {
  record('files', 'FAIL', error.message)
}

const hasSource = readKit(options.source) !== null
if (hasSource) {
  const template = script('sync-template.mjs', [options.source, '--check'])
  record('template', template === 0 ? 'pass' : 'FAIL', template === 0 ? `in sync with ${options.source}` : `not in sync with ${options.source} (see above)`)
  const skills = script('sync-template.mjs', [options.source, '--verify-skills'])
  record('skills', skills === 0 ? 'pass' : 'FAIL', skills === 0 ? `copies in ${options.source} equal the plugin` : `copies in ${options.source} differ (see above; --fix-skills repairs them)`)
} else if (options.requireSource) {
  record('template', 'FAIL', `the working project was not found at ${options.source}`)
  record('skills', 'FAIL', `the working project was not found at ${options.source}`)
} else {
  const template = script('sync-template.mjs', ['--check', '--manifest-only'])
  record(
    'template',
    template === 0 ? 'pass' : 'FAIL',
    `${template === 0 ? 'matches' : 'differs from'} template.manifest.json; NOT compared with a working project (none at ${options.source})`,
  )
  record('skills', 'not run', `no working project at ${options.source}`)
}

const tests = script('run-tests.mjs', options.strict ? ['--strict'] : [])
record('tests', tests === 0 ? 'pass' : 'FAIL', tests === 0 ? 'see the counts above' : 'see above')

const failed = steps.filter((step) => step.status === 'FAIL')
const notRun = steps.filter((step) => step.status === 'not run')
if (options.json) {
  mkdirSync(dirname(options.json), { recursive: true })
  writeFileSync(options.json, `${JSON.stringify({ node: process.version, root, ok: failed.length === 0, steps }, null, 2)}\n`)
}
console.log(
  failed.length === 0
    ? `\nVerification passed${notRun.length ? ` (${notRun.map((step) => step.name).join(', ')} not run)` : ''}.`
    : `\nVerification FAILED: ${failed.map((step) => step.name).join(', ')}.`,
)
process.exit(failed.length === 0 ? 0 : 1)
