// The test runner, the verification and the release archive, as real processes on a small but
// complete copy of the package (audit K2, S3, M3).
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { delimiter, dirname, join } from 'node:path'
import { after, before, test } from 'node:test'
import { sha256 } from '../scripts/_files.mjs'
import { readArchive } from '../scripts/_zip.mjs'
import { existsSync, makeMiniPlugin, makeWork, node, readJson, write } from './_helpers.mjs'

let work
let n = 0
/** A fresh mini package in its own folder; archives go to `out` next to it. */
function fixture(options) {
  const base = join(work, `case-${(n += 1)}`)
  const plugin = makeMiniPlugin(join(base, 'admin-kit-agent'), options)
  recordTemplate(plugin)
  const out = join(base, 'out')
  mkdirSync(out)
  return { base, plugin, out, archive: join(out, `admin-kit-agent-${options?.version ?? '1.2.3'}.zip`) }
}
/** Records template/ as synced, as a real sync would have done. */
const recordTemplate = (plugin) => assert.equal(node([join(plugin, 'scripts/sync-template.mjs'), '--init-manifest', '--force']).status, 0)
/** Runs the release. `--replace` is always given, so a refusal in a test has the cause the test set up. */
const release = (fx, args = [], env) => node([join(fx.plugin, 'scripts/release.mjs'), '--allow-missing-source', '--replace', '--out-dir', fx.out, ...args], { env })
const releaseNoReplace = (fx) => node([join(fx.plugin, 'scripts/release.mjs'), '--allow-missing-source', '--out-dir', fx.out])
const runTests = (plugin, args = []) => node([join(plugin, 'scripts/run-tests.mjs'), ...args])
const names = (archive) => readArchive(archive).map((entry) => entry.name).sort()
/** Puts an earlier archive in place and returns a check that it is byte-for-byte untouched. */
function existingArchive(fx) {
  writeFileSync(fx.archive, 'EARLIER ARCHIVE')
  writeFileSync(`${fx.archive}.sha256`, 'EARLIER CHECKSUM')
  return () => {
    assert.equal(readFileSync(fx.archive, 'utf8'), 'EARLIER ARCHIVE', 'the earlier archive is untouched')
    assert.equal(readFileSync(`${fx.archive}.sha256`, 'utf8'), 'EARLIER CHECKSUM')
    assert.deepEqual(readdirSync(fx.out).sort(), ['admin-kit-agent-1.2.3.zip', 'admin-kit-agent-1.2.3.zip.sha256'], 'no temporary file is left')
  }
}

before(() => {
  work = makeWork('admin-kit-release')
})
after(() => rmSync(work, { recursive: true, force: true }))

// --- test runner (S3) --------------------------------------------------------------------------

test('runner: finds the *.test.mjs files itself, runs them and reports the counts', () => {
  const { plugin, base } = fixture()
  write(join(plugin, 'tests/b.test.mjs'), "import { test } from 'node:test'\ntest('b1', () => {})\ntest('b2', () => {})\n")
  write(join(plugin, 'tests/_helper.mjs'), "throw new Error('helpers are not test files')\n")
  write(join(plugin, 'tests/notes.md'), 'x')
  const json = join(base, 'results/tests.json')
  const result = runTests(plugin, ['--json', json])
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.match(result.stdout, /Tests OK: 3 run, 3 passed, 0 failed, 0 skipped, 0 todo, 0 cancelled \(Node v[\d.]+, 2 test files\)/)
  const summary = readJson(json)
  assert.deepEqual([summary.ok, summary.tests, summary.passed, summary.failed, summary.skipped], [true, 3, 3, 0, 0])
  assert.deepEqual(summary.files, ['b.test.mjs', 'sample.test.mjs'])
  assert.equal(summary.node, process.version)
})

test('runner: a folder without test files is a failure', () => {
  const { plugin } = fixture()
  rmSync(join(plugin, 'tests/sample.test.mjs'))
  write(join(plugin, 'tests/helper.mjs'), '')
  const result = runTests(plugin)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /no test files/)
})

test('runner: a missing tests folder is a failure', () => {
  const { plugin } = fixture()
  rmSync(join(plugin, 'tests'), { recursive: true })
  assert.equal(runTests(plugin).status, 1)
})

test('runner: test files that define no test are a failure ("no test ran")', () => {
  const { plugin } = fixture()
  writeFileSync(join(plugin, 'tests/sample.test.mjs'), 'export const nothing = true\n')
  const result = runTests(plugin)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /no test ran/)
})

