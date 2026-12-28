// The scaffold as a real process, against a temp copy of the package (audit K2, M1, M2).
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, cpSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs'
import { hostname } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { collectFiles } from '../scripts/_files.mjs'
import { copyRealPlugin, existsSync, isAlive, isRoot, listTree, makeWork, node, nodeAsync, waitFor, write } from './_helpers.mjs'

let work // temp folder holding a copy of the package, so fixtures never touch the real template
let plugin
let n = 0

const scaffold = (args, cwd = work, from = plugin, env) => node([join(from, 'scripts/scaffold.mjs'), ...args], { cwd, env })
const stagingIn = (dir) => readdirSync(dir).filter((name) => name.includes('-staging-'))
/** A private parent folder per test, so leftovers of one test cannot hide in another. */
const freshParent = () => mkdtempSync(join(work, `t${(n += 1)}-`))
/** A second copy of the package that a test may damage. */
const damagedPlugin = (damage) => {
  const copy = join(freshParent(), 'plugin')
  cpSync(plugin, copy, { recursive: true })
  damage(copy)
  return copy
}

before(() => {
  work = makeWork('admin-kit-scaffold')
  plugin = copyRealPlugin(join(work, 'plugin'))
  // Files that must never reach a new project.
  const t = join(plugin, 'template')
  writeFileSync(join(t, '.env'), 'SECRET=1')
  writeFileSync(join(t, '.env.local'), 'SECRET=1')
  writeFileSync(join(t, '.env.example'), 'EXAMPLE=1')
  writeFileSync(join(t, 'debug.log'), 'log')
  writeFileSync(join(t, 'src', '.env.production'), 'SECRET=1')
  for (const name of ['.envrc', '.env-backup', '.ENV.PROD', '.env.example']) write(join(t, 'src/a/b/c', name), 'SECRET=1')
  write(join(t, 'src/a/b/c/keep.ts'), 'export {}\n')
  write(join(t, '.claude/settings.local.json'), '{}')
  write(join(t, 'settings.local.json'), '{}')
  for (const dir of ['.next', 'node_modules/pkg', '.git']) {
    mkdirSync(join(t, dir), { recursive: true })
    writeFileSync(join(t, dir, 'file'), 'x')
  }
  // Files elsewhere in the package that a project has no business receiving.
  write(join(plugin, 'PRIVATE.txt'), 'x')
})

after(() => rmSync(work, { recursive: true, force: true }))

test('scaffolds a project and leaves out secrets, build output and dependencies', () => {
  const target = join(work, 'my kit') // a path with a space
  const result = scaffold([target])
  assert.equal(result.status, 0, result.stderr)

  for (const blocked of ['.env', '.env.local', 'debug.log', '.next', 'node_modules', '.git', 'src/.env.production', 'gitignore', 'settings.local.json', '.claude/settings.local.json']) {
    assert.equal(existsSync(join(target, blocked)), false, `${blocked} must not be copied`)
  }
  for (const wanted of [
    '.env.example',
    '.gitignore',
    'package.json',
    'package-lock.json',
    'AGENTS.md',
    'src/components/ui/button.tsx',
    '.claude/skills/admin-kit/SKILL.md',
    '.agents/skills/admin-kit/SKILL.md',
    '.claude/agents/admin-kit-builder.md',
  ]) {
    assert.equal(existsSync(join(target, wanted)), true, `${wanted} must be copied`)
  }
  assert.equal(typeof JSON.parse(readFileSync(join(target, 'package.json'), 'utf8')).adminKit.version, 'string')
  assert.match(result.stdout, /UI demos/)
  assert.deepEqual(stagingIn(work), [], 'no staging folder is left')
})

test('env-name variants (.envrc, .env-backup, .ENV.PROD) at any depth never reach a project', () => {
  const target = join(freshParent(), 'kit')
  assert.equal(scaffold([target]).status, 0)
  assert.deepEqual(readdirSync(join(target, 'src/a/b/c')).sort(), ['.env.example', 'keep.ts'])
  const envLike = listTree(target).filter((file) => /(^|\/)\.env/i.test(file) && !file.endsWith('.env.example'))
  assert.deepEqual(envLike, [])
})

