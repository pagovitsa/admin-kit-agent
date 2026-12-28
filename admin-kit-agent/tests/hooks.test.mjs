// The three hooks as real processes, with the JSON payload Claude Code sends (audit S4, S5, M2).
// Project tools are replaced by small shell scripts in node_modules/.bin of temp projects.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { after, before, beforeEach, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { POST_TOOL_BUDGET_MS, STOP_BUDGET_MS } from '../hooks/_budgets.mjs'
import { existsSync, fakeTool, isAlive, makeWork, node, nodeAsync, waitFor, write } from './_helpers.mjs'

const hooks = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'hooks')
let work
let kit
let state
let session = 0

/** Environment of a hook run: its own state folder and temp folder, never the user's. */
const hookEnv = (extra = {}) => ({ ADMIN_KIT_HOOKS_STATE_DIR: state, TMPDIR: join(work, 'tmp'), ...extra })
/** Runs a hook with the JSON payload Claude Code would send on stdin. */
const run = (hook, payload, env) => node([join(hooks, hook)], { input: JSON.stringify(payload), env: hookEnv(env) })
const runAsync = (hook, payload, env) => nodeAsync([join(hooks, hook)], { input: JSON.stringify(payload), env: hookEnv(env) }).done

function makeProject(name, { marker = true, pkg } = {}) {
  const root = join(work, name)
  mkdirSync(join(root, 'src/components/ui'), { recursive: true })
  writeFileSync(join(root, 'package.json'), JSON.stringify(pkg ?? (marker ? { name, adminKit: { version: '0.2.0' } } : { name })))
  writeFileSync(join(root, 'src/components/ui/button.tsx'), 'export const a = 1\n')
  return root
}
/** A project whose fake tools append their name to <root>/calls.log and behave as told. */
function loggingProject(name, tools = {}) {
  const root = makeProject(name)
  for (const [tool, body] of Object.entries({ prettier: 'exit 0', eslint: 'exit 0', tsc: 'exit 0', ...tools })) {
    fakeTool(root, tool, { script: `echo "${tool} $*" >> "${root}/calls.log"\n${body}` })
  }
  return root
}
const calls = (root) => (existsSync(join(root, 'calls.log')) ? readFileSync(join(root, 'calls.log'), 'utf8').trim().split('\n') : [])
const stateRecords = () => (existsSync(state) ? readdirSync(state).flatMap((dir) => readdirSync(join(state, dir)).map((file) => `${dir}/${file}`)) : [])

before(() => {
  work = makeWork('admin-kit-hooks-test')
  mkdirSync(join(work, 'tmp'))
})
after(() => rmSync(work, { recursive: true, force: true }))
beforeEach(() => {
  session += 1
  kit = makeProject(`kit-${session}`)
  state = join(work, `state-${session}`)
})

const sid = () => `test-${process.pid}-${session}`
const edit = (file, id = sid()) => ({ session_id: id, cwd: work, tool_input: { file_path: file } })
const button = (root) => join(root, 'src/components/ui/button.tsx')

// --- protect-env -----------------------------------------------------------

for (const name of ['.env', '.env.local', '.env.production', '.envrc', '.env-backup', '.ENV.PROD', '.Env']) {
  test(`protect-env denies ${name}`, () => {
    const result = run('protect-env.mjs', { tool_input: { file_path: join(kit, name) } })
    assert.equal(result.status, 0)
    assert.equal(JSON.parse(result.stdout).hookSpecificOutput.permissionDecision, 'deny')
  })
}

for (const name of ['.env.example', 'environment.ts', 'src/env.ts']) {
  test(`protect-env allows ${name}`, () => {
    const result = run('protect-env.mjs', { tool_input: { file_path: join(kit, name) } })
    assert.equal(result.status, 0)
    assert.equal(result.stdout, '')
  })
}

test('protect-env ignores a payload without a file path', () => {
  assert.equal(run('protect-env.mjs', { tool_input: { command: 'ls' } }).stdout, '')
})

// --- format-and-lint -------------------------------------------------------

test('format-and-lint passes when both tools succeed', () => {
  fakeTool(kit, 'prettier')
  fakeTool(kit, 'eslint')
  const result = run('format-and-lint.mjs', edit(button(kit)))
  assert.equal(result.status, 0)
  assert.equal(result.stderr, '')
})