test('runner: a failing test is a failure and is counted', () => {
  const { plugin } = fixture()
  write(join(plugin, 'tests/bad.test.mjs'), "import { test } from 'node:test'\ntest('bad', () => { throw new Error('boom') })\n")
  const result = runTests(plugin)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Tests FAILED: 2 run, 1 passed, 1 failed/)
})

test('runner: a test file that crashes while loading is a failure', () => {
  const { plugin } = fixture()
  write(join(plugin, 'tests/crash.test.mjs'), "throw new Error('cannot load')\n")
  assert.equal(runTests(plugin).status, 1)
})

test('runner: skipped tests are reported separately, never as passed; --strict makes them a failure', () => {
  const { plugin } = fixture()
  write(join(plugin, 'tests/skip.test.mjs'), "import { test } from 'node:test'\ntest('skipped', { skip: true }, () => {})\ntest('later', { todo: true }, () => {})\n")
  const relaxed = runTests(plugin)
  assert.equal(relaxed.status, 0, relaxed.stderr)
  assert.match(relaxed.stdout, /Tests OK: 3 run, 1 passed, 0 failed, 1 skipped, 1 todo/)
  const strict = runTests(plugin, ['--strict'])
  assert.equal(strict.status, 1)
  assert.match(strict.stderr, /1 skipped and 1 todo: not allowed with --strict/)
})

test('runner: only skipped tests means no test ran', () => {
  const { plugin } = fixture()
  writeFileSync(join(plugin, 'tests/sample.test.mjs'), "import { test } from 'node:test'\ntest('skipped', { skip: true }, () => {})\n")
  const result = runTests(plugin)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /no test ran/)
})

// --- verification ------------------------------------------------------------------------------

test('verify: passes on a consistent package and says which steps did not run without a working project', () => {
  const { plugin, base } = fixture()
  const json = join(base, 'verify.json')
  const result = node([join(plugin, 'scripts/verify.mjs'), '--json', json])
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.match(result.stdout, /\[pass\] versions: 1\.2\.3/)
  assert.match(result.stdout, /NOT compared with a working project/)
  assert.match(result.stdout, /\[not run\] skills/)
  assert.match(result.stdout, /Verification passed \(skills not run\)/)
  assert.deepEqual(readJson(json).steps.map((step) => [step.name, step.status]), [['versions', 'pass'], ['files', 'pass'], ['template', 'pass'], ['skills', 'not run'], ['tests', 'pass']])
})

test('verify: --require-source fails when the working project is missing', () => {
  const { plugin } = fixture()
  const result = node([join(plugin, 'scripts/verify.mjs'), '--require-source'])
  assert.equal(result.status, 1)
  assert.match(result.stdout, /\[FAIL\] template: the working project was not found/)
})

test('verify: reports every failing step in one run', () => {
  const { plugin } = fixture()
  const pkg = readJson(join(plugin, 'template/package.json'))
  pkg.adminKit.version = '0.0.1'
  writeFileSync(join(plugin, 'template/package.json'), JSON.stringify(pkg))
  symlinkSync('README.md', join(plugin, 'skills/demo/link.md'))
  write(join(plugin, 'tests/bad.test.mjs'), "import { test } from 'node:test'\ntest('bad', () => { throw new Error('boom') })\n")
  const result = node([join(plugin, 'scripts/verify.mjs')])
  assert.equal(result.status, 1)
  assert.match(result.stdout, /Verification FAILED: versions, files, template, tests\./)
})

// --- release (K2, M3) --------------------------------------------------------------------------

