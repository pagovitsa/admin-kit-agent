// The shared file selection, the kit marker and the version check (audit K2, M2, M3).
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { SelectionError, blockReason, collectFiles, copyFile, isEnvFile, packageFiles, readRegularFile } from '../scripts/_files.mjs'
import { findKit, readKit } from '../scripts/_kit.mjs'
import { checkVersions } from '../scripts/_version.mjs'
import { makeMiniPlugin, makeWork, node, pkgRoot, readJson, write } from './_helpers.mjs'

let work
let n = 0
const fresh = () => {
  const dir = join(work, `case-${(n += 1)}`)
  mkdirSync(dir)
  return dir
}
before(() => {
  work = makeWork('admin-kit-files')
})
after(() => rmSync(work, { recursive: true, force: true }))

// --- names -------------------------------------------------------------------------------------

test('env rule: every name that starts with .env is blocked, in any letter case', () => {
  for (const name of ['.env', '.env.local', '.env.production', '.envrc', '.env-backup', '.env_old', '.ENV', '.ENV.PROD', '.Env.Local', '.env.example.local', '.ENV.EXAMPLE']) {
    assert.equal(isEnvFile(name), true, name)
    assert.ok(blockReason(name), name)
  }
})

test('env rule: .env.example is the only exception; ordinary names are allowed', () => {
  for (const name of ['.env.example', 'env.ts', 'environment.ts', 'my.env', 'README.md', '.prettierrc.json', '.gitignore', 'gitignore']) {
    assert.equal(isEnvFile(name), false, name)
    assert.equal(blockReason(name), null, name)
  }
})

test('dependencies, build output, caches, logs, temporary and local-settings names are blocked', () => {
  const blocked = [
    'node_modules', 'Node_Modules', '.next', '.turbo', '.vercel', '.cache', '.eslintcache', '.git', '.claude', '.agents', '.vscode', '.idea', '.npmrc',
    'settings.local.json', 'CLAUDE.local.md', '.DS_Store', 'Thumbs.db', 'debug.log', 'npm-debug.LOG', 'tsconfig.tsbuildinfo', 'x.tmp', 'x.temp',
    'x.swp', 'x.bak', 'x.orig', 'backup~', 'test-results', 'playwright-report', '.ui-check', 'server.pem', 'private.key',
  ] // prettier-ignore
  for (const name of blocked) assert.ok(blockReason(name), name)
})

// --- walking -----------------------------------------------------------------------------------

test('selection returns sorted regular files and prunes blocked names at any depth', () => {
  const dir = fresh()
  for (const file of ['b.ts', 'a/z.ts', 'a/b/c/.env.example', 'a/b/c/.envrc', 'a/b/c/.env-backup', 'a/b/c/.ENV.PROD', 'a/node_modules/x/index.js', '.next/cache/x', 'a/debug.log', '.claude/settings.json']) {
    write(join(dir, file), 'x')
  }
  assert.deepEqual(collectFiles(dir), ['a/b/c/.env.example', 'a/z.ts', 'b.ts'])
})

test('selection honours the extra exclusions of one caller', () => {
  const dir = fresh()
  for (const file of ['next-env.d.ts', 'src/next-env.d.ts', 'out/index.html', 'src/out/keep.ts']) write(join(dir, file), 'x')
  assert.deepEqual(collectFiles(dir, { exclude: ['next-env.d.ts', 'out'] }), ['src/next-env.d.ts', 'src/out/keep.ts'])
})

test('selection rejects a symbolic link to a file and names it', () => {
  const dir = fresh()
  write(join(dir, 'real.txt'), 'x')
  symlinkSync('real.txt', join(dir, 'alias'))
  assert.throws(
    () => collectFiles(dir),
    (error) => error instanceof SelectionError && error.path === join(dir, 'alias') && /Symbolic link/.test(error.message),
  )
})

test('selection rejects a symbolic link to a folder, also deep in the tree', () => {
  const dir = fresh()
  const outside = fresh()
  write(join(outside, 'package.json'), '{}')
  mkdirSync(join(dir, 'src/deep'), { recursive: true })
  symlinkSync(outside, join(dir, 'src/deep/outside'))
  assert.throws(() => collectFiles(dir), (error) => error.path === join(dir, 'src/deep/outside'))
})

test('selection rejects a dangling symbolic link', () => {
  const dir = fresh()
  symlinkSync('nowhere', join(dir, 'dangling'))
  assert.throws(() => collectFiles(dir), SelectionError)
})

