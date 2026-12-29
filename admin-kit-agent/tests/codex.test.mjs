import assert from 'node:assert/strict'
import { test } from 'node:test'
import { join } from 'node:path'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { makeWork, node, pkgRoot, readJson } from './_helpers.mjs'
import { validate } from '../scripts/starter/admin.mjs'

const section = {
  slug: 'visits',
  label: 'Visits',
  fields: [{ key: 'guest', label: 'Name', type: 'text' }],
  rows: [],
  crud: true,
}
const spec = {
  name: 'Test',
  home: 'Overview',
  theme: 'teal',
  backend: 'supabase-prisma',
  sections: [section],
}

test('managed records are opt-in, typed, never populated from public samples or arbitrary URLs', () => {
  assert.equal(validate(spec), spec)
  assert.throws(() => validate({ ...spec, backend: undefined }))
  for (const change of [
    { fields: [{ key: 'id', label: 'ID' }] },
    { rows: [{ guest: 'Example' }] },
    { endpoint: '/api/example' },
    { crud: 'true' },
  ])
    assert.throws(() => validate({ ...spec, sections: [{ ...section, ...change }] }))
})

test('CRUD scaffold includes a reproducible backend only on request', (t) => {
  const temp = makeWork('admin-crud')
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  const folder = join(temp, 'workspace')
  const result = node([join(pkgRoot, 'scripts/scaffold.mjs'), folder, '--brief', '-'], {
    input: JSON.stringify(spec),
  })
  assert.equal(result.status, 0, result.stderr)
  for (const [dir, name] of [
    ['accessibility', 'accessibility'],
    ['web-design-guidelines', 'web-design-guidelines'],
    ['composition-patterns', 'vercel-composition-patterns'],
    ['react-best-practices', 'vercel-react-best-practices'],
  ]) {
    const localName = (scope) =>
      readFileSync(join(folder, scope, 'skills', dir, 'SKILL.md'), 'utf8').split(/\r?\n/)[1]
    assert.equal(localName('.agents'), 'name: bcoders-' + name)
    assert.equal(localName('.claude'), 'name: ' + name)
  }
  const pkg = readJson(join(folder, 'package.json'))
  const lock = readJson(join(folder, 'package-lock.json'))
  assert.equal(pkg.adminKit.backend, spec.backend)
  for (const key of ['dependencies', 'devDependencies'])
    assert.deepEqual(pkg[key], lock.packages[''][key])
  assert.equal(pkg.version, lock.version)
  for (const file of [
    'prisma/schema.prisma',
    'src/app/api/admin/[[...resource]]/route.ts',
    'src/components/admin/crud-page.tsx',
    '.env.example',
  ])
    assert.ok(existsSync(join(folder, file)), file)
  const extra = node([join(folder, 'scripts/admin.mjs'), 'page', '-'], {
    cwd: folder,
    input: JSON.stringify({ ...section, slug: 'second' }),
  })
  assert.equal(extra.status, 0, extra.stderr)
  assert.equal(readJson(join(folder, 'src/config/admin.json')).sections[1].crud, true)
  const sample = join(temp, 'sample')
  const plain = node([join(pkgRoot, 'scripts/scaffold.mjs'), sample, '--brief', '-'], {
    input: JSON.stringify({
      ...spec,
      backend: undefined,
      sections: [{ ...section, crud: undefined }],
    }),
  })
  assert.equal(plain.status, 0, plain.stderr)
  assert.equal(existsSync(join(sample, 'prisma')), false)
  assert.equal(readJson(join(sample, 'package.json')).dependencies['@prisma/client'], undefined)
})