test('release: builds an archive whose entries are exactly the selected files, with a checksum file', () => {
  const fx = fixture()
  write(join(fx.plugin, 'template/.env'), 'SECRET')
  write(join(fx.plugin, 'template/src/a/b/.envrc'), 'SECRET')
  write(join(fx.plugin, 'template/src/a/b/.env-backup'), 'SECRET')
  write(join(fx.plugin, 'template/src/a/b/.ENV.PROD'), 'SECRET')
  write(join(fx.plugin, 'template/node_modules/pkg/index.js'), 'x')
  write(join(fx.plugin, 'template/.next/cache/x'), 'x')
  write(join(fx.plugin, 'hooks/debug.log'), 'x')
  write(join(fx.plugin, 'scripts/settings.local.json'), '{}')
  write(join(fx.plugin, 'private-notes.txt'), 'not on the allow-list')
  write(join(fx.plugin, 'qa/tests/check.mjs'), 'x')
  write(join(fx.plugin, 'qa/node_modules/dep/index.js'), 'x')

  const result = release(fx)
  assert.equal(result.status, 0, result.stdout + result.stderr)
  const listed = names(fx.archive)
  assert.ok(listed.every((name) => name.startsWith('admin-kit-agent/')), 'one top-level folder')
  for (const wanted of ['README.md', 'CHANGELOG.md', '.claude-plugin/plugin.json', 'bin/admin-kit-scaffold', 'hooks/hooks.json', 'scripts/release.mjs', 'template/gitignore', 'template/.env.example', 'skills/demo/SKILL.md', 'agents/demo.md', 'tests/sample.test.mjs', 'qa/tests/check.mjs']) {
    assert.ok(listed.includes(`admin-kit-agent/${wanted}`), `${wanted} is in the archive`)
  }
  for (const name of listed) assert.doesNotMatch(name, /\.env(?!\.example$)|\.ENV|node_modules|\.next|\.log$|settings\.local|private-notes/, name)
  assert.match(result.stdout, /not in the archive \(not on the allow-list\): private-notes\.txt/)

  // Entry content equals the files on disk; the executable bit of the command survives.
  for (const entry of readArchive(fx.archive)) {
    assert.equal(sha256(entry.data), sha256(readFileSync(join(fx.base, entry.name))), entry.name)
  }
  assert.equal(readArchive(fx.archive).find((entry) => entry.name.endsWith('bin/admin-kit-scaffold')).mode & 0o111, 0o111)

  // The printed and the stored SHA-256 are those of the archive.
  const digest = sha256(readFileSync(fx.archive))
  assert.ok(result.stdout.includes(`SHA-256 ${digest}`))
  assert.equal(readFileSync(`${fx.archive}.sha256`, 'utf8'), `${digest}  admin-kit-agent-1.2.3.zip\n`)
  assert.deepEqual(readdirSync(fx.out).sort(), ['admin-kit-agent-1.2.3.zip', 'admin-kit-agent-1.2.3.zip.sha256'])

  // An independent tool agrees that the archive is intact.
  const unzip = spawnSync('unzip', ['-tq', fx.archive], { encoding: 'utf8' })
  if (!unzip.error) assert.equal(unzip.status, 0, unzip.stdout + unzip.stderr)
})

test('release: a project scaffolded from the unpacked archive is complete', (t) => {
  const fx = fixture()
  assert.equal(release(fx).status, 0)
  const unpacked = join(fx.base, 'unpacked')
  mkdirSync(unpacked)
  if (spawnSync('unzip', ['-q', fx.archive, '-d', unpacked]).status !== 0) return t.skip('no unzip command on this system')
  const result = node([join(unpacked, 'admin-kit-agent/bin/admin-kit-scaffold'), join(fx.base, 'new-project')])
  assert.equal(result.status, 0, result.stderr)
  assert.equal(statSync(join(unpacked, 'admin-kit-agent/bin/admin-kit-scaffold')).mode & 0o111, 0o111)
  for (const file of ['package.json', '.gitignore', '.claude/skills/demo/SKILL.md', '.agents/skills/demo/SKILL.md', '.claude/agents/demo.md']) {
    assert.equal(existsSync(join(fx.base, 'new-project', file)), true, file)
  }
})

test('release: an existing archive of the same version is never overwritten unless --replace is given', () => {
  const fx = fixture()
  const untouched = existingArchive(fx)
  const result = releaseNoReplace(fx)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /already exists\. A released archive is not overwritten/)
  assert.doesNotMatch(result.stdout, /Verifying/, 'refused before the verification starts')
  untouched()
  // The library refuses as well, also when the archive appears while it is building.
  const direct = node(['--input-type=module', '-e', `import { buildArchive } from ${JSON.stringify(join(fx.plugin, 'scripts/_zip.mjs'))}\ntry { buildArchive({ root: ${JSON.stringify(fx.plugin)}, outDir: ${JSON.stringify(fx.out)}, version: '1.2.3' }) } catch (error) { console.error(error.message); process.exit(7) }`])
  assert.equal(direct.status, 7, direct.stderr)
  untouched()
})

test('release: two builds of the same files give the same archive, byte for byte', () => {
  const fx = fixture()
  assert.equal(releaseNoReplace(fx).status, 0)
  const first = sha256(readFileSync(fx.archive))
  assert.equal(release(fx).status, 0)
  assert.equal(sha256(readFileSync(fx.archive)), first)
})

