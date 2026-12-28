#!/usr/bin/env node
// Run from the source plugin against a candidate ZIP. Both Node runtimes must have npm next to node.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve, dirname, delimiter } from 'node:path'
import { fileURLToPath } from 'node:url'
import { packageFiles, readRegularFile } from './_files.mjs'
import { ARCHIVE_FOLDER, verifyArchive } from './_zip.mjs'
import { checkVersions } from './_version.mjs'

const source = dirname(dirname(fileURLToPath(import.meta.url)))
const { version, problems } = checkVersions(source)
if (problems.length) throw Error(problems.join('\n'))
const zip = resolve(process.argv[2] || join(source, '..', ARCHIVE_FOLDER + '-' + version + '.zip'))
const out = resolve(process.argv[3] || join(source, '..', 'qa-' + version + '-' + Date.now()))
const nodes = [process.env.NODE20, process.env.NODE24]
if (!nodes.every(Boolean)) throw Error('Set NODE20 and NODE24 to absolute node executables')
const digest = (data) => createHash('sha256').update(data).digest('hex')
const inventory = new Map(
  packageFiles(source).files.map((name) => [
    ARCHIVE_FOLDER + '/' + name,
    digest(readRegularFile(join(source, name)).data),
  ]),
)
const files = verifyArchive(zip, inventory)
const sha256 = digest(readFileSync(zip))
mkdirSync(out)
const scratch = mkdtempSync(join(tmpdir(), 'admin-kit-release-'))
const results = { version, sha256, files, ok: false, steps: [] }
function save(name, data) {
  writeFileSync(join(out, name + '.json'), JSON.stringify(data, null, 2) + '\n')
}
function run(label, dir, node, command, args, env = {}) {
  const start = Date.now()
  console.log(new Date().toISOString(), label)
  const r = spawnSync(command, args, {
    cwd: dir,
    env: {
      ...process.env,
      PATH: dirname(node) + delimiter + process.env.PATH,
      BASE_URL: '',
      NEXT_TELEMETRY_DISABLED: '1',
      ...env,
    },
    stdio: 'inherit',
  })
  results.steps.push({ label, exit: r.status, signal: r.signal, ms: Date.now() - start })
  save('release', results)
  if (r.status !== 0) throw r.error || Error(label + ' failed')
}
try {
  run('unpack', scratch, nodes[1], 'unzip', ['-q', zip])
  const plugin = join(scratch, ARCHIVE_FOLDER)
  const qa = join(plugin, 'qa')
  const licenses = {}
  for (const dir of ['template', 'qa']) {
    const lock = JSON.parse(readFileSync(join(plugin, dir, 'package-lock.json'), 'utf8'))
    licenses[dir] = Object.entries(lock.packages)
      .filter(([p]) => p)
      .map(([path, p]) => ({
        path,
        version: p.version,
        license: p.license || 'unspecified',
        optional: !!p.optional,
        dev: !!p.dev,
      }))
  }
  save('licenses', licenses)
  const projects = []
  for (const [index, node] of nodes.entries()) {
    const major = [20, 24][index]
    const version = spawnSync(node, ['-v'], { encoding: 'utf8' }).stdout?.trim()
    if (!version?.startsWith('v' + major + '.')) throw Error('Wrong NODE' + major)
    const project = join(scratch, 'Δοκιμή ' + major)
    projects.push(project)
    run(version + ' plugin tests', plugin, node, node, [
      'scripts/run-tests.mjs',
      '--strict',
      '--json',
      join(out, 'plugin-' + major + '.json'),
    ])
    run(version + ' scaffold', scratch, node, join(plugin, 'bin/admin-kit-scaffold'), [project])
    run(version + ' ci', project, node, 'npm', ['ci', '--no-fund', '--no-audit', '--prefer-offline'])
    run(version + ' check', project, node, 'npm', ['run', 'check'])
    const unit = join(out, 'unit-' + major + '.json')
    run(version + ' unit report', project, node, node, [
      'node_modules/vitest/vitest.mjs',
      'run',
      '--reporter=json',
      '--outputFile=' + unit,
    ])
    const stats = JSON.parse(readFileSync(unit))
    if (!stats.numTotalTests || stats.numTotalTests !== stats.numPassedTests)
      throw Error('Incomplete Vitest run')
  }
  const qaNode = nodes[1]
  run('QA ci', qa, qaNode, 'npm', ['ci', '--no-fund', '--no-audit', '--prefer-offline'])
  run('Playwright browsers', qa, qaNode, qaNode, [
    'node_modules/playwright/cli.js',
    'install',
    'chromium',
    'firefox',
    'webkit',
    '--only-shell',
  ])
  for (const [index, node] of nodes.entries()) {
    const major = [20, 24][index]
    run('Browser QA ' + major, qa, qaNode, qaNode, ['scripts/run.mjs'], {
      PROJECT_DIR: projects[index],
      SERVER_NODE: node,
      PORT: String(Number(process.env.PORT || 3360) + index),
      RESULTS_DIR: join(out, 'browser-' + major),
    })
  }
  if (digest(readFileSync(zip)) !== sha256) throw Error('ZIP changed during verification')
  results.ok = true
} finally {
  save('release', results)
  rmSync(scratch, { recursive: true, force: true })
}