test('Codex hook handles multi-file patches, moves and stop checks only inside a kit', (t) => {
  const temp = makeWork('admin-codex')
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  const kit = join(temp, 'kit')
  mkdirSync(kit)
  writeFileSync(join(kit, 'package.json'), JSON.stringify({ adminKit: { version: '0.6.0' } }))
  const hook = (event, command, cwd = kit) =>
    node([join(pkgRoot, 'hooks/codex.mjs')], {
      input: JSON.stringify({
        hook_event_name: event,
        cwd,
        tool_name: 'apply_patch',
        tool_input: { command },
      }),
    })
  for (const header of ['Add File', 'Delete File', 'Move to', 'Update File']) {
    const patch =
      '*** Begin Patch\n*** Update File: src/a.ts\n*** ' +
      header +
      ': src/.ENV.local\n*** End Patch'
    assert.equal(hook('PreToolUse', patch).status, 2)
    assert.equal(hook('PreToolUse', patch, temp).status, 0)
  }
  assert.equal(hook('PreToolUse', '*** Update File: .env.example').status, 0)
  writeFileSync(join(kit, 'file.ts'), 'export {}')
  for (const file of ['typescript/bin/tsc', 'prettier/bin/prettier.cjs', 'eslint/bin/eslint.js']) {
    const entry = join(kit, 'node_modules', file)
    mkdirSync(join(entry, '..'), { recursive: true })
    writeFileSync(entry, 'process.exitCode = 1')
  }
  assert.equal(hook('PostToolUse', '*** Update File: file.ts').status, 2)
  assert.equal(hook('PostToolUse', '*** Update File: ../file.ts').status, 0)
  assert.equal(hook('Stop', '').status, 2)
  assert.equal(hook('Stop', '', temp).status, 0)
})

test('Codex filters shell commands before execution and keeps linting scoped to patches', (t) => {
  const { PreToolUse, PostToolUse } = readJson(join(pkgRoot, 'hooks/codex.json')).hooks
  const before = new RegExp(PreToolUse[0].matcher)
  assert.ok(before.test('Bash') && before.test('apply_patch'))
  assert.equal(before.test('mcp__test__Bash'), false)
  assert.equal(new RegExp(PostToolUse[0].matcher).test('Bash'), false)

  const temp = makeWork('admin-codex-shell')
  t.after(() => rmSync(temp, { recursive: true, force: true }))
  const kit = join(temp, 'kit')
  const cwd = join(kit, 'src')
  mkdirSync(cwd, { recursive: true })
  writeFileSync(join(kit, 'package.json'), JSON.stringify({ adminKit: { version: '0.6.0' } }))
  const shell = (command, extra = {}) =>
    node([join(pkgRoot, 'hooks/codex.mjs')], {
      input: JSON.stringify({
        hook_event_name: 'PreToolUse',
        tool_name: 'Bash',
        tool_input: { command },
        cwd,
        ...extra,
      }),
    })

  for (const command of [
    'Get-Content -LiteralPath ".\\.ENV.local"',
    "Set-Content -Path 'C:\\test project\\.env' -Value placeholder",
    'Copy-Item .env.example -Destination .env.production',
    'Move-Item "config/.envrc" config/settings',
    'Remove-Item -Path .env*',
    'type .env-backup',
    'cat <../.env',
    'printf placeholder>>.env.local',
    'echo ok && cat ".env.example" | tee /tmp/.env.private',
    'cat .env.example; rm -f .env.example.bak',
    'git show HEAD:.env',
    'node --env-file=.env.test app.js',
    'node -e "require(\'node:fs\').readFileSync(\'.env\')"',
    'cat .ENV.EXAMPLE',
    'cat .env.example*',
    'Get-Content "config/.env.example backup"',
    'cat ".env.example,local"',
    'cat ".en"v.local',
    'cat .env.example".local"',
    'cat .en\\\nv.local',
  ]) {
    const result = shell(command)
    assert.equal(result.status, 2, command)
    assert.equal(result.stdout, '')
    assert.equal(
      result.stderr.trim(),
      'Admin Kit protects environment files. Use .env.example with placeholders.',
    )
  }
  assert.equal(shell('cat .env', { stop_hook_active: true }).status, 2)
  assert.equal(shell(undefined).status, 2)
  assert.equal(shell('cat .env', { cwd: temp }).status, 0)
  for (const command of [
    'Get-Content -LiteralPath ".\\.env.example"',
    'cat "dir with spaces/.env.example"',
    'cat .env.example && echo placeholder > src/.env.example',
    'git diff -- src/env.ts config/my.env',
    'node -e "console.log(process.env.NODE_ENV)"',
    "rg 'import.meta.env' src",
    'npm run check',
  ]) {
    const result = shell(command)
    assert.equal(result.status, 0, command)
    assert.equal(result.stdout + result.stderr, '')
  }
})
