import { spawn } from 'node:child_process'
import test from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { makeWork, node, pkgRoot, readJson } from './_helpers.mjs'
import { validate } from '../scripts/starter/admin.mjs'

const section = {
  slug: 'bookings',
  label: 'Bookings',
  fields: [{ key: 'guest', label: 'Guest' }],
  rows: [{ guest: 'Anna' }],
}
const spec = { name: 'Hotel', home: 'Overview', theme: 'teal', sections: [section] }
function setup(t) {
  const dir = makeWork('admin-focused')
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const target = join(dir, 'Ξενοδοχείο Demo')
  const create = (data) =>
    node([join(pkgRoot, 'scripts/scaffold.mjs'), target, '--brief', '-'], {
      input: JSON.stringify(data),
    })
  const run = (...args) => node([join(target, 'scripts/admin.mjs'), ...args], { cwd: target })
  return { target, create, run }
}
test('focused generator includes requested pages, local project tools and no gallery routes', (t) => {
  const { create, target, run } = setup(t)
  const result = create(spec)
  assert.equal(result.status, 0, result.stderr)
  for (const name of [
    'src/app/(app)/bookings/page.tsx',
    'src/app/(app)/page.tsx',
    '.agents/skills/admin-builder/SKILL.md',
    '.claude/skills/admin-builder/SKILL.md',
  ])
    assert.ok(existsSync(join(target, name)), name)
  for (const name of ['src/app/(app)/crm', 'src/app/(auth)', 'src/app/(app)/invoice'])
    assert.ok(!existsSync(join(target, name)), name)
  assert.equal(JSON.parse(run('inspect').stdout).sections[0].count, 1)
  assert.equal(create(spec).status, 1)
})
test('invalid input cannot create paths, publish a half project or silently accept unknown fields', (t) => {
  const { target, create } = setup(t)
  for (const slug of ['../test', 'api', 'a/b', 'a.b', '[id]', 'foo\\bar', ''])
    assert.throws(() => validate({ ...spec, sections: [{ ...section, slug }] }))
  assert.throws(() => validate({ ...spec, unknown: 1 }))
  assert.throws(() => validate({ ...spec, sections: [{ ...section, rows: [{}] }] }))
  assert.equal(create({ ...spec, sections: [section, section] }).status, 1)
  assert.ok(!existsSync(target))
})
test('incremental commands preserve previous edits and reject overwrites and unsafe endpoints', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  assert.equal(run('component', 'GuestStatus').status, 0)
  const component = join(target, 'src/components/admin/guest-status.tsx')
  writeFileSync(component, 'custom')
  assert.equal(run('component', 'GuestStatus').status, 1)
  assert.equal(run('component', '../Bad').status, 1)
  const file = join(target, 'rooms.json')
  writeFileSync(file, JSON.stringify({ ...section, slug: 'rooms', label: 'Rooms', rows: [] }))
  assert.equal(run('page', file).status, 0)
  assert.equal(run('page', file).status, 1)
  assert.equal(run('api', 'bookings', '/api/bookings').status, 1)
  for (const url of ['https://example.com', '//foo', '/api/../secrets'])
    assert.equal(run('api', 'rooms', url).status, 1)
  assert.equal(run('api', 'rooms', '/api/rooms').status, 0)
  assert.equal(run('theme', 'ocean', 'Hotel II').status, 0)
  const current = readJson(join(target, 'src/config/admin.json'))
  assert.equal(current.name, 'Hotel II')
  assert.equal(current.sections[1].endpoint, '/api/rooms')
  assert.deepEqual(current.sections[0], section)
  assert.equal(readFileSync(component, 'utf8'), 'custom')
})
test('dual marketplace resolves both plugin manifests and excludes QA dependencies', (t) => {
  const { target } = setup(t)
  const result = node([join(pkgRoot, 'scripts/prepare-marketplace.mjs'), target, '--both'])
  assert.equal(result.status, 0, result.stderr)
  const catalog = readJson(join(target, '.agents/plugins/marketplace.json'))
  const source = join(pkgRoot, '../.agents/plugins/marketplace.json')
  if (existsSync(source)) assert.deepEqual(catalog, readJson(source))
  const plugin = join(target, catalog.plugins[0].source.path)
  for (const name of ['.claude-plugin', '.codex-plugin'])
    assert.equal(readJson(join(plugin, name, 'plugin.json')).name, 'admin-kit')
  assert.equal(existsSync(join(plugin, 'qa/node_modules')), false)
})
test('studio generates fixtures, indexes kit components and edits one literal without regeneration', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  for (const kind of ['card', 'metric', 'action'])
    assert.equal(run('component', 'Guest' + kind, kind).status, 0)
  const registry = JSON.parse(run('registry').stdout)
  for (const group of ['ui', 'shell', 'widgets'])
    assert.ok(registry.some((item) => item.group === group))
  assert.equal(registry.filter((item) => item.preview).length, 3)
  assert.match(readFileSync(join(target, 'src/config/examples.ts'), 'utf8'), /guestmetric.preview/)
  const patch = join(target, 'patch.json')
  const file = join(target, 'src/components/admin/guestaction.tsx')
  const before = readFileSync(file, 'utf8')
  for (const match of ['count', 'not here', '']) {
    writeFileSync(patch, JSON.stringify({ before: match, after: 'bad' }))
    assert.equal(run('edit', 'Guestaction', patch).status, 1)
    assert.equal(readFileSync(file, 'utf8'), before)
  }
  writeFileSync(patch, JSON.stringify({ before: 'count + 1', after: 'count + 2' }))
  assert.equal(run('edit', 'Guestaction', patch).status, 0)
  assert.equal(readFileSync(file, 'utf8'), before.replace('count + 1', 'count + 2'))
  assert.equal(run('edit', '../Other', patch).status, 1)
  assert.equal(run('component', 'Card').status, 1)
  assert.equal(run('component', 'Invalid', 'unknown').status, 1)
  const preview = join(target, 'src/components/admin/protected.preview.tsx')
  writeFileSync(preview, 'mine')
  assert.equal(run('component', 'Protected').status, 1)
  assert.equal(readFileSync(preview, 'utf8'), 'mine')
  assert.equal(existsSync(join(target, 'src/components/admin/protected.tsx')), false)
})
test('design and project memory survive separate invocations and preserve the original sections', (t) => {
  const { create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  assert.equal(run('remember', 'label', 'Reset stay').status, 0)
  assert.equal(run('remember', 'bad key', 'text').status, 1)
  assert.equal(run('design', 'round', 'compact', 'mono').status, 0)
  assert.equal(run('design', 'other', 'compact', 'mono').status, 1)
  assert.equal(run('theme', 'ocean').status, 0)
  const state = JSON.parse(run('inspect').stdout)
  assert.equal(state.decisions.label, 'Reset stay')
  assert.deepEqual(state.design, { radius: 'round', density: 'compact', font: 'mono' })
  assert.equal(state.sections[0].count, 1)
  assert.equal(run('forget', 'label').status, 0)
  assert.deepEqual(JSON.parse(run('inspect').stdout).decisions, {})
  assert.throws(() => validate({ ...spec, sections: [{ ...section, slug: 'component-preview' }] }))
})
test('example states remain distinct, reject duplicate writes and report orphaned previews', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  assert.equal(run('component', 'GuestCount', 'metric').status, 0)
  assert.equal(run('example', 'GuestCount', 'empty').status, 0)
  const path = join(target, 'src/components/admin/guest-count.empty.preview.tsx')
  writeFileSync(path, 'edited')
  assert.equal(run('example', 'GuestCount', 'empty').status, 1)
  assert.equal(readFileSync(path, 'utf8'), 'edited')
  assert.equal(run('example', 'GuestCount', '../outside').status, 1)
  const guest = JSON.parse(run('registry').stdout).find((item) => item.slug === 'guest-count')
  assert.deepEqual(guest.examples, ['guest-count', 'guest-count.empty'])
  assert.match(
    readFileSync(join(target, 'src/config/examples.ts'), 'utf8'),
    /guest-count.empty.preview/,
  )
  rmSync(join(target, 'src/components/admin/guest-count.tsx'))
  assert.equal(run('sync').status, 1)
})
function concurrent(target, args, input = '') {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(target, 'scripts/admin.mjs'), ...args], {
      cwd: target,
    })
    let error = ''
    child.stderr.on('data', (chunk) => {
      error += chunk
    })
    child.stdout.resume()
    child.on('error', reject)
    child.on('close', (code) => (code === 0 ? resolve() : reject(Error(error || String(code)))))
    child.stdin.end(input)
  })
}
test('concurrent commands preserve every successful page and memory entry', async (t) => {
  const { target, run, create } = setup(t)
  assert.equal(create(spec).status, 0)
  const pages = Array.from({ length: 12 }, (_, i) => 'extra-' + i)
  const keys = Array.from({ length: 24 }, (_, i) => 'key-' + i)
  await Promise.all([
    ...pages.map((slug) => concurrent(target, ['page', '-'], JSON.stringify({ ...section, slug }))),
    ...keys.map((key) => concurrent(target, ['remember', key, 'stored'])),
  ])
  const info = JSON.parse(run('inspect').stdout)
  for (const key of keys) assert.equal(info.decisions[key], 'stored')
  for (const slug of pages) {
    assert(info.sections.some((s) => s.slug === slug))
    assert(existsSync(join(target, 'src/app/(app)', slug, 'page.tsx')))
  }
  assert.equal(run('validate').status, 0)
  assert(!existsSync(join(target, '.admin-kit.lock')))
})
test('exact custom exports only, including acronyms and prior filename conventions', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  const file = join(target, 'src/components/admin/kpibox.tsx')
  const patch = join(target, 'patch.json')
  writeFileSync(file, 'export function KPIBox(){return "aaa"}')
  writeFileSync(patch, JSON.stringify({ before: 'aaa', after: 'hello' }))
  assert.equal(run('edit', 'Kpibox', patch).status, 1)
  assert.equal(run('component', 'KPIBox').status, 1)
  assert.equal(readFileSync(file, 'utf8'), 'export function KPIBox(){return "aaa"}')
  assert.equal(run('edit', 'KPIBox', patch).status, 0)
  assert.equal(run('component', 'APIStatus').status, 0)
  assert(existsSync(join(target, 'src/components/admin/api-status.tsx')))
  assert.equal(run('example', 'ApiStatus', 'wrong').status, 1)
  assert.equal(run('example', 'APIStatus', 'good').status, 0)
})
test('Doctor distinguishes stale previews, conflicts, orphan routes, active locks and invalid JSON without writing', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  const inspect = JSON.parse(run('inspect').stdout)
  assert.equal(inspect.build, 'doctor.7')
  assert(inspect.capabilities.doctor && inspect.capabilities.lockedWrites)
  assert.equal(run('component', 'Library').status, 0)
  assert.equal(run('example', 'Library', 'showcase').status, 0)
  const report = () => JSON.parse(run('doctor').stdout)
  assert(report().ok)
  assert(report().findings.some((x) => x.code === 'IDENTICAL_EXAMPLE'))
  assert.match(
    readFileSync(join(target, 'src/app/component-preview/page.tsx'), 'utf8'),
    /@library.showcase/,
  )
  const index = join(target, 'src/config/examples.ts')
  writeFileSync(index, 'custom')
  const config = join(target, 'src/config/admin.json')
  writeFileSync(config, JSON.stringify({ ...spec, sections: [{ ...section, slug: 'lost' }] }))
  writeFileSync(join(target, 'admin-memory.json'), '[')
  writeFileSync(join(target, '.admin-kit.lock'), '123')
  const errors = report().findings.map((x) => x.code)
  for (const code of ['LOCKED', 'MISSING_PAGE', 'ORPHAN_PAGE', 'INDEX', 'MEMORY'])
    assert(errors.includes(code), code)
  assert.equal(readFileSync(index, 'utf8'), 'custom')
  assert.equal(run('validate').status, 1)
  writeFileSync(config, '{')
  assert(report().findings.some((x) => x.code === 'CONFIG'))
})
test('external Doctor identifies old projects without executing their scripts', (t) => {
  const { target, create } = setup(t)
  assert.equal(create(spec).status, 0)
  const file = join(target, 'package.json')
  const pkg = readJson(file)
  delete pkg.adminKit.build
  writeFileSync(file, JSON.stringify(pkg))
  writeFileSync(join(target, 'scripts/admin.mjs'), "throw Error('must never execute')")
  const result = node([join(pkgRoot, 'scripts/doctor.mjs'), target])
  const report = JSON.parse(result.stdout)
  assert.equal(report.build, null)
  assert.equal(report.capabilities.doctor, false)
  assert(report.findings.some((x) => x.code === 'LEGACY'))
  assert.equal(result.status, 0)
})
test('Doctor flags runtime imports of developer notes', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  writeFileSync(
    join(target, 'src/components/admin/sample.tsx'),
    "import preferences from '../../../admin-memory.json'\n",
  )
  const info = JSON.parse(run('doctor').stdout)
  assert(info.findings.some((f) => f.code === 'MEMORY_IMPORT' && f.severity === 'warning'))
})

