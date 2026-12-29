// Reproduce the dynamic widget lookup in a NEW temporary focused project.
// node docs/check-widget-rename.mjs <admin-kit-agent directory> [parent directory]
// Uses npm's local cache. Pass --online to allow fetching locked dependencies.
// Exit 0 means the CLI either blocked the operation before writes, or kept the widget.
// Exit 1 means a regression was reproduced. Setup errors return 2.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const [plugin, parent = '.'] = process.argv.slice(2).filter((arg) => arg !== '--online')
const read = (file) => readFileSync(file, 'utf8')
function execute(cwd, cmd, args, input, allowFailure = false) {
  const result = spawnSync(cmd, args, {
    cwd, input, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  })
  if (result.error) throw result.error
  if (result.status === null || (result.status && !allowFailure))
    throw new Error([cmd, ...args].join(' ') + '\n' + result.stdout.slice(-1600) + result.stderr.slice(-800))
  return result
}
function run() {
  assert(plugin, 'Supply the admin-kit-agent directory')
  const scaffold = resolve(plugin, 'scripts/scaffold.mjs')
  read(scaffold)
  const root = mkdtempSync(resolve(parent, 'widget-check-'))
  const project = join(root, 'sample')
  console.log('Working directory', root)
  const brief = {
    name: 'Θάλασσα', home: 'Αρχική', locale: 'el', theme: 'ocean',
    sections: [{ slug: 'orders', label: 'Παραγγελίες', fields: [{ key: 'name', label: 'Προϊόν' }], rows: [{ name: 'Μέλι' }] }],
  }
  execute(root, process.execPath, [scaffold, 'sample', '--brief', '-'], JSON.stringify(brief))
  const npm = (...args) => execute(project, 'npm', args)
  const cli = (...args) => execute(project, process.execPath, ['scripts/admin.mjs', ...args], undefined, true)
  npm('ci', '--no-audit', ...(process.argv.includes('--online') ? [] : ['--offline']))
  const created = cli('component', 'SalesCard', 'metric')
  assert.equal(created.status, 0, created.stderr)
  const page = join(project, 'src/app/(app)/page.tsx')
  writeFileSync(page, `export default async function Overview(){
    const widgets:Record<string, React.ComponentType<{title:string,value:number}>> =
      await import('@/components/admin/sales-card' as const)
    const layout = ['SalesCard']
    return <div><h1>Αρχική</h1>{layout.map(key=>{
      const Widget=widgets[key]
      return Widget ? <Widget key={key} title="Πωλήσεις ημέρας" value={57} /> : <p key={key}>Λείπει η κάρτα</p>
    })}</div>
  }`)
  npm('run', 'format')
  const snapshot = () => {
    const hash = createHash('sha256')
    const walk = (path) => {
      for (const entry of readdirSync(path, { withFileTypes: true }).sort((a,b) => a.name.localeCompare(b.name))) {
        if (['.next', 'node_modules', 'next-env.d.ts'].includes(entry.name) || entry.name.endsWith('.tsbuildinfo')) continue
        const file = join(path, entry.name)
        if (entry.isDirectory()) walk(file)
        else if (entry.isFile()) hash.update(file).update('\0').update(readFileSync(file))
      }
    }
    walk(project)
    return hash.digest('hex')
  }
  const check = (phase) => {
    const output = npm('run','check').stdout
    writeFileSync(join(root,phase+'.log'), output)
    const html = read(join(project,'.next/server/app/index.html'))
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? ''
    const visible = main.includes('Πωλήσεις ημέρας') && main.includes('>57<') && !main.includes('Λείπει η κάρτα')
    console.log(phase, {check:'passed', visible, missing:main.includes('Λείπει η κάρτα')})
    return visible
  }
  assert(check('before'), 'Precondition failed. The initial widget should show 57.')
  const before = snapshot()
  const dry = cli('rename','SalesCard','RevenueCard','--dry-run')
  console.log('dry run', dry.status, dry.stdout, dry.stderr)
  if (snapshot() !== before) return 'Dry run changed files'
  const result = cli('rename','SalesCard','RevenueCard')
  console.log('rename', result.status, result.stdout, result.stderr)
  if (result.status !== 0) {
    if (snapshot() !== before) return 'Rejected rename changed files'
    if (dry.status === 0 || !JSON.parse(dry.stdout).blocked) return 'Missing preflight warning'
    return null
  }
  if (dry.status !== 0) return 'CLI ignored a preflight failure'
  if (!read(join(project,'src/components/admin/sales-card.tsx')).includes('RevenueCard'))
    return 'CLI reported success without renaming the export'
  return check('after') ? null : 'SalesCard no longer renders under its saved key'
}
try {
  const failure = run()
  console.log(failure || 'Widget contract preserved')
  process.exitCode = failure ? 1 : 0
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
