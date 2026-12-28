// Template sync: working project -> template/, and plugin skills -> project copies.
// Runs on temp copies only; the real template and working project are never written.
import assert from 'node:assert/strict'
import { chmodSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { existsSync, listTree, makeMiniPlugin, makeWork, node, pkgRoot, readJson, write, writeMiniProject } from './_helpers.mjs'

let work
let n = 0
/** A mini package with a working project next to it, in the default place (../admin-kit). */
function fixture() {
  const base = join(work, `case-${(n += 1)}`)
  const plugin = makeMiniPlugin(join(base, 'admin-kit-agent'))
  const project = writeMiniProject(join(base, 'admin-kit'))
  return { base, plugin, project, template: join(plugin, 'template'), manifest: join(plugin, 'template.manifest.json') }
}
const sync = (fx, args = []) => node([join(fx.plugin, 'scripts/sync-template.mjs'), ...args])
const snapshot = (dir) => Object.fromEntries(listTree(dir).map((file) => [file, readFileSync(join(dir, file), 'utf8')]))

before(() => {
  work = makeWork('admin-kit-sync')
})
after(() => rmSync(work, { recursive: true, force: true }))

test('sync copies the project into template/, storing .gitignore as gitignore, and records a manifest', () => {
  const fx = fixture()
  write(join(fx.project, 'src/app/new/page.tsx'), 'export default function New() {}\n')
  writeFileSync(join(fx.project, 'src/app/page.tsx'), 'export default function Changed() {}\n')
  writeFileSync(join(fx.project, '.gitignore'), 'node_modules\nchanged\n')
  assert.equal(sync(fx, ['--init-manifest']).status, 0)

  const result = sync(fx)
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.match(result.stdout, /1 added, 2 updated, 0 removed/)
  assert.equal(readFileSync(join(fx.template, 'gitignore'), 'utf8'), 'node_modules\nchanged\n')
  assert.equal(existsSync(join(fx.template, '.gitignore')), false)
  assert.equal(readFileSync(join(fx.template, 'src/app/new/page.tsx'), 'utf8'), 'export default function New() {}\n')
  const manifest = readJson(fx.manifest)
  assert.equal(manifest.formatVersion, 1)
  assert.deepEqual(Object.keys(manifest.files), listTree(fx.template))
  for (const hash of Object.values(manifest.files)) assert.match(hash, /^[0-9a-f]{64}$/)
  assert.doesNotMatch(readFileSync(fx.manifest, 'utf8'), new RegExp(fx.base), 'no machine path in the manifest')

  const check = sync(fx, ['--check'])
  assert.equal(check.status, 0, check.stdout)
  assert.match(check.stdout, /in sync/)
  assert.match(sync(fx).stdout, /already equals/)
})

test('sync never copies dependencies, build output, agent folders, env files, local settings, logs or generated files', () => {
  const fx = fixture()
  const never = [
    'node_modules/pkg/index.js', '.next/server/app.js', '.claude/skills/demo/SKILL.md', '.claude/settings.local.json', '.agents/skills/demo/SKILL.md',
    '.env', '.env.local', 'src/.envrc', 'src/deep/.ENV.PROD', 'src/.env-backup', 'next-env.d.ts', 'tsconfig.tsbuildinfo', 'npm-debug.log',
    'out/index.html', '.git/HEAD', '.DS_Store', 'settings.local.json', '.vscode/settings.json', 'test-results/x.json', '.npmrc',
  ] // prettier-ignore
  for (const file of never) write(join(fx.project, file), 'LOCAL')
  write(join(fx.project, 'src/deep/.env.example'), 'EXAMPLE=1\n')
  assert.equal(sync(fx, ['--force']).status, 0)
  const files = listTree(fx.template)
  for (const file of never) assert.equal(files.includes(file), false, file)
  assert.ok(files.includes('src/deep/.env.example'))
  assert.deepEqual(files, ['.env.example', 'gitignore', 'package-lock.json', 'package.json', 'src/app/page.tsx', 'src/components/ui/button.tsx', 'src/deep/.env.example'])
})

test('sync removes template files that the project no longer has, and empty folders with them', () => {
  const fx = fixture()
  assert.equal(sync(fx, ['--init-manifest']).status, 0)
  rmSync(join(fx.project, 'src/components'), { recursive: true })
  const result = sync(fx)
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /0 added, 0 updated, 1 removed/)
  assert.equal(existsSync(join(fx.template, 'src/components')), false)
  assert.equal(existsSync(join(fx.template, 'src/app/page.tsx')), true)
})

