// Shared by the initial generator and the project's incremental commands.
import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  lstatSync,
  renameSync,
  unlinkSync,
  rmdirSync,
} from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { capabilities, diagnose, runDoctor, LOCK } from './doctor.mjs'
import { setTimeout as delay } from 'node:timers/promises'
import { updateIcons } from './branding.mjs'
import { studio } from './studio.mjs'
import { sectionCalls } from './syntax.mjs'
import { randomUUID } from 'node:crypto'

function requireValue(ok, message) {
  if (!ok) throw Error(message)
}
const text = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 100
const keys = (v, allowed) =>
  requireValue(
    v &&
      typeof v === 'object' &&
      !Array.isArray(v) &&
      Object.keys(v).every((k) => allowed.includes(k)),
    'Expected only: ' + allowed.join(', '),
  )
export function validate(data) {
  keys(data, ['name', 'theme', 'home', 'sections', 'design', 'locale', 'backend'])
  requireValue(data.backend === undefined || data.backend === 'supabase-prisma', 'Unknown backend')
  requireValue(text(data.name) && text(data.home), 'Supply name and home labels')
  requireValue(
    ['indigo', 'teal', 'berry', 'ocean'].includes(data.theme),
    'Theme must be indigo, teal, berry or ocean',
  )
  requireValue(
    Array.isArray(data.sections) && data.sections.length > 0,
    'At least one section is required',
  )
  if (data.design !== undefined) {
    keys(data.design, ['radius', 'density', 'font'])
    requireValue(
      ['square', 'soft', 'round'].includes(data.design.radius) &&
        ['compact', 'regular', 'roomy'].includes(data.design.density) &&
        ['sans', 'serif', 'mono'].includes(data.design.font),
      'Use square|soft|round, compact|regular|roomy, sans|serif|mono',
    )
  }
  if (data.locale !== undefined)
    requireValue(['en', 'el'].includes(data.locale), 'Locale must be en or el')
  const seen = new Set([
    'component-preview',
    'api',
    'favicon',
    'icon',
    'layout',
    'page',
    'not-found',
  ])
  for (const section of data.sections) {
    keys(section, ['slug', 'label', 'fields', 'rows', 'endpoint', 'crud'])
    if (section.crud !== undefined) {
      requireValue(section.crud === true && data.backend === 'supabase-prisma' &&
        Array.isArray(section.rows) && !section.rows.length && section.endpoint === undefined &&
        Array.isArray(section.fields) && section.fields.length <= 64 &&
        section.fields.every(f => f?.type === 'text' || f?.type === 'number'),
        'CRUD needs supabase-prisma, typed fields (up to 64), empty rows and no endpoint')
    }
    const { slug, label, fields, rows, endpoint } = section
    requireValue(
      text(slug) && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(slug) && !seen.has(slug),
      'Invalid, reserved or duplicate slug: ' + slug,
    )
    seen.add(slug)
    requireValue(text(label) && Array.isArray(fields) && fields.length, 'Supply a label and fields')
    const names = new Set()
    for (const f of fields) {
      keys(f, ['key', 'label', 'type'])
      requireValue(
        f.type === undefined || f.type === 'text' || f.type === 'number',
        'Field type must be text or number',
      )
      requireValue(
        text(f.key) &&
          /^[a-z][a-zA-Z0-9_]*$/.test(f.key) &&
          !(f.key in Object.prototype) &&
          !names.has(f.key) &&
          text(f.label),
        'Invalid or duplicate field',
      )
      names.add(f.key)
    }
    requireValue(Array.isArray(rows), 'Supply rows, or [] for an empty table')
    for (const row of rows) {
      keys(row, [...names])
      requireValue(
        fields.every(
          (f) =>
            Object.hasOwn(row, f.key) &&
            ((f.type !== 'number' && typeof row[f.key] === 'string') ||
              (f.type !== 'text' && Number.isFinite(row[f.key]))),
        ),
        'Each row must match the fields',
      )
    }
    if (endpoint !== undefined)
      requireValue(
        typeof endpoint === 'string' &&
          /^\/api\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(endpoint) &&
          rows.length === 0,
        'Use a same-origin /api/path and empty rows for live data',
      )
  }
  return data
}

export function pageSource(slug) {
  return `import { SectionPage } from '@/components/admin/section-page'
import { sectionBySlug } from '@/config/admin'

const section = sectionBySlug('${slug}')
export const metadata = { title: section.label }

export default function Page() {
  return <SectionPage section={section} />
}
`
}

async function withProjectLock(root, fn) {
  const path = join(root, LOCK)
  const until = Date.now() + 15000
  for (;;) {
    try {
      writeFileSync(path, String(process.pid), { flag: 'wx' })
      break
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
      if (Date.now() >= until) throw Error('Project busy. Run npm run doctor to inspect ' + LOCK)
      await delay(25)
    }
  }
  try {
    return fn(root)
  } finally {
    unlinkSync(path)
  }
}