test('a project receives exactly the selected files of template, skills and agents, and nothing else', () => {
  const target = join(freshParent(), 'kit')
  assert.equal(scaffold([target]).status, 0)
  const skills = collectFiles(join(plugin, 'skills'))
  const expected = [
    ...collectFiles(join(plugin, 'template')).map((file) => (file === 'gitignore' ? '.gitignore' : file)),
    ...skills.map((file) => `.claude/skills/${file}`),
    ...skills.map((file) => `.agents/skills/${file}`),
    ...collectFiles(join(plugin, 'agents')).map((file) => `.claude/agents/${file}`),
  ].sort()
  assert.deepEqual(listTree(target), expected)
  assert.equal(existsSync(join(target, 'owner.json')), false, 'the ownership record stays out of the project')
  for (const file of listTree(target)) assert.equal(lstatSync(join(target, file)).isFile(), true, `${file} is a regular file`)
})

test('refuses a non-empty folder and leaves it untouched', () => {
  const target = join(work, 'taken')
  mkdirSync(target)
  writeFileSync(join(target, 'keep.txt'), 'mine')
  const result = scaffold([target])
  assert.equal(result.status, 1)
  assert.match(result.stderr, /not empty/)
  assert.deepEqual(readdirSync(target), ['keep.txt'])
  assert.equal(readFileSync(join(target, 'keep.txt'), 'utf8'), 'mine')
})

test('accepts an existing empty folder', () => {
  const target = join(work, 'empty')
  mkdirSync(target)
  assert.equal(scaffold([target]).status, 0)
  assert.equal(existsSync(join(target, 'package.json')), true)
})

for (const [label, args] of [['a missing argument', []], ['an empty argument', ['']], ['a blank argument', ['  ']]]) {
  test(`${label} scaffolds into ./admin-kit, even from a non-empty parent`, () => {
    const parent = mkdtempSync(join(work, 'parent-'))
    writeFileSync(join(parent, 'other.txt'), 'x')
    const result = scaffold(args, parent)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(existsSync(join(parent, 'admin-kit/package.json')), true)
    assert.deepEqual(readdirSync(parent).sort(), ['admin-kit', 'other.txt'])
  })
}

test('a failure half-way writes nothing and can be retried', () => {
  const broken = damagedPlugin((copy) => rmSync(join(copy, 'template/gitignore')))
  const parent = freshParent()
  const target = join(parent, 'retry')
  const failed = scaffold([target], work, broken)
  assert.equal(failed.status, 1)
  assert.match(failed.stderr, /nothing was written/)
  assert.deepEqual(readdirSync(parent), [])
  assert.equal(scaffold([target]).status, 0)
})

test('the bin wrapper runs the same scaffold', () => {
  const target = join(work, 'via-bin')
  const result = node([join(plugin, 'bin/admin-kit-scaffold'), target])
  assert.equal(result.status, 0, result.stderr)
  assert.equal(existsSync(join(target, 'package.json')), true)
})

// --- links and special files in the sources (K2) -----------------------------------------------

for (const [label, place] of [
  ['a link to a file in template/', (copy) => symlinkSync('.env.local', join(copy, 'template/alias'))],
  ['a link to a folder in template/', (copy) => symlinkSync(join(copy, '..'), join(copy, 'template/src/outside'))],
  ['a link in skills/', (copy) => symlinkSync(join(copy, 'PRIVATE.txt'), join(copy, 'skills/admin-kit/alias.md'))],
  ['a link in agents/', (copy) => symlinkSync(join(copy, 'PRIVATE.txt'), join(copy, 'agents/alias.md'))],
  ['template/ itself being a link', (copy) => {
    cpSync(join(copy, 'template'), join(copy, 'real-template'), { recursive: true })
    rmSync(join(copy, 'template'), { recursive: true })
    symlinkSync('real-template', join(copy, 'template'))
  }],
]) {
  test(`${label} stops the scaffold: nothing is written and the link is named`, () => {
    const linked = damagedPlugin(place)
    const parent = freshParent()
    const result = scaffold([join(parent, 'kit')], work, linked)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Symbolic link not allowed: .+/)
    assert.match(result.stderr, /nothing was written/)
    assert.doesNotMatch(result.stderr, /\n\s+at /, 'no stack trace')
    assert.deepEqual(readdirSync(parent), [], 'no project and no staging folder')
  })
}

test('a special file (FIFO) in the template stops the scaffold', (t) => {
  let made = true
  const special = damagedPlugin((copy) => {
    made = spawnSync('mkfifo', [join(copy, 'template/src/pipe')]).status === 0
  })
  if (!made) return t.skip('this system cannot create a FIFO')
  const parent = freshParent()
  const result = scaffold([join(parent, 'kit')], work, special)
  assert.equal(result.status, 1)
  assert.match(result.stderr, /FIFO not allowed/)
  assert.deepEqual(readdirSync(parent), [])
})

// --- the target (K2, M2) -----------------------------------------------------------------------