test('format-and-lint reports a Prettier failure (syntax error)', () => {
  fakeTool(kit, 'prettier', { status: 2, stderr: 'SyntaxError: Unexpected token' })
  fakeTool(kit, 'eslint')
  const result = run('format-and-lint.mjs', edit(button(kit)))
  assert.equal(result.status, 2)
  assert.match(result.stderr, /Prettier failed/)
  assert.match(result.stderr, /SyntaxError/)
})

test('format-and-lint reports ESLint errors printed on stdout (status 1)', () => {
  fakeTool(kit, 'prettier')
  fakeTool(kit, 'eslint', { status: 1, stdout: 'no-unused-vars' })
  const result = run('format-and-lint.mjs', edit(button(kit)))
  assert.equal(result.status, 2)
  assert.match(result.stderr, /ESLint failed/)
  assert.match(result.stderr, /no-unused-vars/)
})

test('format-and-lint reports an ESLint configuration error printed only on stderr (status 2)', () => {
  fakeTool(kit, 'prettier')
  fakeTool(kit, 'eslint', { status: 2, stderr: 'Invalid config' })
  const result = run('format-and-lint.mjs', edit(button(kit)))
  assert.equal(result.status, 2)
  assert.match(result.stderr, /Invalid config/)
})

test('format-and-lint reports a Prettier and an ESLint failure together, in one message', () => {
  fakeTool(kit, 'prettier', { status: 2, stderr: 'SyntaxError: bad' })
  fakeTool(kit, 'eslint', { status: 1, stdout: 'Parsing error' })
  const result = run('format-and-lint.mjs', edit(button(kit)))
  assert.equal(result.status, 2)
  assert.match(result.stderr, /\[1\/2\] Prettier failed[^]*SyntaxError: bad[^]*\[2\/2\] ESLint failed[^]*Parsing error/)
})

test('format-and-lint reports a tool killed by a signal', () => {
  fakeTool(kit, 'prettier', { script: 'kill -9 $$' })
  fakeTool(kit, 'eslint')
  const result = run('format-and-lint.mjs', edit(button(kit)))
  assert.equal(result.status, 2)
  assert.match(result.stderr, /signal SIGKILL/)
})

test('format-and-lint reports a tool that cannot start', () => {
  fakeTool(kit, 'eslint')
  writeFileSync(join(kit, 'node_modules/.bin/prettier'), 'not executable') // present but without the execute bit
  const result = run('format-and-lint.mjs', edit(button(kit)))
  assert.equal(result.status, 2)
  assert.match(result.stderr, /could not start/)
})

test('no node_modules at all: nothing runs, exit 0, and the user is told once per session', () => {
  const first = run('format-and-lint.mjs', edit(button(kit)))
  assert.equal(first.status, 0)
  assert.match(JSON.parse(first.stdout).systemMessage, /has no node_modules yet/)
  assert.match(JSON.parse(first.stdout).systemMessage, new RegExp(kit))
  const second = run('format-and-lint.mjs', edit(button(kit)))
  assert.equal(second.status, 0)
  assert.equal(second.stdout, '', 'the note is not repeated on every edit')
  const stop = run('typecheck.mjs', { session_id: sid(), cwd: kit })
  assert.equal(stop.status, 0)
  assert.equal(stop.stdout, '')
})

test('partial install: a missing Prettier or ESLint in a project that has node_modules is reported', () => {
  fakeTool(kit, 'prettier') // node_modules exists, eslint does not
  const noEslint = run('format-and-lint.mjs', edit(button(kit)))
  assert.equal(noEslint.status, 2)
  assert.match(noEslint.stderr, /ESLint failed .*node_modules\/\.bin\/eslint is missing although node_modules exists/)

  renameSync(join(kit, 'node_modules/.bin/prettier'), join(kit, 'node_modules/.bin/eslint'))
  const noPrettier = run('format-and-lint.mjs', edit(button(kit)))
  assert.equal(noPrettier.status, 2)
  assert.match(noPrettier.stderr, /Prettier failed .*node_modules\/\.bin\/prettier is missing/)
  assert.doesNotMatch(noPrettier.stderr, /ESLint failed/)
})