test('Doctor checks section identity independently of comments, quotes and trailing commas', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create({ ...spec, sections: [section, { ...section, slug: 'refunds' }] }).status, 0)
  const path = join(target, 'src/app/(app)/bookings/page.tsx')
  const src = readFileSync(path, 'utf8')
  for (const arg of ["'refunds'", '"refunds",', '`refunds`', '\n/* old */"refunds",\n']) {
    writeFileSync(path, "// sectionBySlug('bookings')\n" + src.replace("'bookings'", arg))
    assert(JSON.parse(run('doctor').stdout).findings.some((x) => x.code === 'ORPHAN_PAGE'))
  }
  writeFileSync(path, src.replace("'bookings'", 'slug'))
  assert(JSON.parse(run('doctor').stdout).findings.some((x) => x.code === 'ROUTE_UNVERIFIED'))
  writeFileSync(path, src.replace("'bookings'", '`bookings`,'))
  assert.equal(run('validate').status, 0)
})
test('sync cannot silently retire CLI examples and never requires a preview for a helper', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  const dir = join(target, 'src/components/admin')
  writeFileSync(join(dir, 'util.tsx'), 'export const Helper = () => null')
  assert.equal(run('component', 'OrderCount', 'metric').status, 0)
  assert.equal(run('example', 'OrderCount', 'empty').status, 0)
  const plan = join(target, 'admin-previews.json')
  const index = join(target, 'src/config/examples.ts')
  const before = readFileSync(index, 'utf8')
  for (const key of ['order-count', 'order-count.empty']) {
    const file = join(dir, key + '.preview.tsx')
    const body = readFileSync(file, 'utf8')
    rmSync(file)
    assert.equal(run('sync').status, 1)
    assert.equal(readFileSync(index, 'utf8'), before)
    assert.deepEqual(readJson(plan), ['order-count', 'order-count.empty'])
    assert(JSON.parse(run('doctor').stdout).findings.some((x) => x.code === 'MISSING_PREVIEW'))
    writeFileSync(file, body)
  }
  assert.equal(run('sync').status, 0)
  assert.equal(run('doctor').status, 0)
})
test('missing mode and npm scripts do not conceal missing pages from external Doctor', (t) => {
  const { target, create } = setup(t)
  assert.equal(create(spec).status, 0)
  const file = join(target, 'package.json')
  const pkg = readJson(file)
  delete pkg.adminKit.mode
  delete pkg.scripts.doctor
  writeFileSync(file, JSON.stringify(pkg))
  rmSync(join(target, 'src/app/(app)/bookings/page.tsx'))
  const rep = JSON.parse(node([join(pkgRoot, 'scripts/doctor.mjs'), target]).stdout)
  assert.equal(rep.mode, 'focused')
  assert.equal(rep.capabilities.doctor, false)
  for (const code of ['MODE', 'SCRIPT', 'MISSING_PAGE'])
    assert(
      rep.findings.some((x) => x.code === code),
      code,
    )
})
test('local named exports and aliases support examples, edits and exact name checks', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  assert.equal(run('component', 'OrderCount').status, 0)
  const file = join(target, 'src/components/admin/order-count.tsx')
  const src = readFileSync(file, 'utf8').replace('export function', 'function')
  writeFileSync(
    file,
    src + '\nexport { OrderCount, OrderCount as OrderAlias, type Props }\n// export const Fake=1',
  )
  const item = JSON.parse(run('registry').stdout).find((e) => e.slug === 'order-count')
  assert.deepEqual(item.names, ['OrderCount', 'OrderAlias'])
  assert.equal(run('example', 'OrderAlias', 'empty').status, 0)
  assert.equal(run('example', 'Fake', 'bad').status, 1)
  assert.equal(run('doctor').status, 0)
})
test('edit refuses public renames and doctor detects a stale import after manual edits', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  assert.equal(run('component', 'OrderCount').status, 0)
  const file = join(target, 'src/components/admin/order-count.tsx')
  const src = readFileSync(file, 'utf8')
  const patch = join(target, 'patch.json')
  writeFileSync(
    patch,
    JSON.stringify({ before: 'function OrderCount', after: 'function TotalCount' }),
  )
  assert.equal(run('edit', 'OrderCount', patch).status, 1)
  assert.equal(readFileSync(file, 'utf8'), src)
  writeFileSync(file, src.replace('OrderCount', 'TotalCount'))
  assert(JSON.parse(run('doctor').stdout).findings.some((x) => x.code === 'PREVIEW_EXPORT'))
})
test('forget repairs invalid legacy memory entries one key at a time', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  const file = join(target, 'admin-memory.json')
  writeFileSync(
    file,
    JSON.stringify({ 'Invalid Key': 'ok', blank: ' ', long: 'a'.repeat(501), keep: 'Stored' }),
  )
  assert.equal(
    JSON.parse(run('doctor').stdout).findings.filter((x) => x.code === 'MEMORY').length,
    3,
  )
  for (const key of ['Invalid Key', 'blank', 'long']) assert.equal(run('forget', key).status, 0)
  assert.deepEqual(readJson(file), { keep: 'Stored' })
  assert.equal(run('doctor').status, 0)
})
test('focused locale is explicit, validated and included in inspection', (t) => {
  const { create, run } = setup(t)
  assert.throws(() => validate({ ...spec, locale: 'xx' }))
  const generated = create({ ...spec, locale: 'el' })
  assert.equal(generated.status, 0)
  assert.doesNotMatch(generated.stdout, /sign-in/)
  assert.equal(JSON.parse(run('inspect').stdout).locale, 'el')
})
test('built verifies the rendered section separately from the root index.html', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create({ ...spec, sections: [{ ...section, slug: 'index' }] }).status, 0)
  const base = join(target, '.next')
  const dir = join(base, 'server/app/index')
  mkdirSync(dir, { recursive: true })
  writeFileSync(
    join(base, 'app-path-routes-manifest.json'),
    JSON.stringify({ home: '/', catalog: '/index' }),
  )
  writeFileSync(join(base, 'server/app/index.html'), '<main>Home</main>')
  const html = join(dir, 'index.html')
  writeFileSync(html, '<div data-admin-section="refunds"></div>')
  assert.equal(run('built').status, 1)
  writeFileSync(html, '<div data-admin-section="index"></div>')
  assert.equal(run('built').status, 0)
})

