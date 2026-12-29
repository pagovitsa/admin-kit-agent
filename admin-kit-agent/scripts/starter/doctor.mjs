// Project Doctor reads project files as data. It never imports code from the inspected project.
import { existsSync, readFileSync, readdirSync, lstatSync } from 'node:fs'
import { join, posix } from 'node:path'
import { validVersion } from './semver.mjs'
import { studio, checkPreview } from './studio.mjs'

import { moduleReferences, decisionKey, decisionValue, sectionCalls } from './syntax.mjs'
export const BUILD = 'doctor.7'
export const LOCK = '.admin-kit.lock'
export function capabilities(root) {
  const read = (file) =>
    existsSync(join(root, file)) ? readFileSync(join(root, file), 'utf8') : ''
  const pkg = JSON.parse(read('package.json') || '{}')
  const admin = read('scripts/admin.mjs')
  const tools = read('scripts/studio.mjs')
  const focused =
    pkg.adminKit?.mode === 'focused' ||
    Boolean(admin) ||
    existsSync(join(root, 'src/config/admin.json'))
  const preview = read('src/app/component-preview/page.tsx')
  return {
    version: pkg.adminKit?.version ?? null,
    build: pkg.adminKit?.build ?? null,
    mode: focused ? 'focused' : pkg.adminKit ? 'full' : 'unknown',
    capabilities: {
      incremental: Boolean(admin && pkg.scripts?.admin === 'node scripts/admin.mjs'),
      components: /\baction\s*===\s*(['"])edit\1/.test(tools),
      namedExamples: /\baction\s*===\s*(['"])example\1/.test(tools),
      gallery: preview.includes('KitShowcase'),
      doctor:
        pkg.scripts?.doctor === 'node scripts/admin.mjs doctor' &&
        existsSync(join(root, 'scripts/doctor.mjs')) &&
        admin.includes('runDoctor'),
      lockedWrites: admin.includes('withProjectLock'),
    },
  }
}

export function diagnose(root, validate) {
  const findings = []
  const add = (code, path, fix, severity = 'error') => findings.push({ severity, code, path, fix })
  const at = (path) => join(root, path)
  const file = (path) => lstatSync(at(path), { throwIfNoEntry: false })?.isFile()
  const read = (path) => readFileSync(at(path), 'utf8')
  const json = (path) => JSON.parse(read(path))
  const check = (path, code, fn) => {
    try {
      return fn()
    } catch (error) {
      add(
        code,
        path,
        error instanceof SyntaxError ? 'Restore valid JSON and retry.' : error.message,
      )
    }
  }
  const info = check('package.json', 'PACKAGE', () => capabilities(root))
  if (!validVersion(info?.version))
    add(
      'NOT_KIT',
      'package.json',
      'Expected a semantic version string in adminKit.version. Select a kit root or restore the original version.',
    )
  if (existsSync(at(LOCK)))
    add(
      'LOCKED',
      LOCK,
      'Wait for active writers. If interrupted, verify that the recorded PID is inactive before removing the lock.',
    )
  if (validVersion(info?.version)) {
    if (info.build !== BUILD)
      add(
        'BUILD',
        'package.json',
        'Check capabilities before using newer commands. Compare with build ' + BUILD + '.',
        'warning',
      )
    if (!file('src/app/(app)/page.tsx'))
      add('OVERVIEW', 'src/app/(app)/page.tsx', 'Restore the overview route.')
    if (!['tsx', 'jsx', 'js', 'ts'].some((ext) => file('src/app/layout.' + ext))) {
      const group = ['tsx', 'jsx', 'js', 'ts']
        .map((ext) => 'src/app/(app)/layout.' + ext)
        .find(file)
      if (!group || !read(group).includes('<html'))
        add(
          'LAYOUT',
          'src/app/layout.tsx',
          'Restore the root layout or verify the route group owns the document.',
          group ? 'warning' : 'error',
        )
    }
    if (!file('node_modules/typescript/package.json'))
      add('INSTALL', 'node_modules', 'Run npm ci before npm run check.', 'warning')
    const pkg = json('package.json')
    if (
      (info.mode === 'focused' && pkg.adminKit.mode !== 'focused') ||
      (info.mode === 'full' && pkg.adminKit.mode !== undefined && pkg.adminKit.mode !== 'full')
    )
      add(
        'MODE',
        'package.json',
        'Restore adminKit.mode to ' + info.mode + ' after checking the project layout.',
      )
    // Limit missing-module checks to kit paths with an active reference. Replacing
    // an entire feature or moving a component is valid in a customized dashboard.
    check('src', 'SOURCES', () => {
      const core = new Map([
        ['src/config/admin', 'ts'],
        ['src/config/navigation', 'ts'],
        ['src/config/messages', 'ts'],
        ['src/config/locale', 'ts'],
        ['src/app/providers', 'tsx'],
        ['src/config/examples', 'ts'],
        ['src/components/shell/app-shell', 'tsx'],
        ['src/lib/search-text', 'ts'],
        ['src/services/records', 'ts'],
        ['src/lib/record-display', 'ts'],
        ['src/components/admin/section-page', 'tsx'],
      ])
      const seen = new Set()
      const relevant = [
        'admin-memory.json',
        ...Array.from(core.keys(), (key) => posix.basename(key)),
      ]
      function walk(dir) {
        for (const entry of readdirSync(at(dir), { withFileTypes: true })) {
          const path = dir + '/' + entry.name
          if (entry.isDirectory()) {
            walk(path)
            continue
          }
          if (!entry.isFile() || !/\.[cm]?[jt]sx?$/.test(path) || path.endsWith('.d.ts')) continue
          const source = read(path)
          if (!relevant.some((name) => source.includes(name))) continue
          for (const specifier of moduleReferences(source)) {
            if (posix.basename(specifier) === 'admin-memory.json')
              add(
                'MEMORY_IMPORT',
                path,
                'Keep developer decisions out of application bundles. Copy only the chosen public label into UI configuration.',
                'warning',
              )
            const target = specifier.startsWith('@/')
              ? 'src/' + specifier.slice(2)
              : posix.join(posix.dirname(path), specifier)
            const key = target.replace(/\.[jt]sx?$/, '')
            if (!core.has(key) || seen.has(key)) continue
            seen.add(key)
            if (
              ![
                '.ts',
                '.tsx',
                '.js',
                '.jsx',
                '/index.ts',
                '/index.tsx',
                '/index.js',
                '/index.jsx',
              ].some((ext) => file(key + ext))
            )
              add(
                'MISSING_MODULE',
                key + '.' + core.get(key),
                'Restore the module imported by ' + path + ' or update the import.',
              )
          }
        }
      }
      walk('src')
    })
    if (info.mode === 'focused') {
      const hasStudio = [BUILD, 'doctor.5', 'doctor.4', 'doctor.3', 'doctor.2'].includes(info.build)
      const hasDoctor = hasStudio || info.build === 'doctor.1'
      if (hasDoctor) {
        for (const [key, script] of Object.entries({
          admin: 'node scripts/admin.mjs',
          doctor: 'node scripts/admin.mjs doctor',
        })) {
          if (pkg.scripts?.[key] !== script)
            add('SCRIPT', 'package.json', 'Restore scripts.' + key + ' to ' + script)
        }
        if (info.build === BUILD || info.build === 'doctor.5') {
          for (const asset of ['indigo.svg', 'indigo.ico', 'berry.ico', 'teal.ico', 'ocean.ico']) {
            const path = 'scripts/icons/' + asset
            if (!file(path))
              add(
                'MISSING_ICON',
                path,
                'Restore the stock theme asset from this build. Keep custom app icons.',
              )
          }
          for (const helper of ['branding', 'semver']) {
            const path = 'scripts/' + helper + '.mjs'
            if (!file(path)) add('CAPABILITY', path, 'Restore the ' + helper + ' helper.')
          }
        }
        if (!file('scripts/rename.mjs') && hasStudio)
          add('CAPABILITY', 'scripts/rename.mjs', 'Restore the rename helper.')
        if (!file('scripts/syntax.mjs') && hasStudio)
          add('CAPABILITY', 'scripts/syntax.mjs', 'Restore the syntax helper.')
      }
      if (hasStudio) {
        for (const feature of [
          'incremental',
          'components',
          'namedExamples',
          'gallery',
          'doctor',
          'lockedWrites',
        ]) {
          if (!info.capabilities[feature])
            add(
              'CAPABILITY',
              'scripts',
              'Missing ' + feature + '. Compare local files with the original project snapshot.',
            )
        }
      }
      if (!info.capabilities.doctor && !hasDoctor)
        add(
          'LEGACY',
          'scripts/admin.mjs',
          'Use external diagnostics and compare features before editing this older app.',
          'warning',
        )
      const config = 'src/config/admin.json'
      const data = check(config, 'CONFIG', () => validate(json(config)))
      if (data?.backend === 'supabase-prisma') {
        for (const file of ['prisma/schema.prisma', 'prisma.config.ts',
          'src/app/api/admin/[[...resource]]/route.ts', 'src/lib/admin-db.ts', 'src/lib/admin-policy.ts',
          'src/components/admin/crud-page.tsx', 'src/components/admin/admin-session.tsx']) {
          if (!existsSync(join(root,file))) add('BACKEND', file, 'Restore the generated backend file.')
        }
      }
      const pages = 'src/app/(app)'
      if (data)
        check(pages, 'ROUTES', () => {
          const configured = new Set(data.sections.map((s) => s.slug))
          for (const slug of configured) {
            const path = pages + '/' + slug + '/page.tsx'
            if (!file(path))
              add(
                'MISSING_PAGE',
                path,
                'Restore this configured page or remove its section intentionally.',
              )
          }
          for (const dir of readdirSync(at(pages), { withFileTypes: true })) {
            if (!dir.isDirectory()) continue
            const path = pages + '/' + dir.name + '/page.tsx'
            if (!file(path)) continue
            const calls = sectionCalls(read(path))
            if (configured.has(dir.name) && (calls.length !== 1 || calls[0] === null))
              add(
                'ROUTE_UNVERIFIED',
                path,
                'Use one static sectionBySlug call for this configured section. Register independent custom pages through navigation.ts.',
              )
            // Reports can read several sections. Generated table routes own one slug.
            if (
              calls.some(
                (slug) =>
                  slug !== null &&
                  (!configured.has(slug) || (configured.has(dir.name) && slug !== dir.name)),
              )
            )
              add(
                'ORPHAN_PAGE',
                path,
                'Use registered data sources. On a configured table page match the section to its route folder.',
              )
          }
        })
      if (info.capabilities.components) {
        check('admin-memory.json', 'MEMORY', () => {
          const memory = json('admin-memory.json')
          if (!memory || typeof memory !== 'object' || Array.isArray(memory))
            add('MEMORY', 'admin-memory.json', 'Restore a JSON object of text decisions.')
          else
            for (const [key, value] of Object.entries(memory))
              if (!decisionKey(key) || !decisionValue(value))
                add(
                  'MEMORY',
                  'admin-memory.json',
                  'Repair or forget key ' +
                    JSON.stringify(key) +
                    '. Use 1–64 lowercase letters, digits or hyphens starting with a letter, and 1–500 nonblank text characters.',
                )
        })
        if (hasStudio || file('admin-previews.json'))
          check('admin-previews.json', 'PREVIEW_PLAN', () => {
            for (const key of studio(root).requirements()) {
              const path = 'src/components/admin/' + key + '.preview.tsx'
              if (!file(path))
                add(
                  'MISSING_PREVIEW',
                  path,
                  'Restore this example or explicitly retire its key in admin-previews.json.',
                )
            }
          })
        check('src/components/admin', 'REGISTRY', () => {
          const registry = studio(root).registry()
          const seen = new Set()
          for (const entry of registry.filter((e) => e.group === 'admin')) {
            for (const name of entry.names) {
              if (seen.has(name))
                add('DUPLICATE_EXPORT', entry.path, 'Use a unique custom component export: ' + name)
              seen.add(name)
            }
            const bodies = new Set()
            for (const key of entry.examples) {
              const path = 'src/components/admin/' + key + '.preview.tsx'
              const body = read(path).trim()
              for (const issue of checkPreview(root, body, entry))
                add(issue.code, path, issue.fix, issue.severity)
              if (bodies.has(body))
                add(
                  'IDENTICAL_EXAMPLE',
                  path,
                  'Customize the example props to exercise another state.',
                  'warning',
                )
              if (
                key === 'library.showcase' &&
                read('src/app/component-preview/page.tsx').includes(
                  'data-preview="library.showcase"',
                )
              )
                add('PREVIEW_COLLISION', path, 'Rename the example state or upgrade the gallery.')
              bodies.add(body)
            }
          }
          if (!studio(root).sync(true))
            add(
              'INDEX',
              'src/config/examples.ts',
              'Review the generated header, then run npm run admin -- sync.',
            )
        })
      }
    }
  }
  return {
    ...info,
    doctorBuild: BUILD,
    ok: !findings.some((x) => x.severity === 'error'),
    findings,
  }
}

export function runDoctor(root, validate) {
  const report = diagnose(root, validate)
  console.log(JSON.stringify(report, null, 2))
  if (!report.ok) process.exitCode = 1
}