test('covered file types: Prettier for code, CSS, JSON and Markdown; ESLint only for JS and TS', () => {
  const root = loggingProject(`types-${session}`)
  const expected = { 'a.ts': 'pe', 'a.tsx': 'pe', 'a.mts': 'pe', 'a.js': 'pe', 'a.jsx': 'pe', 'a.mjs': 'pe', 'a.cjs': 'pe', 'a.css': 'p', 'data.json': 'p', 'notes.md': 'p', 'A.TSX': 'pe' }
  for (const [name, tools] of Object.entries(expected)) {
    rmSync(join(root, 'calls.log'), { force: true })
    write(join(root, 'src', name), 'x')
    assert.equal(run('format-and-lint.mjs', edit(join(root, 'src', name))).status, 0, name)
    const ran = calls(root).map((line) => line.split(' ')[0][0]).join('')
    assert.equal(ran, tools, `${name}: ran ${calls(root).join(' | ')}`)
    assert.ok(calls(root).every((line) => line.endsWith(join(root, 'src', name))), 'the tools receive the edited file')
  }
})

test('format-and-lint ignores other file types, missing files and files in node_modules or .next', () => {
  fakeTool(kit, 'prettier', { status: 2 })
  fakeTool(kit, 'eslint', { status: 2 })
  for (const name of ['notes.txt', 'logo.svg', 'image.png', 'Makefile', 'node_modules/pkg/index.js', '.next/server/page.js']) {
    write(join(kit, name), 'x')
    assert.equal(run('format-and-lint.mjs', edit(join(kit, name))).status, 0, name)
  }
  assert.equal(run('format-and-lint.mjs', edit(join(kit, 'src/gone.tsx'))).status, 0)
})

test('format-and-lint resolves a relative file path against the session folder', () => {
  const root = loggingProject(`relative-${session}`)
  const result = run('format-and-lint.mjs', { session_id: sid(), cwd: root, tool_input: { file_path: 'src/components/ui/button.tsx' } })
  assert.equal(result.status, 0)
  assert.equal(calls(root).length, 2)
})

// --- which projects count (M2) ---------------------------------------------

test('format-and-lint leaves a look-alike project without the marker alone', () => {
  const other = makeProject(`other-${session}`, { marker: false })
  fakeTool(other, 'prettier', { status: 2, stderr: 'must not run' })
  assert.equal(run('format-and-lint.mjs', edit(button(other))).status, 0)
  assert.deepEqual(stateRecords(), [], 'a foreign project is not remembered')
})

test('an empty adminKit object or a marker without a version does not make a project a kit', () => {
  for (const [index, adminKit] of [{}, { version: '' }, { version: 'x' }, true].entries()) {
    const other = makeProject(`empty-marker-${session}-${index}`, { pkg: { name: 'x', adminKit } })
    fakeTool(other, 'prettier', { status: 2, stderr: 'must not run' })
    fakeTool(other, 'tsc', { status: 2, stderr: 'must not run' })
    assert.equal(run('format-and-lint.mjs', edit(button(other))).status, 0, JSON.stringify(adminKit))
    assert.equal(run('typecheck.mjs', { session_id: sid(), cwd: other }).status, 0, JSON.stringify(adminKit))
  }
})

test('a kit whose button component was renamed or removed is still recognised by its marker', () => {
  const root = loggingProject(`renamed-${session}`, { tsc: 'echo "error TS1"; exit 2' })
  renameSync(button(root), join(root, 'src/components/ui/action.tsx'))
  assert.equal(run('format-and-lint.mjs', edit(join(root, 'src/components/ui/action.tsx'))).status, 0)
  assert.equal(calls(root).length, 2)
  assert.equal(run('typecheck.mjs', { session_id: sid(), cwd: work }).status, 2)
})

// --- typecheck (Stop) ------------------------------------------------------

test('typecheck passes on a clean project', () => {
  fakeTool(kit, 'tsc')
  const result = run('typecheck.mjs', { session_id: sid(), cwd: kit })
  assert.equal(result.status, 0)
  assert.equal(result.stderr, '')
})

test('typecheck reports errors printed on stdout', () => {
  fakeTool(kit, 'tsc', { status: 2, stdout: 'a.ts(1,1): error TS2322: nope' })
  const result = run('typecheck.mjs', { session_id: sid(), cwd: join(kit, 'src') })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /TypeScript failed/)
  assert.match(result.stderr, /TS2322/)
})