test('named and default exports stay distinct for edits, aliases and type-only imports', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  assert.equal(run('component', 'SalesCard', 'metric').status, 0)
  const base = join(target, 'src/components/admin/sales-card')
  const file = base + '.tsx',
    preview = base + '.preview.tsx'
  const src = readFileSync(file, 'utf8')
  const patch = join(target, 'patch.json')
  writeFileSync(
    patch,
    JSON.stringify({
      before: 'export function SalesCard',
      after: 'export default function SalesCard',
    }),
  )
  assert.equal(run('edit', 'SalesCard', patch).status, 1)
  assert.equal(readFileSync(file, 'utf8'), src)
  const invalid = () =>
    JSON.parse(node([join(pkgRoot, 'scripts/doctor.mjs'), target]).stdout).findings.some(
      (x) => x.code === 'PREVIEW_EXPORT',
    )
  const named = src.replace('export function', 'export default function')
  writeFileSync(file, named)
  assert(invalid())
  writeFileSync(preview, "import Alt, { type Props, default as Other } from './sales-card'")
  assert(!invalid())
  writeFileSync(file, src)
  assert(invalid())
  writeFileSync(
    preview,
    "import type { Foo } from './sales-card'\nimport { SalesCard as Other, type Props } from './sales-card'",
  )
  assert(!invalid())
  writeFileSync(file, src + '\nexport { SalesCard as default }')
  writeFileSync(
    patch,
    JSON.stringify({ before: 'export { SalesCard as default }', after: '// removed' }),
  )
  assert.equal(run('edit', 'SalesCard', patch).status, 1)
})
test('reports may aggregate registered sources but cannot refer to a removed source', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(
    create({ ...spec, sections: [section, { ...section, slug: 'orders', label: 'Orders' }] })
      .status,
    0,
  )
  const path = join(target, 'src/app/(app)/reports')
  mkdirSync(path)
  const report = (slug) =>
    writeFileSync(
      join(path, 'page.tsx'),
      "import { sectionBySlug } from '@/config/admin'\nexport default function Reports(){ return sectionBySlug('bookings').rows.length + sectionBySlug('" +
        slug +
        "').rows.length }",
    )
  report('orders')
  assert.equal(run('validate').status, 0)
  assert.equal(JSON.parse(run('doctor').stdout).ok, true)
  report('missing')
  assert(JSON.parse(run('doctor').stdout).findings.some((x) => x.code === 'ORPHAN_PAGE'))
})
test('optional field types enforce JSON numbers and preserve text identifiers', () => {
  const typed = (type, guest) =>
    validate({
      ...spec,
      sections: [{ ...section, fields: [{ ...section.fields[0], type }], rows: [{ guest }] }],
    })
  assert.equal(typed('text', '0012').sections[0].rows[0].guest, '0012')
  assert.equal(typed('number', 12.25).sections[0].rows[0].guest, 12.25)
  for (const [type, value] of [
    ['number', '12,25'],
    ['text', 12],
    ['date', '12'],
  ])
    assert.throws(() => typed(type, value))
})
test('a failed component preflight replaces the previous successful run', async (t) => {
  const { withComponentReport } = await import('../qa/scripts/component-report.mjs')
  const out = makeWork('admin-reports')
  t.after(() => rmSync(out, { recursive: true, force: true }))
  const read = (name) => JSON.parse(readFileSync(join(out, name + '.json'), 'utf8'))
  await withComponentReport(out, (rows, runId) => {
    rows.push({ runId })
    return true
  })
  const first = read('run')
  assert(first.ok)
  assert.equal(first.runId, read('report')[0].runId)
  await assert.rejects(
    withComponentReport(out, () => {
      assert.equal(read('run').status, 'running')
      assert.deepEqual(read('report'), [])
      throw Error('missing preview')
    }),
    /missing preview/,
  )
  const second = read('run')
  assert.notEqual(first.runId, second.runId)
  assert.equal(second.status, 'failed')
  assert.equal(second.error, 'missing preview')
  assert.equal(second.total, 0)
  assert.deepEqual(read('report'), [])
})