test('selection rejects a root that is itself a symbolic link', () => {
  const real = fresh()
  write(join(real, 'a.txt'), 'x')
  const link = join(work, `root-link-${n}`)
  symlinkSync(real, link)
  assert.throws(() => collectFiles(link), SelectionError)
})

test('selection rejects a special file (FIFO) and names it', (t) => {
  const dir = fresh()
  const fifo = join(dir, 'pipe')
  if (spawnSync('mkfifo', [fifo]).status !== 0) return t.skip('this system cannot create a FIFO')
  assert.throws(() => collectFiles(dir), (error) => error instanceof SelectionError && error.path === fifo && /FIFO/.test(error.message))
})

test('a link below a blocked name is pruned with it, never followed', () => {
  const dir = fresh()
  write(join(dir, 'a.ts'), 'x')
  mkdirSync(join(dir, 'node_modules/.bin'), { recursive: true })
  symlinkSync('../tool.js', join(dir, 'node_modules/.bin/tool'))
  assert.deepEqual(collectFiles(dir), ['a.ts'])
})

test('reading a selected file never follows a link put there after the selection', () => {
  const dir = fresh()
  write(join(dir, 'secret.txt'), 'SECRET')
  write(join(dir, 'a.ts'), 'x')
  assert.deepEqual(collectFiles(dir, { exclude: ['secret.txt'] }), ['a.ts'])
  unlinkSync(join(dir, 'a.ts'))
  symlinkSync('secret.txt', join(dir, 'a.ts'))
  assert.throws(() => readRegularFile(join(dir, 'a.ts')), SelectionError)
  assert.throws(() => copyFile(join(dir, 'a.ts'), join(dir, 'copy.ts')), SelectionError)
})

test('copying refuses to write over an existing destination', () => {
  const dir = fresh()
  write(join(dir, 'a.ts'), 'new')
  write(join(dir, 'dest.ts'), 'old')
  assert.throws(() => copyFile(join(dir, 'a.ts'), join(dir, 'dest.ts')), /EEXIST/)
})

// --- package allow-list ------------------------------------------------------------------------

test('the release selection is an allow-list: other top-level entries are left out and reported', () => {
  const plugin = makeMiniPlugin(fresh())
  write(join(plugin, 'notes-private.txt'), 'x')
  write(join(plugin, 'drafts/idea.md'), 'x')
  write(join(plugin, 'admin-kit-agent-0.0.1.zip'), 'x')
  const { files, notDistributed } = packageFiles(plugin)
  assert.deepEqual(notDistributed, ['admin-kit-agent-0.0.1.zip', 'drafts', 'notes-private.txt'])
  assert.ok(files.includes('template/package.json') && files.includes('scripts/_files.mjs') && files.includes('README.md'))
  assert.ok(files.every((file) => !/^(drafts|notes-private|admin-kit-agent-0)/.test(file)))
})

test('the release selection fails on a link in template, skills, agents or at the top level', () => {
  for (const where of ['template/alias', 'template/src/app/alias', 'skills/demo/alias', 'agents/alias', 'README.md']) {
    const plugin = makeMiniPlugin(fresh())
    write(join(plugin, 'outside.txt'), 'OUTSIDE')
    rmSync(join(plugin, where), { force: true })
    symlinkSync(join(plugin, 'outside.txt'), join(plugin, where))
    assert.throws(() => packageFiles(plugin), (error) => error instanceof SelectionError && error.path === join(plugin, where), where)
  }
})

test('the release selection fails when a required part is missing', () => {
  const plugin = makeMiniPlugin(fresh())
  rmSync(join(plugin, 'hooks'), { recursive: true })
  assert.throws(() => packageFiles(plugin), /hooks/)
})

test('the real package selects without error and contains no blocked name', () => {
  const { files } = packageFiles(pkgRoot)
  assert.ok(files.length > 100)
  for (const file of files) for (const part of file.split('/')) assert.equal(blockReason(part), null, file)
})

// --- kit marker --------------------------------------------------------------------------------

test('kit marker: an adminKit object with a semantic version is a kit', () => {
  const dir = fresh()
  write(join(dir, 'package.json'), JSON.stringify({ adminKit: { version: '0.3.0' } }))
  assert.deepEqual(readKit(dir), { root: dir, version: '0.3.0' })
})