test('typecheck reports a failure printed only on stderr', () => {
  fakeTool(kit, 'tsc', { status: 2, stderr: 'error TS5083: Cannot read file tsconfig.json' })
  const result = run('typecheck.mjs', { session_id: sid(), cwd: kit })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /TS5083/)
})

test('typecheck reports a failure that printed nothing', () => {
  fakeTool(kit, 'tsc', { status: 1 })
  const result = run('typecheck.mjs', { session_id: sid(), cwd: kit })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /printed nothing/)
})

test('typecheck stays quiet when stop_hook_active, so a turn cannot loop', () => {
  fakeTool(kit, 'tsc', { status: 2, stdout: 'error' })
  assert.equal(run('typecheck.mjs', { session_id: sid(), cwd: kit, stop_hook_active: true }).status, 0)
})

test('typecheck truncates long output', () => {
  fakeTool(kit, 'tsc', { script: 'i=0; while [ $i -lt 80 ]; do echo "error line $i"; i=$((i+1)); done; exit 2' })
  const result = run('typecheck.mjs', { session_id: sid(), cwd: kit })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /50 more lines/)
  assert.doesNotMatch(result.stderr, /error line 45/)
})

test('typecheck from the parent folder checks the project edited in this session', () => {
  fakeTool(kit, 'prettier')
  fakeTool(kit, 'eslint')
  fakeTool(kit, 'tsc', { status: 2, stdout: 'error TS1005' })
  // Without an edit the parent folder is not a kit project: nothing to check.
  assert.equal(run('typecheck.mjs', { session_id: sid(), cwd: work }).status, 0)
  assert.equal(run('format-and-lint.mjs', edit(button(kit))).status, 0)
  const result = run('typecheck.mjs', { session_id: sid(), cwd: work })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /TS1005/)
})

test('typecheck ignores an unrelated project without the marker', () => {
  const other = makeProject(`plain-${session}`, { marker: false })
  fakeTool(other, 'tsc', { status: 2, stdout: 'must not run' })
  assert.equal(run('typecheck.mjs', { session_id: sid(), cwd: other }).status, 0)
})

test('partial install: a missing tsc in a project that has node_modules is reported', () => {
  fakeTool(kit, 'prettier')
  const result = run('typecheck.mjs', { session_id: sid(), cwd: kit })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /TypeScript failed .*node_modules\/\.bin\/tsc is missing although node_modules exists/)
})

test('no node_modules at all: the Stop hook exits 0 and tells the user once which project was not checked', () => {
  const first = run('typecheck.mjs', { session_id: sid(), cwd: kit })
  assert.equal(first.status, 0)
  assert.match(JSON.parse(first.stdout).systemMessage, new RegExp(`no type check ran in ${kit}`))
  const second = run('typecheck.mjs', { session_id: sid(), cwd: kit })
  assert.equal(second.status, 0)
  assert.equal(second.stdout, '')
})

// --- every project of the session, one message (S4) ------------------------

test('two failing projects: both are checked and named in one exit-2 message', () => {
  const a = loggingProject(`fail-a-${session}`, { tsc: 'echo "a.ts(1,1): error TS1111"; exit 2' })
  const b = loggingProject(`fail-b-${session}`, { tsc: 'echo "b.ts(1,1): error TS2222"; exit 2' })
  for (const root of [a, b]) assert.equal(run('format-and-lint.mjs', edit(button(root))).status, 0)
  const result = run('typecheck.mjs', { session_id: sid(), cwd: work })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /2 of 2 projects failed/)
  for (const expected of [a, b, 'TS1111', 'TS2222']) assert.ok(result.stderr.includes(expected), `message names ${expected}`)
  for (const root of [a, b]) assert.equal(calls(root).filter((line) => line.startsWith('tsc')).length, 1, `tsc ran in ${root}`)
})

