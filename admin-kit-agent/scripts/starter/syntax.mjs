// Standalone diagnostics must work before npm ci, without loading the target's dependencies.
// Recognize static forms only. Keep quoted tokens intact so comments and strings can't
// supply a spurious export or a matching section call.
const lexical =
  /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`|[\w$]+|[^\s]/g
function tokens(source) {
  return (source.match(lexical) ?? []).filter((t) => !t.startsWith('//') && !t.startsWith('/*'))
}
export function sectionCalls(source) {
  const t = tokens(source)
  const calls = []
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== 'sectionBySlug' || t[i + 1] !== '(') continue
    const arg = t[i + 2] ?? ''
    const end = t[i + 3] === ',' ? i + 4 : i + 3
    calls.push(/^(['"`])[a-z][a-z0-9-]*\1$/.test(arg) && t[end] === ')' ? arg.slice(1, -1) : null)
  }
  return calls
}
// Keep the pre-install Doctor independent of the project's module loader.
// Each binding records both the source name and the local/exported alias.
function* declarations(t) {
  for (let i = 0; i < t.length; i++) {
    const kind = t[i]
    if (kind !== 'import' && kind !== 'export') continue
    let j = i + 1
    const typeOnly = t[j] === 'type'
    if (typeOnly) j++
    const bindings = []
    if (kind === 'import' && /^[a-zA-Z_$]/.test(t[j] ?? '')) {
      bindings.push({ name: 'default', local: t[j++], typeOnly })
      if (t[j] === ',') j++
    }
    if (t[j] === '*') {
      j++
      const local = t[j] === 'as' ? t[j + 1] : '*'
      if (local !== '*') j += 2
      bindings.push({ name: '*', local, typeOnly })
    } else if (t[j] === '{') {
      const end = t.indexOf('}', j + 1)
      if (end === -1) continue
      for (j++; j < end; j++) {
        if (t[j] === ',') continue
        const explicit = t[j] === 'type' && ![',', 'as', '}'].includes(t[j + 1])
        if (explicit) j++
        const name = t[j]
        if (t[j + 1] === 'as') j += 2
        bindings.push({ name, local: t[j], typeOnly: typeOnly || explicit })
      }
      j = end + 1
    }
    if (t[j] === 'from') j++
    else if (kind === 'export' || bindings.length) {
      if (kind === 'export' && bindings.length) yield { kind, path: null, bindings, typeOnly }
      continue
    }
    const path = t[j]
    if (/^['"]/.test(path ?? '')) yield { kind, path: path.slice(1, -1), bindings, typeOnly }
  }
}

export function moduleReferences(source, includeTypes = false) {
  const t = tokens(source)
  const paths = new Set()
  for (const { path, typeOnly, bindings } of declarations(t))
    if (
      path &&
      (includeTypes || (!typeOnly && (!bindings.length || bindings.some((b) => !b.typeOnly))))
    )
      paths.add(path)
  for (let i = 0; i < t.length; i++) {
    if (!['import', 'require'].includes(t[i]) || t[i + 1] !== '(') continue
    const path = t[i + 2] ?? ''
    if (/^['"`]/.test(path) && !path.includes('${')) paths.add(path.slice(1, -1))
  }
  return paths
}

// In an isolated module a type imported from a sibling must be re-exported
// with 'export type'. Merely importing it as a props annotation is valid.
export function invalidTypeReexports(source, lookup) {
  const links = [...declarations(tokens(source))]
  const imports = new Map()
  for (const { kind, path, bindings } of links) {
    if (kind === 'import')
      for (const { name, local } of bindings) imports.set(local, { name, path })
  }
  const invalid = []
  for (const { kind, path, bindings } of links) {
    if (kind !== 'export') continue
    for (const { name, typeOnly } of bindings) {
      if (typeOnly) continue
      const origin = path ? { path, name } : imports.get(name)
      if (!origin) continue
      const sibling = lookup(origin.path)
      if (sibling?.types.includes(origin.name) && !sibling.runtime.includes(origin.name))
        invalid.push(name)
    }
  }
  return invalid
}

// Capture comma-separated declarations and destructured public bindings.
// A comma inside an initializer or a nested pattern does not start a declaration.
function variableNames(t, start) {
  const names = []
  function binding(i) {
    if (!['{', '['].includes(t[i])) {
      if (/^[A-Za-z_$]/.test(t[i] ?? '')) names.push(t[i])
      return i + 1
    }
    const object = t[i] === '{'
    const close = object ? '}' : ']'
    for (i++; i < t.length && t[i] !== close;) {
      if (t[i] === ',') {
        i++
        continue
      }
      if (t[i] === '.') i += 3
      if (object && t[i + 1] === ':') i += 2
      i = binding(i)
      i = skip(i, close)
    }
    return i + 1
  }
  function skip(i, close) {
    let depth = 0,
      angles = 0
    const annotation = t[i] === ':'
    for (; i < t.length; i++) {
      if (annotation && !depth && t[i] === '<') angles++
      if (angles) {
        if (t[i] === '>') angles--
        continue
      }
      if (
        !depth &&
        [close, ',', ';', 'export', 'import', 'const', 'let', 'var', 'function'].includes(t[i])
      )
        break
      if (['(', '{', '['].includes(t[i])) depth++
      if ([')', '}', ']'].includes(t[i])) depth--
      if (depth < 0) break
    }
    return i
  }
  let i = start
  while (i < t.length) {
    i = skip(binding(i))
    if (t[i] !== ',' || (!['{', '['].includes(t[i + 1]) && !['=', ':'].includes(t[i + 2]))) break
    i++
  }
  return names
}

export function componentExports(source) {
  const t = tokens(source)
  const names = new Set(),
    types = new Set()
  const localTypes = new Set(),
    values = new Set(),
    runtime = new Set()
  for (const { kind, bindings } of declarations(t)) {
    if (kind === 'import') for (const b of bindings) if (b.typeOnly) localTypes.add(b.local)
  }
  for (let i = 0; i < t.length; i++) {
    if (t[i] === 'interface' || (t[i] === 'type' && ['=', '<'].includes(t[i + 2])))
      localTypes.add(t[i + 1])
    if (['function', 'class', 'const', 'let', 'var', 'enum'].includes(t[i])) values.add(t[i + 1])
  }
  const onlyType = (name) => localTypes.has(name) && !values.has(name)
  let hasDefault = false
  function add(name, typeOnly = false, editable = true) {
    if (!name) return
    if (typeOnly) {
      if (name) types.add(name)
    } else {
      runtime.add(name)
      if (name === 'default') hasDefault = true
      else if (editable && /^[A-Z]\w*$/.test(name)) names.add(name)
    }
  }
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== 'export') continue
    let j = i + 1
    if (t[j] === 'default') {
      add('default', t[j + 1] === 'interface' || onlyType(t[j + 1]))
      continue
    }
    const typeList = t[j] === 'type' && t[j + 1] === '{'
    if (typeList) j++
    else if (t[j] === 'type' || t[j] === 'interface') {
      add(t[j + 1], true)
      continue
    }
    if (t[j] === 'declare') j++
    if (['abstract', 'async'].includes(t[j]) || (t[j] === 'const' && t[j + 1] === 'enum')) j++
    if (['enum', 'namespace', 'module'].includes(t[j])) add(t[j + 1], false, false)
    if (t[j] === '*') add(t[j + 1] === 'as' ? t[j + 2] : '*' + t[j + 2], false, false)
    if (['function', 'class'].includes(t[j])) add(t[t[j + 1] === '*' ? j + 2 : j + 1])
    if (['const', 'let', 'var'].includes(t[j]))
      for (const name of variableNames(t, j + 1)) add(name)
    if (t[j] !== '{') continue
    const end = t.indexOf('}', j + 1)
    if (end === -1) continue
    const reexport = t[end + 1] === 'from'
    for (j++; j < end; j++) {
      if (t[j] === ',') continue
      const explicitType = t[j] === 'type'
      if (explicitType) j++
      const local = t[j]
      if (t[j + 1] === 'as') j += 2
      // Only local named values are supported by the editing commands.
      add(t[j], typeList || explicitType || (!reexport && onlyType(local)), !reexport)
    }
    i = end
  }
  return {
    names: [...names],
    hasDefault,
    types: [...types],
    runtime: [...runtime],
  }
}
export function componentNames(source) {
  return componentExports(source).names
}
export const decisionKey = (key) => typeof key === 'string' && /^[a-z][a-z0-9-]{0,63}$/.test(key)
export const decisionValue = (value) =>
  typeof value === 'string' && !!value.trim() && value.length <= 500

// Generic arguments such as Partial<Props> do not require a runtime value.
function isJsxTag(t, local) {
  return t.some((token, k) => {
    if (token !== '<') return false
    if (t[k + 1] === '/' && t[k + 2] === local) return true
    if (t[k + 1] !== local) return false
    const next = t[k + 2]
    return next === '/' || next === '{' || /^[a-zA-Z_$]/.test(next ?? '')
  })
}

function usedAsValue(t, local) {
  return (
    isJsxTag(t, local) ||
    t.some(
      (token, i) =>
        token === local &&
        ((t[i - 1] === 'default' && t[i - 2] === 'export') ||
          (t[i - 1] === '(' && t[i - 2] === 'createElement') ||
          (t[i + 1] === 'as' && t[i + 2] === 'default')),
    )
  )
}

// A type argument such as Partial<Stock.Props> has no JSX attributes or closing tag.
function namespaceValue(t, i) {
  if (t[i - 1] === '<') {
    const next = t[i + 3]
    return next === '/' || next === '{' || /^[a-zA-Z_$]/.test(next ?? '')
  }
  return (
    (t[i - 1] === '/' && t[i - 2] === '<') || t[i - 1] === 'default' || t[i - 2] === 'createElement'
  )
}

function defaultElement(t) {
  return t.some((token, i) => {
    if (token !== 'export' || t[i + 1] !== 'default') return false
    let j = i + 2
    while (t[j] === '(') j++
    if (t[j] !== '<') return false
    if (t[j + 1] === '>') return true
    if (!/^[a-zA-Z_$]/.test(t[j + 1] ?? '')) return false
    // Do not mistake a generic arrow function for a JSX element.
    return ![',', 'extends', '='].includes(t[j + 2]) && (t[j + 2] !== '>' || t[j + 3] !== '(')
  })
}

// Check the same adjacent-module contract for sync and read-only diagnosis.
export function previewIssues(source, entry) {
  const t = tokens(source)
  const issues = []
  const hasDefault = componentExports(source).hasDefault
  if (!hasDefault || defaultElement(t))
    issues.push({
      code: 'PREVIEW_DEFAULT',
      fix: 'Export a default preview component, for example export default function Preview().',
    })
  const required = new Set()
  const adjacent = (path) =>
    path === './' + entry.slug || path === '@/components/admin/' + entry.slug
  const namespaces = new Map()
  function typeProblem(name, reason) {
    issues.push({
      code: 'PREVIEW_TYPE_IMPORT',
      fix: name + ' ' + reason + '. Import it as a value in this preview or use it only as a type.',
    })
  }
  for (const { kind, path, bindings } of declarations(t)) {
    if (!adjacent(path)) continue
    for (const { name, local, typeOnly } of bindings) {
      if (name === '*') {
        if (kind === 'import') namespaces.set(local, typeOnly)
      } else if (typeOnly) {
        if (!hasDefault) continue
        if (usedAsValue(t, local)) typeProblem(local, 'is imported as a type but used as a value')
        else if (!entry.types.includes(name) && !entry.runtime.includes(name)) required.add(name)
      } else if (kind === 'export' || !entry.types.includes(name) || usedAsValue(t, local))
        required.add(name)
    }
  }
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== 'import' || t[i + 1] !== '(' || !adjacent(t[i + 2]?.slice(1, -1))) continue
    let j = i - 1
    if (t[j] === 'await') j--
    if (t[j] === '=' && t[j - 1] === '}') {
      // const { Card: Widget } = await import('./card')
      const start = t.lastIndexOf('{', j - 1)
      if (start >= 0) {
        for (const name of variableNames(t.slice(start, j), 0)) {
          // A destructured alias names the export on the left of the colon.
          const k = t.indexOf(name, start + 1)
          required.add(t[k - 1] === ':' ? t[k - 2] : name)
        }
      }
    } else if (t[j] === '=' && t[i - 1] === 'await' && /^[a-zA-Z_$]/.test(t[j - 1] ?? '')) {
      namespaces.set(t[j - 1], false)
    } else {
      issues.push({
        code: 'PREVIEW_UNVERIFIED',
        severity: 'warning',
        fix: 'Check the dynamic preview import from ' + entry.path + ' with TypeScript.',
      })
    }
  }
  for (const [local, typeOnly] of namespaces) {
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== local) continue
      if (t[i + 1] === '.') {
        const name = t[i + 2]
        const value = namespaceValue(t, i)
        if (value && typeOnly) typeProblem(local, 'is a type-only namespace used as a value')
        else if (!entry.types.includes(name) || value) required.add(name)
      }
      if (t[i + 1] === '[' && /^['"]/.test(t[i + 2] ?? '')) required.add(t[i + 2].slice(1, -1))
    }
  }
  for (const name of required) {
    if (entry.runtime.includes(name)) continue
    if (name !== 'default' && entry.runtime.some((x) => x.startsWith('*'))) {
      issues.push({
        code: 'PREVIEW_UNVERIFIED',
        severity: 'warning',
        fix:
          'Verify ' +
          name +
          ' through the wildcard re-export in ' +
          entry.path +
          ' with TypeScript.',
      })
    } else
      issues.push({
        code: 'PREVIEW_EXPORT',
        fix:
          'Check the adjacent component export ' +
          name +
          ' in ' +
          entry.path +
          ' and update imports or use admin rename.',
      })
  }
  return issues
}