function run(root) {
  const at = (path) => join(root, path)
  const [action = 'inspect', arg, value] = process.argv.slice(2)
  if (action === 'doctor') return runDoctor(root, validate)
  if (action === 'validate') {
    const report = diagnose(root, validate)
    requireValue(report.ok, JSON.stringify(report.findings))
    return
  }
  const file = at('src/config/admin.json')
  const data = JSON.parse(readFileSync(file, 'utf8'))
  if (action === 'inspect') {
    console.log(
      JSON.stringify(
        {
          ...capabilities(root),
          backend: data.backend,
          name: data.name,
          theme: data.theme,
          locale: data.locale ?? 'en',
          sections: data.sections.map(({ slug, label, fields, endpoint, rows, crud }) => ({
            slug,
            label,
            fields,
            endpoint,
            crud,
            count: rows.length,
          })),
          design: data.design,
          decisions: JSON.parse(readFileSync(at('admin-memory.json'), 'utf8')),
          components: studio(root)
            .registry()
            .filter((item) => item.group === 'admin'),
        },
        null,
        2,
      ),
    )
    return
  }

  if (action === 'built') {
    const routes = Object.values(
      JSON.parse(readFileSync(at('.next/app-path-routes-manifest.json'), 'utf8')),
    )
    for (const url of ['/', ...data.sections.map((s) => '/' + s.slug)])
      requireValue(routes.includes(url), 'Missing production route ' + url)
    for (const { slug } of data.sections) {
      // Next reserves index.html for / and emits /index under index/index.html.
      const html = at('.next/server/app/' + (slug === 'index' ? 'index/index' : slug) + '.html')
      if (!existsSync(html)) continue // Dynamic routes have no static HTML.
      const source = readFileSync(html, 'utf8')
      const markers = [...source.matchAll(/data-admin-section="([^"]*)"/g)]
      if (data.backend === 'supabase-prisma') {
        // A signed-out build renders only the login gate. Validate the route separately.
        const calls = sectionCalls(readFileSync(at('src/app/(app)/' + slug + '/page.tsx'), 'utf8'))
        requireValue(source.includes('data-admin-login="true"') && !markers.length &&
          calls.length === 1 && calls[0] === slug, 'Wrong gated section on /' + slug)
        continue
      }
      if (
        markers.length ||
        readFileSync(at('src/app/(app)/' + slug + '/page.tsx'), 'utf8').includes('<SectionPage')
      )
        requireValue(
          markers.length === 1 && markers[0][1] === slug,
          'Wrong rendered section on /' + slug,
        )
    }
    console.log('Verified overview and ' + data.sections.length + ' configured production routes')
    return
  }
  for (const dir of [
    'src',
    'src/app',
    'src/app/(app)',
    'src/components',
    'src/components/admin',
    'src/config',
  ])
    requireValue(lstatSync(at(dir)).isDirectory(), 'Expected a real directory: ' + dir)
  requireValue(lstatSync(file).isFile(), 'Expected a regular config file')
  if (
    ['component', 'example', 'registry', 'edit', 'rename', 'sync', 'remember', 'forget'].includes(
      action,
    )
  )
    return studio(root).execute(action, arg, value)
  if (action === 'design') data.design = { radius: arg, density: value, font: process.argv[5] }
  else if (action === 'page')
    data.sections.push(JSON.parse(readFileSync(arg === '-' ? 0 : arg, 'utf8')))
  else if (action === 'theme') {
    data.theme = arg
    if (value) data.name = value
  } else if (action === 'api') {
    const section = data.sections.find((s) => s.slug === arg)
    requireValue(section && value, 'Supply an existing section and endpoint')
    if (value === 'off') delete section.endpoint
    else section.endpoint = value
  } else
    throw Error(
      'Use registry, example Name state, sync, edit Name patch.json, rename Old New [--dry-run], remember key text, forget key, design radius density font, inspect, validate, page <file|->, component <Name>, theme <palette> [name] or api <slug> </api/path|off>',
    )
  validate(data)
  const temp = file + '.' + randomUUID() + '.tmp'
  writeFileSync(temp, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' })
  let undoIcons
  let dir,
    created = false,
    written = false
  try {
    if (action === 'page') {
      const { slug } = data.sections.at(-1)
      dir = at('src/app/(app)/' + slug)
      mkdirSync(dir)
      created = true
      writeFileSync(join(dir, 'page.tsx'), pageSource(slug), { flag: 'wx' })
      written = true
    }
    if (action === 'theme') undoIcons = updateIcons(root, data.theme)
    renameSync(temp, file)
  } catch (e) {
    undoIcons?.()
    unlinkSync(temp)
    if (written) unlinkSync(join(dir, 'page.tsx'))
    if (created) rmdirSync(dir)
    throw e
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const root = dirname(dirname(fileURLToPath(import.meta.url)))
    const action = process.argv[2] ?? 'inspect'
    if (['inspect', 'registry', 'doctor', 'validate', 'built'].includes(action)) run(root)
    else await withProjectLock(root, run)
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
}