test('refuses a target that is a symbolic link, even to an empty folder, and writes nothing through it', () => {
  const parent = freshParent()
  mkdirSync(join(parent, 'real'))
  symlinkSync(join(parent, 'real'), join(parent, 'link'))
  const result = scaffold([join(parent, 'link')])
  assert.equal(result.status, 1)
  assert.match(result.stderr, /symbolic link/)
  assert.deepEqual(readdirSync(join(parent, 'real')), [])
  assert.equal(lstatSync(join(parent, 'link')).isSymbolicLink(), true)
  assert.deepEqual(stagingIn(parent), [])
})

test('refuses a target that is a file', () => {
  const parent = freshParent()
  writeFileSync(join(parent, 'file'), 'mine')
  const result = scaffold([join(parent, 'file')])
  assert.equal(result.status, 1)
  assert.match(result.stderr, /not a folder/)
  assert.equal(readFileSync(join(parent, 'file'), 'utf8'), 'mine')
})

test('refuses a target inside an existing Admin Kit project', () => {
  const parent = freshParent()
  const kit = join(parent, 'kit')
  assert.equal(scaffold([kit]).status, 0)
  for (const inner of [join(kit, 'admin-kit'), join(kit, 'src/new/place')]) {
    const result = scaffold([inner])
    assert.equal(result.status, 1)
    assert.match(result.stderr, /inside an existing Admin Kit project/)
    assert.equal(existsSync(inner), false)
  }
  // The default target, when the command runs from inside a kit project.
  const fromInside = scaffold([], kit)
  assert.equal(fromInside.status, 1)
  assert.equal(existsSync(join(kit, 'admin-kit')), false)
})

test('folders created above the target are removed again when the scaffold fails', () => {
  const broken = damagedPlugin((copy) => rmSync(join(copy, 'template/gitignore')))
  const parent = freshParent()
  assert.equal(scaffold([join(parent, 'new/deeper/kit')], work, broken).status, 1)
  assert.deepEqual(readdirSync(parent), [])
})

// --- early errors, interruption and recovery (M1) ----------------------------------------------

test('an unwritable parent gives one clear line instead of a stack trace', (t) => {
  if (isRoot) return t.skip('root ignores folder permissions')
  const parent = freshParent()
  chmodSync(parent, 0o555)
  try {
    const result = scaffold([join(parent, 'kit')])
    assert.equal(result.status, 1)
    assert.match(result.stderr, /^Scaffold failed, nothing was written to .+: EACCES/)
    assert.equal(result.stderr.trim().split('\n').length, 1, result.stderr)
    assert.doesNotMatch(result.stderr, /node:fs|\n\s+at /)
  } finally {
    chmodSync(parent, 0o755)
  }
  assert.deepEqual(readdirSync(parent), [])
})

/** Starts a scaffold that waits before its final rename, and resolves once its staging folder is complete. */
async function heldScaffold(target, holdMs = 60_000) {
  const run = nodeAsync([join(plugin, 'scripts/scaffold.mjs'), target], { cwd: work, env: { ADMIN_KIT_SCAFFOLD_HOLD_MS: String(holdMs) } })
  const parent = join(target, '..')
  const staging = await waitFor(() => {
    const [name] = existsSync(parent) ? stagingIn(parent) : []
    return name && existsSync(join(parent, name, 'project/.claude/agents/admin-kit-builder.md')) ? join(parent, name) : null
  }, 'the staging folder')
  return { ...run, staging }
}

for (const [signal, code] of [['SIGTERM', 143], ['SIGINT', 130], ['SIGHUP', 129]]) {
  test(`${signal} during staging removes the staging folder, exits ${code}, and a retry works`, async () => {
    const parent = freshParent()
    const target = join(parent, 'kit')
    const run = await heldScaffold(target)
    const owner = JSON.parse(readFileSync(join(run.staging, 'owner.json'), 'utf8'))
    assert.equal(owner.pid, run.child.pid)
    assert.equal(owner.tool, 'admin-kit-scaffold')
    run.child.kill(signal)
    const result = await run.done
    assert.equal(result.status, code, result.stderr)
    assert.match(result.stderr, new RegExp(`interrupted by ${signal}, nothing was written`))
    assert.deepEqual(readdirSync(parent), [], 'no staging folder and no project')
    assert.equal(scaffold([target]).status, 0)
    assert.equal(existsSync(join(target, 'package.json')), true)
  })
}