test('--check lists every difference, exits 1 and writes nothing', () => {
  const fx = fixture()
  assert.equal(sync(fx, ['--init-manifest']).status, 0)
  write(join(fx.project, 'src/added.ts'), 'x')
  writeFileSync(join(fx.project, 'src/app/page.tsx'), 'changed')
  rmSync(join(fx.project, 'src/components/ui/button.tsx'))
  const before = [snapshot(fx.template), readFileSync(fx.manifest, 'utf8')]
  const result = sync(fx, ['--check'])
  assert.equal(result.status, 1)
  assert.match(result.stdout, /^ {2}\+ src\/added\.ts$/m)
  assert.match(result.stdout, /^ {2}~ src\/app\/page\.tsx$/m)
  assert.match(result.stdout, /^ {2}- src\/components\/ui\/button\.tsx$/m)
  assert.deepEqual([snapshot(fx.template), readFileSync(fx.manifest, 'utf8')], before)
})

test('a template file edited in template/ itself is not overwritten without --force', () => {
  const fx = fixture()
  assert.equal(sync(fx).status, 0, 'first sync: template equals the project, so nothing is overwritten')
  writeFileSync(join(fx.template, 'src/app/page.tsx'), 'EDITED IN TEMPLATE')
  write(join(fx.template, 'src/only-in-template.ts'), 'ADDED IN TEMPLATE')
  rmSync(join(fx.template, 'src/components/ui/button.tsx'))
  writeFileSync(join(fx.project, 'package.json'), `${JSON.stringify({ name: 'admin-kit', version: '1.2.3', adminKit: { version: '1.2.3' }, changed: true })}\n`)
  const before = snapshot(fx.template)

  const check = sync(fx, ['--check'])
  assert.equal(check.status, 1)
  for (const file of ['src/app/page.tsx', 'src/only-in-template.ts', 'src/components/ui/button.tsx']) assert.match(check.stdout, new RegExp(`^  ! ${file.replace(/[.]/g, '\\.')}$`, 'm'))
  assert.doesNotMatch(check.stdout, /! package\.json/, 'a file changed only in the project is an ordinary update')

  const refused = sync(fx)
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /Sync refused, nothing was written\. 3 file\(s\) were changed in template\/ itself/)
  assert.deepEqual(snapshot(fx.template), before)

  const forced = sync(fx, ['--force'])
  assert.equal(forced.status, 0, forced.stderr)
  assert.equal(readFileSync(join(fx.template, 'src/app/page.tsx'), 'utf8'), readFileSync(join(fx.project, 'src/app/page.tsx'), 'utf8'))
  assert.equal(existsSync(join(fx.template, 'src/only-in-template.ts')), false)
  assert.equal(existsSync(join(fx.template, 'src/components/ui/button.tsx')), true)
  assert.equal(sync(fx, ['--check']).status, 0)
})

test('the same edit made in both places is not a conflict', () => {
  const fx = fixture()
  assert.equal(sync(fx).status, 0)
  writeFileSync(join(fx.template, 'src/app/page.tsx'), 'SAME')
  writeFileSync(join(fx.project, 'src/app/page.tsx'), 'SAME')
  assert.equal(sync(fx, ['--check']).status, 1, 'the manifest is out of date')
  assert.equal(sync(fx).status, 0)
  assert.equal(sync(fx, ['--check']).status, 0)
})

test('without a manifest every differing template file counts as changed there', () => {
  const fx = fixture()
  writeFileSync(join(fx.project, 'src/app/page.tsx'), 'changed in the project')
  const refused = sync(fx)
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /there is no template\.manifest\.json/)
  assert.equal(existsSync(fx.manifest), false)
  assert.equal(sync(fx, ['--force']).status, 0)
  assert.equal(existsSync(fx.manifest), true)
})

test('--init-manifest records the template as it is and refuses to replace a manifest without --force', () => {
  const fx = fixture()
  assert.equal(sync(fx, ['--init-manifest']).status, 0)
  const first = readFileSync(fx.manifest, 'utf8')
  writeFileSync(join(fx.template, 'src/app/page.tsx'), 'edited')
  assert.equal(sync(fx, ['--init-manifest']).status, 1)
  assert.equal(readFileSync(fx.manifest, 'utf8'), first)
  assert.equal(sync(fx, ['--init-manifest', '--force']).status, 0)
  assert.notEqual(readFileSync(fx.manifest, 'utf8'), first)
})