test('kit marker: an empty object, a missing or malformed version, or a look-alike layout is not a kit', () => {
  for (const pkg of [{ adminKit: {} }, { adminKit: { version: '' } }, { adminKit: { version: 'latest' } }, { adminKit: { version: 3 } }, { adminKit: true }, { adminKit: null }, { adminKit: '0.3.0' }, { name: 'x' }]) {
    const dir = fresh()
    write(join(dir, 'package.json'), JSON.stringify(pkg))
    write(join(dir, 'src/components/ui/button.tsx'), 'x')
    assert.equal(readKit(dir), null, JSON.stringify(pkg))
  }
  const broken = fresh()
  write(join(broken, 'package.json'), '{ not json')
  assert.equal(readKit(broken), null)
})

test('kit marker: the nearest project above a folder is found, also in a monorepo', () => {
  const repo = fresh()
  write(join(repo, 'package.json'), JSON.stringify({ name: 'monorepo' }))
  write(join(repo, 'apps/a/package.json'), JSON.stringify({ adminKit: { version: '0.3.0' } }))
  write(join(repo, 'apps/a/src/x/y.ts'), 'x')
  assert.equal(findKit(join(repo, 'apps/a/src/x')).root, join(repo, 'apps/a'))
  assert.equal(findKit(join(repo, 'apps')), null)
})

test('kit-info: exit 0 with root and versions inside a kit, exit 1 outside, exit 2 on bad usage', () => {
  const plugin = makeMiniPlugin(fresh(), { version: '1.2.3' })
  const project = fresh()
  write(join(project, 'package.json'), JSON.stringify({ adminKit: { version: '1.0.0' } }))
  mkdirSync(join(project, 'src'))
  const inside = node([join(plugin, 'scripts/kit-info.mjs'), join(project, 'src')])
  assert.equal(inside.status, 0, inside.stderr)
  assert.deepEqual(JSON.parse(inside.stdout), { kit: true, root: project, version: '1.0.0', pluginVersion: '1.2.3', sameVersion: false, dependenciesInstalled: false })

  const foreign = fresh()
  write(join(foreign, 'package.json'), JSON.stringify({ name: 'other' }))
  write(join(foreign, 'src/components/ui/button.tsx'), 'x')
  const outside = node([join(plugin, 'scripts/kit-info.mjs'), foreign])
  assert.equal(outside.status, 1)
  assert.equal(JSON.parse(outside.stdout).kit, false)

  assert.equal(node([join(plugin, 'scripts/kit-info.mjs'), join(foreign, 'missing')]).status, 2)
})

// --- versions ----------------------------------------------------------------------------------

test('version check passes when every place agrees', () => {
  const plugin = makeMiniPlugin(fresh())
  assert.deepEqual(checkVersions(plugin).problems, [])
  assert.equal(node([join(plugin, 'scripts/check-version.mjs')]).status, 0)
})

const edits = {
  'template/package.json version': (dir) => edit(join(dir, 'template/package.json'), (pkg) => (pkg.version = '9.9.9')),
  'template/package.json adminKit.version': (dir) => edit(join(dir, 'template/package.json'), (pkg) => (pkg.adminKit.version = '9.9.9')),
  'template/package-lock.json version': (dir) => edit(join(dir, 'template/package-lock.json'), (lock) => (lock.version = '9.9.9')),
  'template/package-lock.json packages[""].version': (dir) => edit(join(dir, 'template/package-lock.json'), (lock) => (lock.packages[''].version = '9.9.9')),
  'scripts/backend/package-lock.json version': (dir) => edit(join(dir, 'scripts/backend/package-lock.json'), (lock) => (lock.version = '9.9.9')),
  'scripts/backend/package-lock.json packages[""].version': (dir) => edit(join(dir, 'scripts/backend/package-lock.json'), (lock) => (lock.packages[''].version = '9.9.9')),
  '.claude-plugin/plugin.json version': (dir) => edit(join(dir, '.claude-plugin/plugin.json'), (plugin) => (plugin.version = '9.9.9')),
  'CHANGELOG.md newest heading': (dir) => writeFileSync(join(dir, 'CHANGELOG.md'), '# Changelog\n\n## 9.9.9\n\n## 1.2.3\n'),
}
function edit(file, change) {
  const json = readJson(file)
  change(json)
  writeFileSync(file, JSON.stringify(json, null, 2))
}

for (const [field, change] of Object.entries(edits)) {
  test(`version check reports a mismatch in: ${field}`, () => {
    const plugin = makeMiniPlugin(fresh())
    change(plugin)
    const { problems } = checkVersions(plugin)
    assert.ok(problems.length > 0)
    const result = node([join(plugin, 'scripts/check-version.mjs')])
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Version mismatch/)
    assert.match(result.stderr, /9\.9\.9/)
  })
}