test('release: with --replace a successful release replaces the archive of the same version', () => {
  const fx = fixture()
  assert.equal(release(fx).status, 0)
  const first = sha256(readFileSync(fx.archive))
  write(join(fx.plugin, 'template/src/new.ts'), 'export {}\n')
  assert.equal(release(fx).status, 1, 'a template edited without a sync is not released')
  recordTemplate(fx.plugin)
  const again = release(fx)
  assert.equal(again.status, 0)
  assert.match(again.stdout, /replaced the earlier archive/)
  assert.notEqual(sha256(readFileSync(fx.archive)), first)
  assert.ok(names(fx.archive).includes('admin-kit-agent/template/src/new.ts'))
})

const mismatches = {
  'template adminKit.version': (plugin) => {
    const pkg = readJson(join(plugin, 'template/package.json'))
    pkg.adminKit.version = '0.1.0'
    writeFileSync(join(plugin, 'template/package.json'), JSON.stringify(pkg))
  },
  'template version': (plugin) => {
    const pkg = readJson(join(plugin, 'template/package.json'))
    pkg.version = '0.1.0'
    writeFileSync(join(plugin, 'template/package.json'), JSON.stringify(pkg))
  },
  'lockfile version': (plugin) => {
    const lock = readJson(join(plugin, 'template/package-lock.json'))
    lock.version = '0.1.0'
    writeFileSync(join(plugin, 'template/package-lock.json'), JSON.stringify(lock))
  },
  'lockfile root package version': (plugin) => {
    const lock = readJson(join(plugin, 'template/package-lock.json'))
    lock.packages[''].version = '0.1.0'
    writeFileSync(join(plugin, 'template/package-lock.json'), JSON.stringify(lock))
  },
}
for (const [label, change] of Object.entries(mismatches)) {
  test(`release: refused on a version mismatch (${label}); the earlier archive stays`, () => {
    const fx = fixture()
    const untouched = existingArchive(fx)
    change(fx.plugin)
    const result = release(fx)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Release refused/)
    assert.match(result.stdout, /\[FAIL\] versions: .*0\.1\.0/)
    untouched()
  })
}

test('release: refused when a test fails; the earlier archive stays', () => {
  const fx = fixture()
  const untouched = existingArchive(fx)
  write(join(fx.plugin, 'tests/bad.test.mjs'), "import { test } from 'node:test'\ntest('bad', () => { throw new Error('boom') })\n")
  const result = release(fx)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Release refused: the verification did not pass/)
  untouched()
})

test('release: refused when no test exists or a test is skipped', () => {
  const none = fixture()
  rmSync(join(none.plugin, 'tests/sample.test.mjs'))
  write(join(none.plugin, 'tests/readme.txt'), 'x')
  assert.equal(release(none).status, 1)
  assert.deepEqual(readdirSync(none.out), [])

  const skipped = fixture()
  write(join(skipped.plugin, 'tests/skip.test.mjs'), "import { test } from 'node:test'\ntest('skipped', { skip: true }, () => {})\n")
  assert.equal(release(skipped).status, 1)
  assert.deepEqual(readdirSync(skipped.out), [])
})

for (const where of ['template/alias', 'template/src/app/alias.ts', 'skills/demo/alias.md', 'agents/alias.md']) {
  test(`release: refused for a symbolic link at ${where}; its target never reaches an archive`, () => {
    const fx = fixture()
    const untouched = existingArchive(fx)
    write(join(fx.base, 'outside/secret.txt'), 'OUTSIDE-SECRET')
    write(join(fx.plugin, 'template/.env.local'), 'fixture')
    symlinkSync(where === 'template/alias' ? '.env.local' : join(fx.base, 'outside/secret.txt'), join(fx.plugin, where))
    const result = release(fx)
    assert.equal(result.status, 1)
    assert.match(result.stdout, new RegExp(`\\[FAIL\\] files: Symbolic link not allowed: .*${where.replace(/[.]/g, '\\.')}`))
    untouched()
  })
}

test('release: a folder linked into the template is refused, not followed', () => {
  const fx = fixture()
  write(join(fx.base, 'outside/package.json'), '{}')
  write(join(fx.base, 'outside/x.ts'), 'x')
  symlinkSync(join(fx.base, 'outside'), join(fx.plugin, 'template/outside'))
  assert.equal(release(fx).status, 1)
  assert.deepEqual(readdirSync(fx.out), [])
})

/** A folder with a fake `zip` first on PATH. */
function fakeZip(fx, script) {
  const bin = join(fx.base, 'fake-bin')
  mkdirSync(bin)
  writeFileSync(join(bin, 'zip'), `#!/bin/sh\n${script}\n`)
  chmodSync(join(bin, 'zip'), 0o755)
  return { PATH: `${bin}${delimiter}${process.env.PATH}` }
}
const realZip = spawnSync('sh', ['-c', 'command -v zip'], { encoding: 'utf8' }).stdout.trim()