test('Doctor checks the preview default separately and accepts elided type imports', (t) => {
  const { target, create, run } = setup(t)
  assert.equal(create(spec).status, 0)
  assert.equal(run('component', 'SalesCard', 'metric').status, 0)
  const base = join(target, 'src/components/admin/sales-card')
  const preview = base + '.preview.tsx',
    source = base + '.tsx'
  writeFileSync(
    source,
    readFileSync(source, 'utf8') +
      '\nexport type SalesCardProps = { title:string; value:number }\nexport interface Extra { label:string }',
  )
  const codes = (text) => {
    writeFileSync(preview, text)
    const result = node([join(pkgRoot, 'scripts/doctor.mjs'), target])
    return JSON.parse(result.stdout)
      .findings.filter((x) => x.severity === 'error')
      .map((x) => x.code)
  }
  const index = join(target, 'src/config/examples.ts')
  const original = readFileSync(index, 'utf8')
  writeFileSync(preview, 'export function Preview(){}')
  assert.equal(run('sync').status, 1)
  assert.equal(readFileSync(index, 'utf8'), original)
  const declaration =
    "import { SalesCard, SalesCardProps as Props, Extra } from './sales-card'\nconst props: Props = {title:'Day', value:57}\nfunction Preview(){return <SalesCard {...props} />}\n"
  assert.deepEqual(
    codes(declaration.replace('props: Props', 'props: Partial<Props>') + 'export default Preview'),
    [],
  )
  for (const suffix of ['export default Preview', 'export { Preview as default }'])
    assert.deepEqual(codes(declaration + suffix), [])
  for (const text of [
    'export function Preview(){}',
    'export default interface Props {}',
    "import type { Props as Preview } from './sales-card'; export default Preview",
    "import { type Preview } from './sales-card'; export { Preview as default }",
    'export type { Props as default }',
    'type Preview = {}; export { Preview as default }',
    '// export default Preview',
  ])
    assert.deepEqual(codes(text), ['PREVIEW_DEFAULT'])
  assert.deepEqual(
    codes(
      "import { SalesCardProps as Widget } from './sales-card'\nexport default function Preview(){return <Widget />}",
    ),
    ['PREVIEW_EXPORT'],
  )
  assert.deepEqual(
    codes(
      "import { Missing } from './sales-card'\nexport default function Preview(){return <Missing />}",
    ),
    ['PREVIEW_EXPORT'],
  )
})