test('--check --manifest-only finds a template edit without needing the project', () => {
  const fx = fixture()
  assert.equal(sync(fx).status, 0)
  rmSync(fx.project, { recursive: true })
  assert.equal(sync(fx, ['--check', '--manifest-only']).status, 0)
  writeFileSync(join(fx.template, 'src/app/page.tsx'), 'edited')
  write(join(fx.template, 'src/extra.ts'), 'x')
  const result = sync(fx, ['--check', '--manifest-only'])
  assert.equal(result.status, 1)
  assert.match(result.stdout, /~ src\/app\/page\.tsx/)
  assert.match(result.stdout, /\+ src\/extra\.ts/)
  rmSync(fx.manifest)
  assert.equal(sync(fx, ['--check', '--manifest-only']).status, 1)
})

test('a symbolic link or special file in the project stops the sync before anything is written', () => {
  for (const place of [(project) => symlinkSync('page.tsx', join(project, 'src/app/alias.tsx')), (project) => symlinkSync('/etc', join(project, 'src/etc'))]) {
    const fx = fixture()
    writeFileSync(join(fx.project, 'src/app/page.tsx'), 'changed')
    place(fx.project)
    const before = snapshot(fx.template)
    for (const args of [[], ['--force'], ['--check']]) {
      const result = sync(fx, args)
      assert.equal(result.status, 2, args.join(' '))
      assert.match(result.stderr, /Sync stopped, a file may not be copied: Symbolic link not allowed/)
    }
    assert.deepEqual(snapshot(fx.template), before)
    assert.equal(existsSync(fx.manifest), false)
  }
})

test('a symbolic link inside template/ stops the sync', () => {
  const fx = fixture()
  symlinkSync('page.tsx', join(fx.template, 'src/app/alias.tsx'))
  assert.equal(sync(fx, ['--force']).status, 2)
  assert.equal(sync(fx, ['--check']).status, 2)
})

test('a folder that is not an Admin Kit project is refused as a source', () => {
  const fx = fixture()
  const other = join(fx.base, 'other')
  write(join(other, 'package.json'), JSON.stringify({ name: 'other', adminKit: {} }))
  write(join(other, 'src/x.ts'), 'x')
  const before = snapshot(fx.template)
  for (const source of [other, join(fx.base, 'missing')]) {
    const result = sync(fx, [source, '--force'])
    assert.equal(result.status, 2)
    assert.match(result.stderr, /is not an Admin Kit project/)
  }
  assert.deepEqual(snapshot(fx.template), before)
})

test('the project folder can be given as an argument; the default is ../admin-kit next to the package', () => {
  const fx = fixture()
  const elsewhere = writeMiniProject(join(fx.base, 'some where/else'))
  write(join(elsewhere, 'src/marker.ts'), 'from elsewhere')
  assert.equal(sync(fx, [elsewhere, '--force']).status, 0)
  assert.equal(existsSync(join(fx.template, 'src/marker.ts')), true)
  assert.equal(sync(fx, ['--force']).status, 0) // back to the default project
  assert.equal(existsSync(join(fx.template, 'src/marker.ts')), false)
})

test('sync keeps the executable bit and leaves no temporary file in the template', () => {
  const fx = fixture()
  write(join(fx.project, 'scripts/run.sh'), '#!/bin/sh\n')
  chmodSync(join(fx.project, 'scripts/run.sh'), 0o755)
  assert.equal(sync(fx, ['--force']).status, 0)
  assert.equal(statSync(join(fx.template, 'scripts/run.sh')).mode & 0o111, 0o111)
  const all = readdirSync(fx.template, { recursive: true }).map(String)
  assert.deepEqual(all.filter((name) => name.endsWith('.tmp')), [])
})

test('wrong usage exits 2 and writes nothing', () => {
  const fx = fixture()
  for (const args of [['--chekc'], ['a', 'b'], ['--manifest-only']]) assert.equal(sync(fx, args).status, 2, args.join(' '))
  assert.equal(existsSync(fx.manifest), false)
})

// --- skills and agents: the plugin is the source of truth --------------------------------------