test('release: when zip fails, the earlier archive stays and nothing is left behind', () => {
  const fx = fixture()
  const untouched = existingArchive(fx)
  // Read the file list before exiting so a closed stdin cannot mask status 12 with EPIPE.
  const result = release(fx, [], fakeZip(fx, '[ "$1" = "-v" ] && exit 0\ncat > /dev/null\necho "disk full" >&2\nexit 12'))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Release refused: zip failed \(exit status 12\): disk full/)
  untouched()
})

test('release: an archive that lacks a selected file fails the integrity check; the earlier archive stays', () => {
  const fx = fixture()
  const untouched = existingArchive(fx)
  // Drops the last name from the list before handing it to the real zip.
  const result = release(fx, [], fakeZip(fx, `[ "$1" = "-v" ] && exit 0\nsed '$d' | "${realZip}" "$@"`))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /failed its integrity check: archive lacks a selected file/)
  untouched()
})

test('release: an archive with an extra or altered entry fails the integrity check', () => {
  const extra = fixture()
  const extraResult = release(extra, [], fakeZip(extra, `[ "$1" = "-v" ] && exit 0\necho injected > injected.txt\n(cat; echo injected.txt) | "${realZip}" "$@"`))
  assert.equal(extraResult.status, 1)
  assert.match(extraResult.stderr, /integrity check: archive contains a file that was not selected: injected\.txt/)
  assert.deepEqual(readdirSync(extra.out), [])

  const altered = fixture()
  const alteredResult = release(altered, [], fakeZip(altered, `[ "$1" = "-v" ] && exit 0\necho tampered >> admin-kit-agent/README.md\n"${realZip}" "$@"`))
  assert.equal(alteredResult.status, 1)
  assert.match(alteredResult.stderr, /integrity check: archive content differs from the selected file: admin-kit-agent\/README\.md/)

  const garbage = fixture()
  const garbageResult = release(garbage, [], fakeZip(garbage, '[ "$1" = "-v" ] && exit 0\ncat > /dev/null\necho "not a zip" > "$4"'))
  assert.equal(garbageResult.status, 1)
  assert.match(garbageResult.stderr, /integrity check: not a ZIP archive/)
})

test('release: without a zip command it stops with a clear message', () => {
  const fx = fixture()
  const untouched = existingArchive(fx)
  const empty = join(fx.base, 'empty-bin')
  mkdirSync(empty)
  // The verification needs no PATH; the archive step does.
  const result = release(fx, [], { PATH: empty })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /the system "zip" command is required/)
  untouched()
})

test('release: build-zip.mjs, the command documented in 0.2.0, is the same release', () => {
  const fx = fixture()
  const result = node([join(fx.plugin, 'scripts/build-zip.mjs'), '--allow-missing-source', '--out-dir', fx.out])
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.equal(node([join(fx.plugin, 'scripts/build-zip.mjs'), '--allow-missing-source', '--out-dir', fx.out]).status, 1, 'it does not overwrite either')
  assert.equal(existsSync(fx.archive), true)
  // And it still refuses when a test fails.
  write(join(fx.plugin, 'tests/bad.test.mjs'), "import { test } from 'node:test'\ntest('bad', () => { throw new Error('boom') })\n")
  rmSync(fx.archive)
  assert.equal(node([join(fx.plugin, 'scripts/build-zip.mjs'), '--allow-missing-source', '--out-dir', fx.out]).status, 1)
  assert.equal(existsSync(fx.archive), false)
})

test('release: by default the working project is required', () => {
  const fx = fixture()
  const result = node([join(fx.plugin, 'scripts/release.mjs'), '--out-dir', fx.out])
  assert.equal(result.status, 1)
  assert.match(result.stdout, /the working project was not found/)
  assert.deepEqual(readdirSync(fx.out), [])
})

test('release: the default output folder is the one that holds the package', () => {
  const fx = fixture()
  const result = node([join(fx.plugin, 'scripts/release.mjs'), '--allow-missing-source'])
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.equal(existsSync(join(dirname(fx.plugin), 'admin-kit-agent-1.2.3.zip')), true)
})

test('a blocked checksum destination does not destroy an earlier archive', () => {
  const fx = fixture()
  write(fx.archive, 'EARLIER ARCHIVE')
  mkdirSync(fx.archive + '.sha256')
  const result = node([join(fx.plugin, 'scripts/release.mjs'), '--allow-missing-source', '--out-dir', fx.out, '--replace'])
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Invalid release destination/)
  assert.equal(readFileSync(fx.archive, 'utf8'), 'EARLIER ARCHIVE')
})