test('a failing, a passing, an uninstalled and a partially installed project: all checked, failures aggregated', () => {
  const failing = loggingProject(`mix-fail-${session}`, { tsc: 'echo "error TS3333"; exit 1' })
  const passing = loggingProject(`mix-pass-${session}`)
  const partial = loggingProject(`mix-partial-${session}`)
  rmSync(join(partial, 'node_modules/.bin/tsc'))
  const uninstalled = makeProject(`mix-none-${session}`)
  for (const root of [failing, passing, partial, uninstalled]) run('format-and-lint.mjs', edit(button(root)))
  const result = run('typecheck.mjs', { session_id: sid(), cwd: work })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /2 of 4 projects failed/)
  assert.ok(result.stderr.includes(failing) && result.stderr.includes('TS3333'))
  assert.ok(result.stderr.includes(partial) && result.stderr.includes('tsc is missing'))
  assert.ok(!result.stderr.includes(passing))
  assert.ok(result.stderr.includes('Not checked (missing node_modules): ' + uninstalled))
  assert.ok(!result.stderr.split('\n').some((line) => line.includes('TypeScript') && line.includes(uninstalled)))
  assert.equal(calls(passing).filter((line) => line.startsWith('tsc')).length, 1)
})

test('monorepo with two kits under a plain root: each edit goes to its own kit and Stop checks both', () => {
  const repo = join(work, `mono-${session}`)
  write(join(repo, 'package.json'), JSON.stringify({ name: 'monorepo', workspaces: ['apps/*'] }))
  const a = loggingProject(`mono-${session}/apps/a`, { tsc: 'echo "error in A"; exit 2' })
  const b = loggingProject(`mono-${session}/apps/b`, { tsc: 'echo "error in B"; exit 2' })
  fakeTool(repo, 'prettier', { script: 'echo "root tool must not run" >&2; exit 2' })
  for (const root of [a, b]) assert.equal(run('format-and-lint.mjs', { session_id: sid(), cwd: repo, tool_input: { file_path: button(root) } }).status, 0)
  assert.deepEqual([calls(a).length, calls(b).length], [2, 2])
  const result = run('typecheck.mjs', { session_id: sid(), cwd: repo })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /error in A/)
  assert.match(result.stderr, /error in B/)
  // From inside one kit, the other one edited in this session is still checked.
  const fromA = run('typecheck.mjs', { session_id: sid(), cwd: join(a, 'src') })
  assert.match(fromA.stderr, /2 of 2 projects failed/)
})

test('the project the session runs in is checked together with the edited ones, each once', () => {
  const here = loggingProject(`here-${session}`, { tsc: 'echo "error HERE"; exit 2' })
  const edited = loggingProject(`edited-${session}`, { tsc: 'echo "error EDITED"; exit 2' })
  run('format-and-lint.mjs', edit(button(edited)))
  run('format-and-lint.mjs', edit(button(here)))
  const result = run('typecheck.mjs', { session_id: sid(), cwd: here })
  assert.match(result.stderr, /2 of 2 projects failed/)
  assert.equal(calls(here).filter((line) => line.startsWith('tsc')).length, 1)
})

// --- time budget (S4) ------------------------------------------------------

const hookTimeouts = () => {
  const config = JSON.parse(readFileSync(join(hooks, 'hooks.json'), 'utf8')).hooks
  return { post: config.PostToolUse[0].hooks[0].timeout * 1000, stop: config.Stop[0].hooks[0].timeout * 1000 }
}

test('the default time budgets end well before the timeouts in hooks.json', () => {
  const timeouts = hookTimeouts()
  assert.ok(POST_TOOL_BUDGET_MS <= timeouts.post - 10_000, `post budget ${POST_TOOL_BUDGET_MS} vs timeout ${timeouts.post}`)
  assert.ok(STOP_BUDGET_MS <= timeouts.stop - 10_000, `stop budget ${STOP_BUDGET_MS} vs timeout ${timeouts.stop}`)
})

/** A tool that records its process id, starts a child process and then hangs for a minute. */
// Allow a cold shell to start and record both PIDs even when a build runs concurrently.
// The simulated hang is 60 s. Keep the 10 s upper bound and all output and process checks.
const slowFixtureBudget = '1800'
const hangingTool = (root, ignoreTerm = false) =>
  `${ignoreTerm ? "trap '' TERM\n" : ''}echo $$ > "${root}/tool.pid"\nsleep 60 &\necho $! > "${root}/child.pid"\necho "started work"\nwait`