test('version check rejects a version that is not a semantic version', () => {
  const plugin = makeMiniPlugin(fresh(), { version: 'next' })
  assert.ok(checkVersions(plugin).problems.some((problem) => /semantic version/.test(problem)))
})

test('the real package agrees on its version', () => {
  assert.deepEqual(checkVersions(pkgRoot).problems, [])
})

// --- the builder agent and the init command use the same rule (M2) -----------------------------

test('the builder agent and the init command identify a kit by its marker and never scaffold into one', async () => {
  const { readFileSync } = await import('node:fs')
  const builder = readFileSync(join(pkgRoot, 'agents/admin-kit-builder.md'), 'utf8')
  const init = readFileSync(join(pkgRoot, 'commands/init.md'), 'utf8')
  for (const text of [builder, init]) {
    assert.match(text, /kit-info\.mjs/)
    assert.match(text, /adminKit/)
  }
  assert.match(builder, /Inside a kit project: never scaffold/)
  assert.doesNotMatch(builder, /does not contain the kit yet \(no `src\/components\/ui\/button\.tsx`\)/, 'the 0.2.0 look-alike test is gone')
  // The extensions the builder is told about are the ones the hook covers.
  const hook = readFileSync(join(pkgRoot, 'hooks/format-and-lint.mjs'), 'utf8')
  for (const name of ['PRETTIER_EXTENSIONS', 'ESLINT_EXTENSIONS']) {
    const list = hook.match(new RegExp(`${name} = \\[([^\\]]+)\\]`))[1].replace(/['\s]/g, '').split(',')
    assert.ok(builder.replace(/\s+/g, ' ').includes(list.join(' ')), `${name} documented in the builder agent`)
  }
})

test('release includes QA sources and fixtures, but excludes all QA reports and local outputs', () => {
  const plugin = makeMiniPlugin(fresh())
  const included = ['qa/tests/routes.spec.mjs', 'qa/scripts/run.mjs', 'qa/fixtures/bcoders.pdf', 'qa/package-lock.json']
  const excluded = ['qa/results/report.json', 'qa/results-baseline-0.2.0/routes.json', 'qa/local-run/screenshots/example.png', 'qa/node_modules/demo/index.js', 'qa/report.json']
  for (const file of [...included, ...excluded]) write(join(plugin, file), 'fixture')
  assert.deepEqual(packageFiles(plugin).files.filter((path) => path.startsWith('qa/')), included.sort())
})

test('version check includes both QA manifests when present, preserving small packages without QA', () => {
  const plugin = makeMiniPlugin(fresh())
  const pkg = join(plugin, 'qa/package.json')
  const lock = join(plugin, 'qa/package-lock.json')
  const version = '1.2.3'
  assert.deepEqual(checkVersions(plugin).problems, [])
  write(pkg, JSON.stringify({ version }))
  assert.ok(checkVersions(plugin).problems.some((message) => message.includes('qa/package-lock.json')))
  write(lock, JSON.stringify({ version, packages: { '': { version } } }))
  assert.deepEqual(checkVersions(plugin).problems, [])
  edit(pkg, (json) => (json.version = '1.0.0'))
  edit(lock, (json) => {
    json.version = '0.1.0'
    json.packages[''].version = '0.2.0'
  })
  assert.equal(checkVersions(plugin).problems.filter((message) => message.startsWith('qa/')).length, 3)
})

test('marketplace snapshot excludes installed QA dependencies and local reports', () => {
  const dir = fresh()
  const src = makeMiniPlugin(join(dir, 'plugin'))
  write(join(src, '.claude-plugin/marketplace.json'), '{}')
  write(join(src, 'qa/node_modules/demo/index.js'), 'local')
  write(join(src, 'qa/results/index.json'), '{}')
  write(join(src, 'qa/tests/example.mjs'), 'test')
  const target = join(dir, 'Clean copy')
  const result = node([join(src, 'scripts/prepare-marketplace.mjs'), target])
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(collectFiles(target), packageFiles(src).files)
  assert.deepEqual(collectFiles(join(target, 'qa')), ['tests/example.mjs'])
})

test('marketplace preparation refuses to replace an existing path or nest in its source', () => {
  const dir = fresh()
  const src = makeMiniPlugin(join(dir, 'plugin'))
  write(join(src, '.claude-plugin/marketplace.json'), '{}')
  const script = join(src, 'scripts/prepare-marketplace.mjs')
  assert.equal(node([script, dir]).status, 1)
  assert.equal(node([script, join(src, 'copy')]).status, 1)
  assert.equal(readJson(join(src, '.claude-plugin/plugin.json')).version, '1.2.3')
})