test('gallery compares only the current inventory, rejecting incomplete, mixed and stale baselines', async (t) => {
  const { withComponentReport } = await import('../qa/scripts/component-report.mjs')
  const { digest, readBaseline, filename } = await import('../qa/scripts/component-images.mjs')
  const dir = makeWork('gallery')
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = filename('chromium', 'sales-card', 390, 'light')
  const path = join(dir, file)
  const data = Buffer.from('captured image')
  writeFileSync(path, data)
  writeFileSync(join(dir, 'retired.png'), 'not part of this run')
  const publish = () =>
    withComponentReport(dir, (results, runId) => {
      results.push({
        engine: 'chromium',
        examples: ['sales-card'],
        theme: 'light',
        width: 390,
        runId,
        screenshots: [{ file, sha256: digest(data) }],
      })
      return true
    })
  await publish()
  assert.deepEqual([...readBaseline(dir).keys()], [file])
  const run = join(dir, 'run.json')
  const status = JSON.parse(readFileSync(run, 'utf8'))
  for (const patch of [
    { status: 'running' },
    { ok: false, status: 'failed' },
    { total: 2 },
    { imageCount: 2 },
    { runId: 'other' },
  ]) {
    writeFileSync(run, JSON.stringify({ ...status, ...patch }))
    assert.throws(() => readBaseline(dir), /Invalid baseline/)
  }
  await publish()
  writeFileSync(path, 'different')
  assert.throws(() => readBaseline(dir), /changed baseline/)
  rmSync(path)
  assert.throws(() => readBaseline(dir), /Invalid baseline/)
  await assert.rejects(
    withComponentReport(dir, () => {
      throw Error('missing')
    }),
  )
  assert.throws(() => readBaseline(dir), /successful run/)
})
test('gallery limits rounding noise by area and channel, with a byte-strict option', async () => {
  const { withinTolerance } = await import('../qa/scripts/component-images.mjs')
  const observed = { width: 358, height: 1893, count: 37, maxDelta: 1 }
  assert(withinTolerance(observed, 1))
  assert(!withinTolerance(observed, 0))
  for (const change of [{ maxDelta: 2 }, { count: 68 }, { resizedTo: [358, 1894] }])
    assert(!withinTolerance({ ...observed, ...change }, 1))
})