test('a staging folder left by SIGKILL is recognised by its ownership record and reclaimed on retry', async () => {
  const parent = freshParent()
  const target = join(parent, 'kit')
  const run = await heldScaffold(target)
  run.child.kill('SIGKILL')
  await run.done
  assert.deepEqual(stagingIn(parent).length, 1, 'SIGKILL cannot be handled: the staging folder stays')
  assert.equal(existsSync(target), false)
  await waitFor(() => !isAlive(run.child.pid), 'the killed process to disappear')

  const retry = scaffold([target])
  assert.equal(retry.status, 0, retry.stderr)
  assert.match(retry.stderr, /Removed the staging folder of an interrupted run/)
  assert.deepEqual(readdirSync(parent), ['kit'])
})

test('the staging folder of a run that is still working is never deleted by another run', async () => {
  const parent = freshParent()
  const target = join(parent, 'kit')
  const first = await heldScaffold(target)
  try {
    const second = scaffold([target])
    assert.equal(second.status, 0, second.stderr)
    assert.match(second.stderr, /Another scaffold \(process \d+\) is working on this target/)
    assert.equal(existsSync(join(first.staging, 'project/package.json')), true, 'the live staging folder is intact')
    assert.equal(isAlive(first.child.pid), true)
  } finally {
    first.child.kill('SIGTERM')
    await first.done
  }
  assert.deepEqual(readdirSync(parent), ['kit'])
})

test('the slower of two runs for one target fails cleanly and leaves the finished project untouched', async () => {
  const parent = freshParent()
  const target = join(parent, 'kit')
  const slow = await heldScaffold(target)
  try {
    const fast = scaffold([target])
    assert.equal(fast.status, 0, fast.stderr)
    write(join(target, 'mine.txt'), 'work done after the scaffold')
  } finally {
    write(join(slow.staging, 'resume'))
  }
  const result = await slow.done
  assert.equal(result.status, 1)
  assert.match(result.stderr, /created or filled by another process/)
  assert.equal(readFileSync(join(target, 'mine.txt'), 'utf8'), 'work done after the scaffold')
  assert.deepEqual(readdirSync(parent), ['kit'])
})

test('two scaffolds started together: exactly one succeeds, the project is complete, nothing is left over', async () => {
  const parent = freshParent()
  const target = join(parent, 'kit')
  const runs = [0, 1, 2].map(() => nodeAsync([join(plugin, 'scripts/scaffold.mjs'), target], { cwd: work }))
  const results = await Promise.all(runs.map((run) => run.done))
  const statuses = results.map((result) => result.status).sort()
  assert.deepEqual(statuses, [0, 1, 1], results.map((result) => result.stderr).join('\n'))
  for (const result of results) assert.doesNotMatch(result.stderr, /\n\s+at /)
  assert.deepEqual(readdirSync(parent), ['kit'])
  const reference = join(freshParent(), 'kit')
  assert.equal(scaffold([reference]).status, 0)
  assert.deepEqual(listTree(target), listTree(reference))
})

test('a staging folder of another machine or without a valid record is left alone', () => {
  const parent = freshParent()
  const target = join(parent, 'kit')
  const foreign = join(parent, '.kit-staging-foreign')
  write(join(foreign, 'project/data.txt'), 'not ours')
  const otherHost = join(parent, '.kit-staging-remote')
  write(join(otherHost, 'owner.json'), JSON.stringify({ tool: 'admin-kit-scaffold', pid: 1, host: `${hostname()}-other`, startedAt: Date.now(), target }))
  const result = scaffold([target])
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stderr, /no valid ownership record/)
  assert.match(result.stderr, /another machine/)
  assert.equal(readFileSync(join(foreign, 'project/data.txt'), 'utf8'), 'not ours')
  assert.equal(existsSync(otherHost), true)
})

test('abandoned staging folders are reclaimed: dead owner, day-old record, and an old folder with no record at all', () => {
  const parent = freshParent()
  const target = join(parent, 'kit')
  const dead = spawnSync(process.execPath, ['-e', '']).pid // a process id that no longer runs
  write(join(parent, '.kit-staging-dead/owner.json'), JSON.stringify({ tool: 'admin-kit-scaffold', pid: dead, host: hostname(), startedAt: Date.now(), target }))
  write(join(parent, '.kit-staging-dead/project/x'), 'x')
  // Process id reuse: the recorded id is alive (it is this test), but the record is more than a day old.
  write(join(parent, '.kit-staging-old/owner.json'), JSON.stringify({ tool: 'admin-kit-scaffold', pid: process.pid, host: hostname(), startedAt: Date.now() - 25 * 60 * 60 * 1000, target }))
  const unmarked = join(parent, '.kit-staging-empty')
  mkdirSync(unmarked)
  utimesSync(unmarked, new Date(Date.now() - 3600_000), new Date(Date.now() - 3600_000))
  const result = scaffold([target])
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readdirSync(parent), ['kit'])
})
