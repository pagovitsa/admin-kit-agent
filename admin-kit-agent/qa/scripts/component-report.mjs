import { randomUUID } from 'node:crypto'
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export async function withComponentReport(out, run) {
  mkdirSync(out, { recursive: true })
  const runId = randomUUID()
  const startedAt = new Date().toISOString()
  const results = []
  function publish(name, data) {
    const file = join(out, name)
    const tmp = file + '.' + runId + '.tmp'
    try {
      writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n')
      renameSync(tmp, file)
    } finally {
      rmSync(tmp, { force: true })
    }
  }
  function finish(error) {
    publish('report.json', results)
    publish('run.json', {
      runId,
      startedAt,
      finishedAt: new Date().toISOString(),
      status: error ? 'failed' : 'passed',
      ok: !error,
      total: results.length,
      imageCount: results.reduce((sum, row) => sum + (row.screenshots?.length ?? 0), 0),
      error,
    })
  }
  publish('run.json', { runId, startedAt, status: 'running', ok: false })
  publish('report.json', [])
  try {
    const passed = await run(results, runId)
    finish(passed ? null : 'Component comparison or browser checks failed')
  } catch (error) {
    finish(error.stderr?.toString().trim() || error.message || String(error))
    throw error
  }
}