test('edit protects public types, aliases and helpers separately from the editable component list', (t) => {
  const { create, run, target } = setup(t)
  assert.equal(create(spec).status, 0)
  assert.equal(run('component', 'SalesCard', 'metric').status, 0)
  const file = join(target, 'src/components/admin/sales-card.tsx')
  const src =
    readFileSync(file, 'utf8') +
    `
export type Props = { amount: number }
export interface SalesCardProps { value: number }
export function metricTitle(){return 'Today'}
const helper = 1
export {helper as count}
`
  writeFileSync(file, src)
  const patch = join(target, 'patch.json')
  for (const before of [
    'export type Props',
    'export interface SalesCardProps',
    'export function metricTitle',
    'export {helper as count}',
  ]) {
    writeFileSync(patch, JSON.stringify({ before, after: before.replace('export ', '') }))
    const result = run('edit', 'SalesCard', patch)
    assert.equal(result.status, 1, before)
    assert.match(result.stderr, /public export/)
    assert.equal(readFileSync(file, 'utf8'), src)
  }
  writeFileSync(patch, JSON.stringify({ before: "'Today'", after: "'Yesterday'" }))
  assert.equal(run('edit', 'SalesCard', patch).status, 0)
})

test('Doctor and sync agree on namespace, type-as-value and default re-export failures', (t) => {
  const { create, run, target } = setup(t)
  assert.equal(create(spec).status, 0)
  assert.equal(run('component', 'SalesCard', 'metric').status, 0)
  const base = join(target, 'src/components/admin/sales-card')
  writeFileSync(
    base + '.tsx',
    readFileSync(base + '.tsx', 'utf8') + '\nexport interface Props { label:string }\n',
  )
  const index = join(target, 'src/config/examples.ts')
  const initial = readFileSync(index, 'utf8')
  for (const [text, member] of [
    [
      "import * as C from './sales-card'; export default function Preview(){return <C.Missing />}",
      'Missing',
    ],
    ["import { Props as P } from './sales-card';export default P", 'Props'],
    [
      "import { Props } from './sales-card';export default function Preview(){return React.createElement(Props)}",
      'Props',
    ],
    ["export { Missing as default } from './sales-card'", 'Missing'],
  ]) {
    writeFileSync(base + '.preview.tsx', text)
    const result = node([join(pkgRoot, 'scripts/doctor.mjs'), target])
    assert.equal(result.status, 1, text)
    assert(
      JSON.parse(result.stdout).findings.some(
        (x) => x.code === 'PREVIEW_EXPORT' && x.fix.includes(member),
      ),
    )
    assert.equal(run('sync').status, 1, text)
    assert.equal(readFileSync(index, 'utf8'), initial)
  }
  for (const text of [
    "import * as C from './sales-card';export default function Preview(){return <C.SalesCard title='A' value={1}/>}",
    "import { Props as P } from './sales-card';const item:Partial<P>={};export default function Preview(){return null}",
    "export { SalesCard as default } from './sales-card'",
  ]) {
    writeFileSync(base + '.preview.tsx', text)
    assert.equal(run('sync').status, 0, text)
    assert.equal(run('doctor').status, 0, text)
  }
})

test('Doctor locates missing referenced kit modules and permits replacements', (t) => {
  const { create, run, target } = setup(t)
  assert.equal(create(spec).status, 0)
  for (const path of [
    'src/config/admin.ts',
    'src/config/navigation.ts',
    'src/config/messages.ts',
    'src/config/locale.ts',
    'src/app/providers.tsx',
    'src/components/shell/app-shell.tsx',
    'src/services/records.ts',
    'src/lib/record-display.ts',
    'src/lib/search-text.ts',
    'src/components/admin/section-page.tsx',
  ]) {
    const file = join(target, path)
    const body = readFileSync(file)
    rmSync(file)
    for (const result of [run('doctor'), node([join(pkgRoot, 'scripts/doctor.mjs'), target])]) {
      assert.equal(result.status, 1, path)
      assert(
        JSON.parse(result.stdout).findings.some(
          (x) => x.code === 'MISSING_MODULE' && x.path === path,
        ),
        path,
      )
    }
    writeFileSync(file, body)
  }
  const file = join(target, 'src/lib/search-text.ts')
  writeFileSync(file + 'x', readFileSync(file))
  rmSync(file)
  assert.equal(run('doctor').status, 0)
})