const pids = (root) => ['tool.pid', 'child.pid'].map((file) => Number(readFileSync(join(root, file), 'utf8')))

for (const ignoreTerm of [false, true]) {
  test(`a slow Prettier is stopped at the budget, with its child process${ignoreTerm ? ' (even when both ignore SIGTERM)' : ''}, and reported in time`, async () => {
    const root = loggingProject(`slow-post-${session}`)
    fakeTool(root, 'prettier', { script: hangingTool(root, ignoreTerm) })
    const started = Date.now()
    const result = await runAsync('format-and-lint.mjs', edit(button(root)), { ADMIN_KIT_HOOK_BUDGET_MS: slowFixtureBudget })
    const elapsed = Date.now() - started
    assert.equal(result.status, 2)
    assert.match(result.stderr, /Prettier failed .*did not finish within the hook's time budget/)
    assert.match(result.stderr, /started work/, 'what the tool printed before it was stopped is shown')
    assert.ok(elapsed < 10_000, `the hook answered after ${elapsed} ms, not after the tool's 60 s`)
    const [tool, child] = pids(root)
    await waitFor(() => !isAlive(tool) && !isAlive(child), 'the tool and its child to be gone', 5_000)
    // ESLint had no time left: it is reported as not run rather than silently skipped.
    assert.match(result.stderr, /ESLint failed .*not started: the time budget/)
  })
}

test('a slow type check is stopped at the budget and reported together with the other projects', async () => {
  const slow = loggingProject(`slow-stop-${session}`)
  fakeTool(slow, 'tsc', { script: hangingTool(slow) })
  const failing = loggingProject(`slow-fail-${session}`, { tsc: 'echo "error TS4444"; exit 2' })
  const passing = loggingProject(`slow-pass-${session}`)
  for (const root of [slow, failing, passing]) run('format-and-lint.mjs', edit(button(root)))
  const started = Date.now()
  const result = await runAsync('typecheck.mjs', { session_id: sid(), cwd: work }, { ADMIN_KIT_HOOK_BUDGET_MS: slowFixtureBudget })
  assert.equal(result.status, 2)
  assert.ok(Date.now() - started < 10_000)
  assert.match(result.stderr, /2 of 3 projects failed/)
  assert.ok(result.stderr.includes(slow) && /did not finish within the hook's time budget/.test(result.stderr))
  assert.ok(result.stderr.includes(failing) && result.stderr.includes('TS4444'), 'a slow project does not hide the others')
  const [tool, child] = pids(slow)
  await waitFor(() => !isAlive(tool) && !isAlive(child), 'the type check and its child to be gone', 5_000)
  assert.equal(calls(passing).filter((line) => line.startsWith('tsc')).length, 1)
})

test('when Claude Code cancels the hook, the running tool and its child are stopped too', async () => {
  const root = loggingProject(`cancel-${session}`)
  fakeTool(root, 'tsc', { script: hangingTool(root) })
  const hook = nodeAsync([join(hooks, 'typecheck.mjs')], { input: JSON.stringify({ session_id: sid(), cwd: root }), env: hookEnv() })
  await waitFor(() => existsSync(join(root, 'child.pid')), 'the tool to start')
  hook.child.kill('SIGTERM')
  const result = await hook.done
  assert.equal(result.status, 143)
  const [tool, child] = pids(root)
  await waitFor(() => !isAlive(tool) && !isAlive(child), 'the tool and its child to be gone', 5_000)
})

// --- session state (S5) ----------------------------------------------------

/** Two projects whose type check fails, edited under two different session ids. */
function twoSessions(idA, idB) {
  const a = loggingProject(`sess-a-${session}`, { tsc: 'echo "error from A"; exit 2' })
  const b = loggingProject(`sess-b-${session}`, { tsc: 'echo "error from B"; exit 2' })
  assert.equal(run('format-and-lint.mjs', edit(button(a), idA)).status, 0)
  assert.equal(run('format-and-lint.mjs', edit(button(b), idB)).status, 0)
  return { a, b }
}

for (const [idA, idB] of [['a/b', 'a:b'], ['Ελλάδα 💚', 'Ελλάδα 💙'], ['x'.repeat(300), `${'x'.repeat(299)}y`], ['A', 'a']]) {
  test(`sessions ${JSON.stringify(idA.slice(0, 12))} and ${JSON.stringify(idB.slice(0, 12))} (${idA.length} chars) keep separate state`, () => {
    const { a, b } = twoSessions(idA, idB)
    const stopA = run('typecheck.mjs', { session_id: idA, cwd: work })
    assert.equal(stopA.status, 2)
    assert.ok(stopA.stderr.includes('error from A') && !stopA.stderr.includes('error from B'), stopA.stderr)
    const stopB = run('typecheck.mjs', { session_id: idB, cwd: work })
    assert.ok(stopB.stderr.includes('error from B') && !stopB.stderr.includes('error from A'), stopB.stderr)
    assert.equal(calls(a).filter((line) => line.startsWith('tsc')).length, 1)
    assert.equal(calls(b).filter((line) => line.startsWith('tsc')).length, 1)
    // Fixed-length names that do not contain the session id.
    const sessions = readdirSync(state)
    assert.equal(sessions.length, 2)
    for (const name of sessions) assert.match(name, /^[0-9a-f]{32}$/)
    for (const record of stateRecords()) assert.match(record, /^[0-9a-f]{32}\/[0-9a-f]{32}\.json$/)
  })
}

test('a payload without a session id is never pooled with other sessions', () => {
  const a = loggingProject(`noid-a-${session}`, { tsc: 'echo "error from A"; exit 2' })
  const b = loggingProject(`noid-b-${session}`, { tsc: 'echo "error from B"; exit 2' })
  for (const root of [a, b]) {
    for (const payload of [{ cwd: work, tool_input: { file_path: button(root) } }, { session_id: '', cwd: work, tool_input: { file_path: button(root) } }, { session_id: null, cwd: work, tool_input: { file_path: button(root) } }]) {
      assert.equal(run('format-and-lint.mjs', payload).status, 0)
    }
    assert.equal(calls(root).length, 6, 'formatting and lint still run without a session id')
  }
  assert.deepEqual(stateRecords(), [], 'nothing is stored under a shared name')
  // Stop without an id from the parent folder: no project is attributed to it.
  assert.equal(run('typecheck.mjs', { cwd: work }).status, 0)
  // Stop without an id inside a project still checks that project.
  const inside = run('typecheck.mjs', { cwd: a })
  assert.equal(inside.status, 2)
  assert.ok(inside.stderr.includes('error from A') && !inside.stderr.includes('error from B'))
})

test('without a session id the transcript path identifies the session', () => {
  const a = loggingProject(`transcript-${session}`, { tsc: 'echo "error from A"; exit 2' })
  const payload = (transcript) => ({ transcript_path: transcript, cwd: work, tool_input: { file_path: button(a) } })
  run('format-and-lint.mjs', payload('/logs/one.jsonl'))
  assert.equal(run('typecheck.mjs', { transcript_path: '/logs/one.jsonl', cwd: work }).status, 2)
  assert.equal(run('typecheck.mjs', { transcript_path: '/logs/two.jsonl', cwd: work }).status, 0)
})

test('one record per project: repeated edits do not add records', () => {
  const root = loggingProject(`repeat-${session}`)
  for (let index = 0; index < 5; index += 1) run('format-and-lint.mjs', edit(button(root)))
  assert.equal(stateRecords().length, 1)
  const record = JSON.parse(readFileSync(join(state, stateRecords()[0]), 'utf8'))
  assert.equal(record.root, root)
})

test('twelve hooks writing at the same time lose no project', async () => {
  const roots = Array.from({ length: 12 }, (_, index) => loggingProject(`conc-${session}-${index}`, { tsc: `echo "error in project ${index}."; exit 2` }))
  const results = await Promise.all(roots.map((root) => runAsync('format-and-lint.mjs', edit(button(root)))))
  assert.deepEqual(results.map((result) => result.status), roots.map(() => 0))
  assert.equal(stateRecords().length, 12)
  assert.deepEqual(readdirSync(join(state, readdirSync(state)[0])).filter((name) => !name.endsWith('.json')), [], 'no temporary file is left')
  const stop = run('typecheck.mjs', { session_id: sid(), cwd: work })
  assert.equal(stop.status, 2)
  assert.match(stop.stderr, /12 of 12 projects failed/)
  for (let index = 0; index < 12; index += 1) assert.ok(stop.stderr.includes(`error in project ${index}.`), `project ${index}`)
})

test('a deleted or renamed project is dropped and its record removed', () => {
  const { a, b } = twoSessions(sid(), sid())
  assert.equal(stateRecords().length, 2)
  renameSync(b, `${b}-moved`)
  const result = run('typecheck.mjs', { session_id: sid(), cwd: work })
  assert.equal(result.status, 2)
  assert.ok(result.stderr.includes('error from A') && !result.stderr.includes('error from B'))
  assert.equal(stateRecords().length, 1, 'the record of the missing project is gone')
  // A project that stopped being a kit is dropped too.
  writeFileSync(join(a, 'package.json'), JSON.stringify({ name: 'no longer a kit' }))
  assert.equal(run('typecheck.mjs', { session_id: sid(), cwd: work }).status, 0)
  assert.equal(stateRecords().length, 0)
})

test('expired records, stale temporary files and empty session folders are cleaned up', () => {
  const { a } = twoSessions('old-session', 'old-session')
  const oldDir = join(state, readdirSync(state)[0])
  write(join(oldDir, 'abc.json.123.x.tmp'), 'partial')
  const longAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  for (const name of readdirSync(oldDir)) utimesSync(join(oldDir, name), longAgo, longAgo)
  // The legacy 0.2.0 location inside the temp folder.
  write(join(work, 'tmp/admin-kit-hooks/old.json'), '[]')
  write(join(work, 'tmp/admin-kit-hooks/recent.json'), '[]')
  utimesSync(join(work, 'tmp/admin-kit-hooks/old.json'), longAgo, longAgo)

  const current = loggingProject(`current-${session}`)
  run('format-and-lint.mjs', edit(button(current), 'new-session'))
  assert.equal(run('typecheck.mjs', { session_id: 'new-session', cwd: work }).status, 0)

  assert.equal(existsSync(oldDir), false, 'the expired session folder is gone')
  assert.equal(readdirSync(state).length, 1, 'the current session is kept')
  assert.deepEqual(readdirSync(join(work, 'tmp/admin-kit-hooks')), ['recent.json'])
  // The old session no longer has projects.
  assert.equal(run('typecheck.mjs', { session_id: 'old-session', cwd: work }).status, 0)
  assert.equal(calls(a).filter((line) => line.startsWith('tsc')).length, 0)
})

test('a record that has expired by its own timestamp is not used, even before the sweep removes it', () => {
  const { a } = twoSessions(sid(), sid())
  const result = run('typecheck.mjs', { session_id: sid(), cwd: work }, { ADMIN_KIT_HOOKS_STATE_TTL_MS: '1' })
  assert.equal(result.status, 0)
  assert.equal(calls(a).filter((line) => line.startsWith('tsc')).length, 0)
  assert.equal(stateRecords().length, 0)
})

test('state that cannot be written does not break formatting', () => {
  const root = loggingProject(`nostate-${session}`)
  writeFileSync(state, 'a file where the state folder should be')
  const result = run('format-and-lint.mjs', edit(button(root)))
  assert.equal(result.status, 0)
  assert.equal(calls(root).length, 2)
  rmSync(state)
})

// --- payloads and wiring ---------------------------------------------------

test('hooks survive an empty or malformed payload', () => {
  for (const hook of ['protect-env.mjs', 'format-and-lint.mjs', 'typecheck.mjs']) {
    for (const input of ['not json', '', 'null', '[]', '"text"']) {
      assert.equal(node([join(hooks, hook)], { input, cwd: work, env: hookEnv() }).status, 0, `${hook} with ${JSON.stringify(input)}`)
    }
  }
})

test('hooks.json wires the three hooks to files that exist', () => {
  const config = JSON.parse(readFileSync(join(hooks, 'hooks.json'), 'utf8')).hooks
  const commands = Object.values(config).flat().flatMap((entry) => entry.hooks.map((hook) => hook.command))
  assert.equal(commands.length, 3)
  for (const command of commands) {
    const file = command.match(/hooks\/([\w-]+\.mjs)/)?.[1]
    assert.ok(file, command)
    assert.doesNotThrow(() => readFileSync(join(hooks, file)))
  }
})