test('--verify-skills reports missing, different and extra files in the project copies', () => {
  const fx = fixture()
  // .claude/skills complete, .agents/skills empty (as the audit found), .claude/agents different.
  write(join(fx.project, '.claude/skills/demo/SKILL.md'), readFileSync(join(fx.plugin, 'skills/demo/SKILL.md')))
  write(join(fx.project, '.claude/skills/demo/references/notes.md'), 'notes\n')
  mkdirSync(join(fx.project, '.agents/skills'), { recursive: true })
  write(join(fx.project, '.claude/agents/demo.md'), 'edited locally')
  write(join(fx.project, '.claude/agents/extra.md'), 'only here')
  const result = sync(fx, ['--verify-skills'])
  assert.equal(result.status, 1)
  assert.match(result.stdout, /\.claude\/skills equals the plugin's skills\/ \(2 files\)/)
  assert.match(result.stdout, /\.agents\/skills differs[^]*\+ demo\/SKILL\.md[^]*\+ demo\/references\/notes\.md/)
  assert.match(result.stdout, /\.claude\/agents differs[^]*~ demo\.md[^]*- extra\.md/)
  assert.equal(readFileSync(join(fx.project, '.claude/agents/demo.md'), 'utf8'), 'edited locally', 'verifying writes nothing')
})

test('--fix-skills makes the project copies equal to the plugin, after which --verify-skills passes', () => {
  const fx = fixture()
  write(join(fx.project, '.claude/agents/extra.md'), 'only here')
  write(join(fx.project, '.claude/skills/old/SKILL.md'), 'stale skill')
  write(join(fx.project, '.agents/skills/demo/SKILL.md'), 'independent changes')
  const initial = snapshot(fx.project)
  assert.equal(sync(fx, ['--fix-skills']).status, 1)
  assert.deepEqual(snapshot(fx.project), initial)
  assert.equal(sync(fx, ['--fix-skills', '--force']).status, 0)
  assert.deepEqual(listTree(join(fx.project, '.claude/skills')), ['demo/SKILL.md', 'demo/references/notes.md'])
  assert.deepEqual(listTree(join(fx.project, '.agents/skills')), ['demo/SKILL.md', 'demo/references/notes.md'])
  assert.deepEqual(listTree(join(fx.project, '.claude/agents')), ['demo.md'])
  const verify = sync(fx, ['--verify-skills'])
  assert.equal(verify.status, 0, verify.stdout)
  // The application code of the project was not touched.
  assert.equal(existsSync(join(fx.project, 'src/app/page.tsx')), true)
})

test('verify.mjs with a working project checks template and skills against it', () => {
  const fx = fixture()
  assert.equal(sync(fx).status, 0)
  const failing = node([join(fx.plugin, 'scripts/verify.mjs')])
  assert.equal(failing.status, 1)
  assert.match(failing.stdout, /\[pass\] template: in sync/)
  assert.match(failing.stdout, /\[FAIL\] skills/)
  assert.equal(sync(fx, ['--fix-skills']).status, 0)
  const passing = node([join(fx.plugin, 'scripts/verify.mjs'), '--require-source', '--strict'])
  assert.equal(passing.status, 0, passing.stdout + passing.stderr)
  assert.match(passing.stdout, /Verification passed\./)
  writeFileSync(join(fx.project, 'src/app/page.tsx'), 'drifted')
  const drifted = node([join(fx.plugin, 'scripts/verify.mjs')])
  assert.equal(drifted.status, 1)
  assert.match(drifted.stdout, /\[FAIL\] template: not in sync/)
})

// --- portability --------------------------------------------------------------------------------

test('the scripts and hooks contain no absolute path of a particular machine', () => {
  for (const dir of ['scripts', 'hooks', 'bin']) {
    for (const name of readdirSync(join(pkgRoot, dir))) {
      const text = readFileSync(join(pkgRoot, dir, name), 'utf8')
      assert.doesNotMatch(text, /\/Users\/|\/home\/[a-z]|[A-Z]:\\\\Users/, `${dir}/${name}`)
    }
  }
})

test('a symlink in a skill parent refuses sync before any copied file is changed', () => {
  const fx = fixture()
  const outside = join(fx.base, 'outside')
  mkdirSync(outside)
  symlinkSync(outside, join(fx.project, '.agents'))
  assert.equal(sync(fx, ['--fix-skills', '--force']).status, 2)
  assert.equal(existsSync(join(fx.project, '.claude')), false)
  assert.deepEqual(readdirSync(outside), [])
})