test('kit-info and both Doctors use the same semantic version marker', (t) => {
  const { create, run, target } = setup(t)
  assert.equal(create(spec).status, 0)
  const file = join(target, 'package.json'),
    pkg = readJson(file)
  for (const [version, status] of [
    ['0.5.0', 0],
    ['0.5.0-alpha.1', 0],
    ['0.5', 1],
    ['dev', 1],
    [5, 1],
    [null, 1],
  ]) {
    pkg.adminKit.version = version
    writeFileSync(file, JSON.stringify(pkg))
    assert.equal(node([join(pkgRoot, 'scripts/kit-info.mjs'), target]).status, status)
    for (const result of [run('doctor'), node([join(pkgRoot, 'scripts/doctor.mjs'), target])]) {
      assert.equal(result.status, status)
      if (status)
        assert(
          JSON.parse(result.stdout).findings.some(
            (x) => x.path === 'package.json' && x.fix.includes('adminKit.version'),
          ),
        )
    }
  }
})

test('memory diagnostics cover app, config, shell and library imports but skip comments and text', (t) => {
  const { create, run, target } = setup(t)
  assert.equal(create(spec).status, 0)
  const samples = {
    'src/app/client.tsx': "export { default as decisions } from '../../admin-memory.json'",
    'src/lib/data.ts': "const f=()=>import('../../admin-memory.json')",
    'src/config/labels.ts': "import data from '../../admin-memory.json'",
    'src/components/shell/extra.tsx': "const data=require('../../../admin-memory.json')",
  }
  for (const [path, body] of Object.entries(samples)) writeFileSync(join(target, path), body)
  writeFileSync(
    join(target, 'src/lib/notes.ts'),
    `// import x from '../../admin-memory.json'
  const note = "import y from '../../admin-memory.json'"
  import type T from '../../admin-memory.json'`,
  )
  const issues = JSON.parse(run('doctor').stdout).findings.filter((x) => x.code === 'MEMORY_IMPORT')
  assert.deepEqual(issues.map((x) => x.path).sort(), Object.keys(samples).sort())
  assert(issues.every((x) => x.severity === 'warning'))
})

test('theme changes update both stock icons and leave custom assets untouched', (t) => {
  const { create, run, target } = setup(t)
  assert.equal(create({ ...spec, theme: 'ocean' }).status, 0)
  const svg = join(target, 'src/app/icon.svg'),
    ico = join(target, 'src/app/favicon.ico')
  for (const [name, color] of [
    ['ocean', '#075e9b'],
    ['teal', '#087567'],
    ['berry', '#a32061'],
    ['indigo', '#5750f1'],
  ]) {
    if (name !== 'ocean') assert.equal(run('theme', name).status, 0)
    assert(readFileSync(svg, 'utf8').includes('fill="' + color + '"'))
    assert.deepEqual(
      readFileSync(ico),
      readFileSync(join(target, 'scripts/icons/' + name + '.ico')),
    )
  }
  writeFileSync(svg, '<svg>Custom</svg>')
  assert.equal(run('theme', 'teal').status, 0)
  assert.equal(readFileSync(svg, 'utf8'), '<svg>Custom</svg>')
  assert.deepEqual(readFileSync(ico), readFileSync(join(target, 'scripts/icons/teal.ico')))
  writeFileSync(ico, 'custom')
  assert.equal(run('theme', 'berry').status, 0)
  assert.equal(readFileSync(ico, 'utf8'), 'custom')
})

test('alternate public declarations, formatter quotes and wildcard previews remain usable', async (t) => {
  const { componentExports } = await import('../scripts/starter/syntax.mjs')
  const src = `export const CardA = () => null, CardB = () => null
    export const { Root, useCard, value: renamed } = createCard()
    export abstract class Base {}
    export const enum Size { Small, Large }`
  assert.deepEqual(componentExports(src).runtime, [
    'CardA',
    'CardB',
    'Root',
    'useCard',
    'renamed',
    'Base',
    'Size',
  ])
  const { create, run, target } = setup(t)
  assert.equal(create(spec).status, 0)
  const studio = join(target, 'scripts/studio.mjs')
  writeFileSync(
    studio,
    readFileSync(studio, 'utf8')
      .replaceAll("action === 'edit'", 'action==="edit"')
      .replaceAll("action === 'example'", 'action === "example"'),
  )
  assert.equal(run('doctor').status, 0)
  const base = join(target, 'src/components/admin/summary')
  writeFileSync(base + '.tsx', "export * from './impl'")
  writeFileSync(
    base + '.preview.tsx',
    "import { Counter } from './summary';export default function Preview(){return <Counter/>}",
  )
  writeFileSync(
    join(target, 'src/components/admin/impl.tsx'),
    'export function Counter(){return null}',
  )
  assert.equal(run('sync').status, 0)
  assert(
    JSON.parse(run('doctor').stdout).findings.some(
      (x) => x.code === 'PREVIEW_UNVERIFIED' && x.severity === 'warning',
    ),
  )
  writeFileSync(base + '.preview.tsx', "import Counter from './removed';export default Counter")
  assert.equal(run('sync').status, 1)
  assert(JSON.parse(run('doctor').stdout).findings.some((x) => x.code === 'PREVIEW_MODULE'))
})

