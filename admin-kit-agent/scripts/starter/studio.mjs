import { checkEdit, renameComponent } from './rename.mjs'
import { execFileSync } from 'node:child_process'
import {
  componentExports,
  invalidTypeReexports,
  decisionKey,
  decisionValue,
  moduleReferences,
  previewIssues,
} from './syntax.mjs'
import {
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { randomUUID } from 'node:crypto'
import { join, posix } from 'node:path'

export function checkPreview(root, body, entry) {
  const issues = previewIssues(body, entry)
  // Only inspect regular TS/TSX files in the same component directory.
  function sibling(spec) {
    const match = /^(?:\.\/|@\/components\/admin\/)([a-zA-Z0-9_-]+)$/.exec(spec)
    if (!match || match[1] === entry.slug) return
    for (const ext of ['.ts', '.tsx']) {
      const path = 'src/components/admin/' + match[1] + ext
      const file = join(root, path)
      if (lstatSync(file, { throwIfNoEntry: false })?.isFile())
        return { ...componentExports(readFileSync(file, 'utf8')), path, slug: match[1] }
    }
  }
  for (const symbol of invalidTypeReexports(readFileSync(join(root, entry.path), 'utf8'), sibling))
    issues.push({
      code: 'PREVIEW_TYPE_EXPORT',
      fix: 'Use export type for ' + symbol + ' in ' + entry.path + '.',
    })

  for (const spec of moduleReferences(body, true)) {
    const other = sibling(spec)
    if (other)
      issues.push(...previewIssues(body, other).filter((x) => x.code !== 'PREVIEW_DEFAULT'))
    if (!/^(?:@|\.{1,2})\//.test(spec)) continue
    const base = spec.startsWith('@/')
      ? posix.normalize('src/' + spec.slice(2))
      : posix.join(posix.dirname(entry.path), spec)
    if (!base.startsWith('src/') || /[?#]/.test(base)) continue
    const path = base.replace(/\.[cm]?js$/, '')
    if (
      ![
        '',
        '.tsx',
        '.ts',
        '.d.ts',
        '.jsx',
        '.js',
        '.json',
        '/index.tsx',
        '/index.ts',
        '/index.js',
        '/index.jsx',
      ].some((ext) => lstatSync(join(root, path + ext), { throwIfNoEntry: false })?.isFile()) &&
      !existsSync(join(root, base))
    )
      issues.push({
        code: 'PREVIEW_MODULE',
        fix: 'Restore the local preview module ' + spec + ' or update the import.',
      })
  }
  return issues
}
function ensure(condition, message) {
  if (!condition) throw Error(message)
}
function replace(file, content) {
  const temp = file + '.' + randomUUID()
  writeFileSync(temp, content, { flag: 'wx' })
  try {
    renameSync(temp, file)
  } catch (error) {
    unlinkSync(temp)
    throw error
  }
}
function nameOf(name) {
  ensure(
    typeof name === 'string' && /^[A-Z][A-Za-z0-9]+$/.test(name),
    'Use a PascalCase component name',
  )
  return name
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
}
export function studio(root) {
  const at = (path) => join(root, path)
  const read = (file) => readFileSync(file, 'utf8')
  const custom = at('src/components/admin')
  const memory = at('admin-memory.json')
  function registry() {
    const list = []
    const fixtures = new Set(
      readdirSync(custom, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith('.preview.tsx'))
        .map((entry) => entry.name.slice(0, -12))
        .sort(),
    )
    for (const group of ['admin', 'ui', 'shell', 'widgets']) {
      const dir = 'src/components/' + group
      for (const entry of readdirSync(at(dir), { withFileTypes: true }).sort((a, b) =>
        a.name.localeCompare(b.name),
      )) {
        if (!entry.isFile() || !entry.name.endsWith('.tsx') || entry.name.endsWith('.preview.tsx'))
          continue
        const path = dir + '/' + entry.name
        const slug = entry.name.slice(0, -4)
        const exports = componentExports(read(at(path)))
        const examples =
          group === 'admin'
            ? [...fixtures].filter((key) => key === slug || key.startsWith(slug + '.'))
            : []
        for (const key of examples) fixtures.delete(key)
        list.push({
          path,
          ...exports,
          slug,
          group,
          preview: examples.length > 0,
          examples,
        })
      }
    }
    ensure(!fixtures.size, 'Unmatched component previews: ' + [...fixtures].join(', '))
    return list
  }
  const plan = at('admin-previews.json')
  function formatNew(files) {
    // Available after npm ci. Only format new files, never existing user code.
    const prettier = at('node_modules/prettier/bin/prettier.cjs')
    if (existsSync(prettier))
      execFileSync(process.execPath, [prettier, '--write', ...files], {
        cwd: root,
      })
  }
  function requirements() {
    const keys = JSON.parse(read(plan))
    ensure(
      Array.isArray(keys) &&
        keys.every(
          (k) => typeof k === 'string' && /^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)?$/.test(k),
        ),
      'Invalid admin-previews.json',
    )
    return keys
  }
  function sync(checkOnly = false, added) {
    const imports = [],
      items = []
    const owners = new Map(registry().flatMap((item) => item.examples.map((key) => [key, item])))
    const examples = [...owners.keys()]
    const required = checkOnly ? [] : requirements()
    const missing = required.filter((k) => !examples.includes(k))
    ensure(
      !missing.length,
      'Restore required previews or explicitly retire them in admin-previews.json: ' +
        missing.join(', '),
    )
    for (const slug of examples) {
      ensure(
        /^[a-z][a-z0-9-]*(?:\.[a-z][a-z0-9-]*)?$/.test(slug),
        'Use kebab-case for preview files',
      )
      if (!checkOnly) {
        const path = 'src/components/admin/' + slug + '.preview.tsx'
        const issue = checkPreview(root, read(at(path)), owners.get(slug)).find(
          (x) => x.severity !== 'warning',
        )
        if (issue) throw Error(path + ' ' + issue.code + ' ' + issue.fix)
      }
      const id = 'Example' + items.length
      imports.push('import ' + id + " from '@/components/admin/" + slug + ".preview'")
      items.push("{ slug: '" + slug + "', Example: " + id + ' }')
    }
    const file = at('src/config/examples.ts')
    const source =
      '// Generated by admin sync. Edit the adjacent *.preview.tsx files.\n' +
      (imports.length ? imports.join('\n') + '\n' : '') +
      '\n// prettier-ignore\nexport const examples: { slug: string; Example: () => React.ReactNode }[] = [' +
      items.join(', ') +
      ']\n'
    if (checkOnly) return existsSync(file) && read(file) === source
    if (!existsSync(file) || read(file) !== source) {
      ensure(
        !existsSync(file) || read(file).startsWith('// Generated by admin sync.'),
        'Refusing to overwrite custom examples',
      )
    }
    // Record only CLI-created previews. Manual helpers need no example.
    // Roll the manifest back if publishing the generated index fails.
    const previous = added && !required.includes(added) ? read(plan) : null
    if (previous !== null) {
      const keys = [...required, added].sort()
      const compact = JSON.stringify(keys).replaceAll(',', ', ')
      replace(plan, (compact.length <= 100 ? compact : JSON.stringify(keys, null, 2)) + '\n')
    }
    try {
      if (!existsSync(file) || read(file) !== source) replace(file, source)
    } catch (error) {
      if (previous !== null) replace(plan, previous)
      throw error
    }
  }
  function execute(action, arg, value) {
    if (action === 'registry') {
      console.log(JSON.stringify(registry(), null, 2))
      return
    }
    if (action === 'sync') {
      sync()
      return
    }
    if (action === 'remember' || action === 'forget') {
      ensure(
        typeof arg === 'string' && (action === 'forget' || decisionKey(arg)),
        'Use a short lowercase decision key',
      )
      const decisions = JSON.parse(read(memory))
      ensure(
        decisions && typeof decisions === 'object' && !Array.isArray(decisions),
        'Invalid admin-memory.json',
      )
      if (action === 'forget') {
        ensure(decisionKey(arg) || Object.hasOwn(decisions, arg), 'Unknown decision key')
        delete decisions[arg]
      } else {
        ensure(decisionValue(value), 'Supply a short decision')
        decisions[arg] = value
      }
      replace(memory, JSON.stringify(decisions, null, 2) + '\n')
      return
    }
    let slug = nameOf(arg)
    if (action === 'edit' || action === 'example' || action === 'rename') {
      const matches = registry().filter(
        (entry) => entry.group === 'admin' && entry.names.includes(arg),
      )
      ensure(
        matches.length === 1,
        'Expected one exact custom export: ' +
          arg +
          '. Check local declarations or export lists. Barrel re-exports are not editable.',
      )
      slug = matches[0].slug
    }
    const file = join(custom, slug + '.tsx')
    if (action === 'rename') {
      nameOf(value)
      ensure(
        process.argv.length === 5 || (process.argv.length === 6 && process.argv[5] === '--dry-run'),
        'Use rename OldName NewName [--dry-run]',
      )
      ensure(
        !registry().some((e) => e.group === 'admin' && e.names.includes(value)),
        'Component export already exists',
      )
      return renameComponent(root, file, arg, value, process.argv[5] === '--dry-run', replace)
    }
    if (action === 'example') {
      ensure(typeof value === 'string' && /^[a-z][a-z0-9-]*$/.test(value), 'Use a kebab-case state')
      const original = join(custom, slug + '.preview.tsx')
      ensure(
        lstatSync(file).isFile() && lstatSync(original).isFile(),
        'Generate a component with a default example first',
      )
      const target = join(custom, slug + '.' + value + '.preview.tsx')
      writeFileSync(target, read(original), { flag: 'wx' })
      try {
        formatNew([target])
        sync(false, slug + '.' + value)
      } catch (error) {
        unlinkSync(target)
        throw error
      }
      console.log(target)
      return
    }
    if (action === 'edit') {
      ensure(lstatSync(file).isFile(), 'Expected a regular component')
      const source = read(file)
      const { before, after } = JSON.parse(readFileSync(value === '-' ? 0 : value, 'utf8'))
      ensure(
        typeof before === 'string' &&
          before.length &&
          typeof after === 'string' &&
          source.includes(before) &&
          source.indexOf(before) === source.lastIndexOf(before),
        'Expected one exact match',
      )
      const next = source.replace(before, () => after)
      const prior = componentExports(source)
      const updated = componentExports(next)
      ensure(
        prior.runtime.every((name) => updated.runtime.includes(name)) &&
          prior.types.every((name) => updated.types.includes(name)),
        'Edit would remove a public export. Use admin rename OldName NewName instead.',
      )
      if (existsSync(at('node_modules/typescript/package.json')))
        checkEdit(root, file, source, next)
      replace(file, next)
      return
    }
    ensure(
      !['Preview', 'Button', 'ReactNode', 'Card'].includes(arg),
      'Choose a name distinct from kit primitives',
    )
    ensure(
      !registry().some((e) => e.group === 'admin' && e.names.includes(arg)),
      'Component export already exists',
    )
    const fixture = join(custom, slug + '.preview.tsx')
    ensure(!value || ['card', 'metric', 'action'].includes(value), 'Choose card, metric or action')
    const [body, props] =
      value === 'action'
        ? [
            "'use client'\n\nimport { useState } from 'react'\n\nimport { Button } from '@/components/ui/button'\n\nexport function " +
              arg +
              '({ label }: { label: string }) {\n  const [count, setCount] = useState(0)\n  return (\n    <Button onPress={() => setCount(count + 1)}>\n      {label} ({count})\n    </Button>\n  )\n}',
            'label="Add"',
          ]
        : value === 'metric'
          ? [
              "import { Card } from '@/components/ui/card'\n\nexport function " +
                arg +
                '({ title, value }: { title: string; value: number }) {\n  return (\n    <Card>\n      <h2>{title}</h2>\n      <p className="text-2xl font-semibold tabular-nums">{value}</p>\n    </Card>\n  )\n}',
              'title="Bookings" value={12}',
            ]
          : [
              "import type { ReactNode } from 'react'\n\nimport { Card } from '@/components/ui/card'\n\nexport function " +
                arg +
                '({ children }: { children: ReactNode }) {\n  return <Card>{children}</Card>\n}',
              '',
            ]
    writeFileSync(file, body + '\n', { flag: 'wx' })
    let created = false
    try {
      writeFileSync(
        fixture,
        'import { ' +
          arg +
          " } from './" +
          slug +
          "'\n\nexport default function Preview() {\n  return <" +
          arg +
          (props ? ' ' + props + ' />' : '>Example</' + arg + '>') +
          '\n}\n',
        { flag: 'wx' },
      )
      created = true
      formatNew([file, fixture])
      sync(false, slug)
    } catch (error) {
      if (created) unlinkSync(fixture)
      unlinkSync(file)
      throw error
    }
    console.log(file)
  }
  return { execute, registry, sync, requirements }
}
