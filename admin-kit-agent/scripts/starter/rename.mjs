// Explicit local command only. External Doctor never invokes the project's compiler.
import { createRequire } from 'node:module'
import { readFileSync, realpathSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { componentNames } from './syntax.mjs'

// A namespace used as a value can escape to a string-keyed registry. TypeScript
// can rename a static property, but cannot update keys saved by an application.
function namespaceRisks(ts, program, checker, symbol, root, from) {
  const risks = []
  const target = (s) => s && (s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s)
  function exportsTarget(specifier) {
    if (!specifier) return false
    // Type assertions and parentheses do not change the path seen by the bundler.
    const literal = ts.skipOuterExpressions(specifier)
    if (!ts.isStringLiteralLike(literal)) return false
    let mod = checker.getSymbolAtLocation(literal)
    if (!mod && literal !== specifier) {
      // Wrapped literals need not have a bound module symbol. Resolve them with
      // the same path aliases and module resolution settings as the program.
      const resolved = ts.resolveModuleName(
        literal.text,
        literal.getSourceFile().fileName,
        program.getCompilerOptions(),
        ts.sys,
      ).resolvedModule
      const source = resolved && program.getSourceFile(resolved.resolvedFileName)
      if (source) mod = checker.getSymbolAtLocation(source)
      if (!mod) return true
    }
    const member = mod && checker.getExportsOfModule(mod).find((s) => s.name === from)
    return Boolean(member && target(member) === target(symbol))
  }
  for (const source of program.getSourceFiles()) {
    if (source.isDeclarationFile || program.isSourceFileFromExternalLibrary(source)) continue
    function report(node, namespace) {
      const pos = source.getLineAndCharacterOfPosition(node.getStart(source))
      risks.push({
        file: relative(root, source.fileName),
        line: pos.line + 1,
        namespace,
        key: from,
      })
    }
    // A module loaded as a value can escape via a promise or a later assignment.
    // The string literal resolves through the project's own TypeScript module graph.
    function dynamic(node) {
      if (
        ts.isCallExpression(node) &&
        node.expression.kind === ts.SyntaxKind.ImportKeyword &&
        exportsTarget(node.arguments[0])
      ) {
        const parent = ts.isAwaitExpression(node.parent) ? node.parent : node
        const binding = parent.parent
        report(
          node,
          ts.isVariableDeclaration(binding) && ts.isIdentifier(binding.name)
            ? binding.name.text
            : 'import()',
        )
      }
      ts.forEachChild(node, dynamic)
    }
    if (source.text.includes('import')) dynamic(source)
    for (const stmt of source.statements) {
      if (
        ts.isExportDeclaration(stmt) &&
        !stmt.isTypeOnly &&
        stmt.exportClause &&
        ts.isNamespaceExport(stmt.exportClause) &&
        exportsTarget(stmt.moduleSpecifier)
      )
        report(stmt, stmt.exportClause.name.text)
      if (!ts.isImportDeclaration(stmt) || stmt.importClause?.isTypeOnly) continue
      const binding = stmt.importClause?.namedBindings
      if (!binding || !ts.isNamespaceImport(binding)) continue
      if (!exportsTarget(stmt.moduleSpecifier)) continue
      const ns = checker.getSymbolAtLocation(binding.name)
      function visit(node) {
        if (ts.isIdentifier(node) && node !== binding.name && node.text === binding.name.text) {
          const parent = node.parent
          if (
            (ts.isPropertyAccessExpression(parent) && parent.expression === node) ||
            (ts.isQualifiedName(parent) && parent.left === node)
          )
            return
          const ref = ts.isExportSpecifier(parent)
            ? checker.getExportSpecifierLocalTargetSymbol(parent)
            : ts.isShorthandPropertyAssignment(parent)
              ? checker.getShorthandAssignmentValueSymbol(parent)
              : checker.getSymbolAtLocation(node)
          if (ns && ref === ns) report(node, node.text)
        }
        ts.forEachChild(node, visit)
      }
      visit(source)
    }
  }
  return risks
}

// Only explicit local edit and rename commands load the installed compiler.
// The external Doctor never imports a module from the project it inspects.
function projectService(root) {
  const ts = createRequire(import.meta.url)('typescript')
  const config = ts.readConfigFile(join(root, 'tsconfig.json'), ts.sys.readFile)
  if (config.error) throw Error('Cannot read tsconfig.json')
  const parsed = ts.parseJsonConfigFileContent(
    config.config,
    ts.sys,
    root,
    { incremental: false },
    join(root, 'tsconfig.json'),
  )
  if (parsed.errors.length) throw Error('Fix tsconfig.json first')
  const staged = new Map()
  const snapshots = new Map()
  const host = {
    ...ts.sys,
    // System stores a boolean. LanguageServiceHost expects a callback on all platforms.
    useCaseSensitiveFileNames: () => ts.sys.useCaseSensitiveFileNames,
    getCompilationSettings: () => parsed.options,
    getScriptFileNames: () => parsed.fileNames,
    getScriptVersion: (path) => (staged.has(resolve(path)) ? '1' : '0'),
    getCurrentDirectory: () => root,
    getDefaultLibFileName: ts.getDefaultLibFilePath,
    getScriptSnapshot(fileName) {
      // TypeScript uses forward slashes even when Node resolves Windows paths with backslashes.
      const path = resolve(fileName)
      if (staged.has(path)) return ts.ScriptSnapshot.fromString(staged.get(path))
      if (!snapshots.has(path)) {
        const text = ts.sys.readFile(path)
        if (text === undefined) return
        snapshots.set(path, ts.ScriptSnapshot.fromString(text))
      }
      return snapshots.get(path)
    },
  }
  return { ts, service: ts.createLanguageService(host), staged, snapshots }
}

export function checkEdit(root, file, source, next) {
  const { ts, service, staged } = projectService(root)
  function publicNames() {
    const program = service.getProgram()
    const unit = program.getSourceFile(file)
    const checker = program.getTypeChecker()
    const symbol = unit && checker.getSymbolAtLocation(unit)
    const names = new Map()
    if (!symbol) return names
    for (const entry of checker.getExportsOfModule(symbol)) {
      const target = entry.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(entry) : entry
      let flags = 0
      if (target.flags & ts.SymbolFlags.Value) flags |= 1
      if (target.flags & ts.SymbolFlags.Type) flags |= 2
      if (target.flags & ts.SymbolFlags.Namespace) flags |= 4
      if (checker.getTypeOnlyAliasDeclaration(entry)) flags &= ~1
      names.set(entry.name, flags)
    }
    return names
  }
  try {
    const prior = publicNames()
    staged.set(resolve(file), next)
    const error = service.getSyntacticDiagnostics(file)[0]
    if (error)
      throw Error(
        'No changes written. TS' +
          error.code +
          ' ' +
          ts.flattenDiagnosticMessageText(error.messageText, ' '),
      )
    const updated = publicNames()
    for (const [name, flags] of prior) {
      if (!updated.has(name) || (updated.get(name) & flags) !== flags)
        throw Error('Edit would remove a public export: ' + name)
    }
    if (readFileSync(file, 'utf8') !== source) throw Error('File changed during edit: ' + file)
  } finally {
    service.dispose()
  }
}

export function renameComponent(root, file, from, to, dryRun, replace) {
  const { ts, service, staged, snapshots } = projectService(root)
  try {
    const program = service.getProgram()
    const source = program.getSourceFile(file)
    const checker = program.getTypeChecker()
    const sourceModule = source && checker.getSymbolAtLocation(source)
    const symbol =
      sourceModule && checker.getExportsOfModule(sourceModule).find((s) => s.name === from)
    const name = symbol?.declarations?.[0]?.name
    if (!name || name.getSourceFile() !== source)
      throw Error('Expected a local named export. Check the registry.')
    const locations = service.findRenameLocations(file, name.getStart(source), false, false, true)
    if (!locations?.length) throw Error('No rename locations found.')
    const groups = new Map()
    // TypeScript preserves public keys and aliases via prefix/suffix edits.
    const preservedBindings = []
    for (const { fileName, textSpan, prefixText = '', suffixText = '' } of locations) {
      const path = resolve(fileName)
      const rel = relative(root, path)
      if (
        !['src', 'tests'].includes(rel.split(sep)[0]) ||
        realpathSync(path) !== resolve(path) ||
        !/\.tsx?$/.test(path)
      )
        throw Error('Rename requires manual review outside regular src/ or tests/ files: ' + rel)
      if (!groups.has(path)) groups.set(path, [])
      const replacement = prefixText + to + suffixText
      if (prefixText || suffixText)
        preservedBindings.push({ file: rel, before: from, after: replacement })
      groups.get(path).push({ ...textSpan, replacement })
    }
    const risks = namespaceRisks(ts, program, checker, symbol, root, from)
    if (risks.length) {
      const fix =
        'A namespace may supply saved widget keys. Use an explicit map with stable keys, then repeat --dry-run.'
      if (dryRun)
        console.log(
          JSON.stringify(
            {
              from,
              to,
              dryRun,
              blocked: true,
              risks,
              fix,
              preservedBindings,
              files: [...groups.keys()].map((path) => relative(root, path)),
            },
            null,
            2,
          ),
        )
      throw Error(
        'No changes written. ' +
          risks.map((r) => r.file + ':' + r.line + ' (' + r.namespace + ')').join(', ') +
          '. ' +
          fix,
      )
    }
    const originals = new Map()
    for (const [path, edits] of groups) {
      const snapshot = snapshots.get(path)
      let text = snapshot.getText(0, snapshot.getLength())
      originals.set(path, text)
      for (const { start, length, replacement } of edits.sort((a, b) => b.start - a.start)) {
        if (text.slice(start, start + length) !== from)
          throw Error('Ambiguous alias. Review references manually.')
        text = text.slice(0, start) + replacement + text.slice(start + length)
      }
      staged.set(path, text)
    }
    if (!componentNames(staged.get(resolve(file)) ?? '').includes(to))
      throw Error('Export could not be renamed')
    const problem = ts
      .getPreEmitDiagnostics(service.getProgram())
      .find((d) => d.category === ts.DiagnosticCategory.Error)
    if (problem)
      throw Error(
        'No changes written. TS' +
          problem.code +
          ' ' +
          ts.flattenDiagnosticMessageText(problem.messageText, ' '),
      )
    const written = []
    if (!dryRun) {
      try {
        for (const [path, text] of staged) {
          if (readFileSync(path, 'utf8') !== originals.get(path))
            throw Error('File changed during rename: ' + path)
          replace(path, text)
          written.push(path)
        }
      } catch (error) {
        for (const path of written.reverse()) replace(path, originals.get(path))
        throw error
      }
    }
    console.log(
      JSON.stringify(
        {
          from,
          to,
          dryRun,
          preservedBindings,
          files: [...staged.keys()].map((path) => relative(root, path)),
        },
        null,
        2,
      ),
    )
  } finally {
    service.dispose()
  }
}