test('previews verify sibling exports and type re-exports from a local props module', (t) => {
  const { create, run, target } = setup(t)
  assert.equal(create(spec).status, 0)
  assert.equal(run('component', 'SalesCard', 'metric').status, 0)
  const base = join(target, 'src/components/admin/sales-card')
  const file = base + '.tsx',
    preview = base + '.preview.tsx'
  const original = readFileSync(preview, 'utf8')
  writeFileSync(preview, "import { GhostCard } from './section-page'\nexport default GhostCard")
  assert.equal(run('sync').status, 1)
  assert(
    JSON.parse(run('doctor').stdout).findings.some(
      (x) => x.code === 'PREVIEW_EXPORT' && x.fix.includes('GhostCard'),
    ),
  )
  writeFileSync(preview, original)
  writeFileSync(base + '-types.ts', 'export interface SalesProps {title:string}')
  const source = readFileSync(file, 'utf8') + "\nimport { SalesProps } from './sales-card-types'\n"
  writeFileSync(file, source + 'export { SalesProps }')
  assert.equal(run('sync').status, 1)
  assert(JSON.parse(run('doctor').stdout).findings.some((x) => x.code === 'PREVIEW_TYPE_EXPORT'))
  writeFileSync(file, source + 'export type { SalesProps }')
  assert.equal(run('sync').status, 0)
  assert.equal(run('doctor').status, 0)
})

test('edit protects generic declarations and namespaces before dependencies are installed', (t) => {
  const { create, run, target } = setup(t)
  assert.equal(create(spec).status, 0)
  const file = join(target, 'src/components/admin/stock-card.tsx')
  const patch = join(target, 'patch.json')
  const source = [
    'export function StockCard() { return null }',
    'export const labels: Record<string, string> = {}, formatQty = (qty: number) => String(qty)',
    'export namespace Formatter { export type Quantity = number }',
  ].join('\n')
  writeFileSync(file, source)
  for (const [before, after] of [
    [', formatQty =', '\nconst formatQty ='],
    ['export namespace Formatter', 'namespace Formatter'],
  ]) {
    writeFileSync(patch, JSON.stringify({ before, after }))
    const result = run('edit', 'StockCard', patch)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /public export/)
    assert.equal(readFileSync(file, 'utf8'), source)
  }
})

test('namespace generics work and invalid previews fail before the registry is published', (t) => {
  const { create, run, target } = setup(t)
  assert.equal(create(spec).status, 0)
  assert.equal(run('component', 'StockCard', 'metric').status, 0)
  const base = join(target, 'src/components/admin/stock-card')
  const index = join(target, 'src/config/examples.ts')
  const original = readFileSync(index, 'utf8')
  writeFileSync(
    base + '.tsx',
    readFileSync(base + '.tsx', 'utf8') +
      '\nexport interface StockProps {title:string; value:number}\n',
  )
  const valid =
    "import * as Stock from './stock-card'\nconst opts: Partial<Stock.StockProps> = {}\nexport default function Preview(){return <Stock.StockCard title='Stock' value={4} {...opts}/>}"
  const external = () => node([join(pkgRoot, 'scripts/doctor.mjs'), target])
  for (const body of [
    "import type { StockCard } from './stock-card'; export default function Preview(){return <StockCard />}",
    "import type { Gone } from './stock-card'; export default function Preview(_x?:Gone){return null}",
    "import { StockCard } from './stock-card'; export default <StockCard title='Stock' value={4}/>",
    "import * as Stock from './stock-card';export default function Preview(){return <Stock.StockProps />}",
    "export default async function Preview(){const { Ghost }=await import('./stock-card');return <Ghost/>}",
    "export default async function Preview(){const { Ghost: Card }=await import('./stock-card');return <Card/>}",
    "export default async function Preview(){const cards=await import('./stock-card');return <cards.Ghost/>}",
  ]) {
    writeFileSync(base + '.preview.tsx', body)
    for (const check of [run('doctor'), external()]) {
      assert.equal(check.status, 1, body)
      assert(
        JSON.parse(check.stdout).findings.some(
          (x) => x.code.startsWith('PREVIEW_') && x.severity === 'error',
        ),
      )
    }
    assert.equal(run('sync').status, 1, body)
    assert.equal(readFileSync(index, 'utf8'), original)
  }
  for (const body of [
    valid,
    "export default async function Preview(){const { StockCard: Card }=await import('./stock-card');return <Card title='Stock' value={4}/>}",
  ]) {
    writeFileSync(base + '.preview.tsx', body)
    for (const check of [run('doctor'), external(), run('sync')])
      assert.equal(check.status, 0, check.stderr + check.stdout)
  }
})

test('both Doctors identify the exact missing stock asset and leave custom branding alone', (t) => {
  const { create, run, target } = setup(t)
  assert.equal(create(spec).status, 0)
  const icon = join(target, 'src/app/icon.svg')
  writeFileSync(icon, 'custom')
  for (const name of ['berry.ico', 'ocean.ico', 'teal.ico', 'indigo.ico', 'indigo.svg']) {
    const path = 'scripts/icons/' + name
    const original = readFileSync(join(target, path))
    rmSync(join(target, path))
    for (const result of [run('doctor'), node([join(pkgRoot, 'scripts/doctor.mjs'), target])]) {
      assert.equal(result.status, 1)
      assert(
        JSON.parse(result.stdout).findings.some(
          (x) => x.code === 'MISSING_ICON' && x.path === path,
        ),
      )
    }
    writeFileSync(join(target, path), original)
  }
  assert.equal(run('theme', 'berry').status, 0)
  assert.equal(readFileSync(icon, 'utf8'), 'custom')
  assert.equal(run('doctor').status, 0)
})
