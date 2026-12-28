#!/usr/bin/env node
// Stop: type-check every kit project this session edited, plus the one the session runs in.
// All projects are checked, and all failures go back to the agent in one message (exit 2).
// With stop_hook_active the hook stays quiet, so a turn can never loop on the same failure.
import { STOP_BUDGET_MS } from './_budgets.mjs'
import {
  budgetMs,
  dependenciesInstalled,
  findKitRoot,
  firstTime,
  missingTool,
  notify,
  projectTool,
  readInput,
  recallKitRoots,
  reportFailures,
  runTool,
  sessionKey,
  sweepState,
} from './_lib.mjs'

const input = readInput()
if (input.stop_hook_active) process.exit(0)

sweepState()

const session = sessionKey(input)
const roots = new Set(recallKitRoots(session))
const here = findKitRoot(typeof input.cwd === 'string' ? input.cwd : process.cwd())
if (here) roots.add(here)

// One deadline for all projects. They run side by side (at most four at a time), so a slow
// project does not use up the time of the others.
const deadline = Date.now() + budgetMs(STOP_BUDGET_MS)
const queue = [...roots].sort()
const total = queue.length
const failures = []
const notInstalled = []

async function worker() {
  for (let root = queue.shift(); root !== undefined; root = queue.shift()) {
    if (!dependenciesInstalled(root)) {
      notInstalled.push(root)
      continue
    }
    const tsc = projectTool(root, 'tsc')
    const result = tsc ? await runTool(tsc, ['--noEmit', '--incremental'], root, deadline) : missingTool('tsc')
    if (!result.ok) failures.push({ tool: 'TypeScript', target: root, result })
  }
}
await Promise.all(Array.from({ length: Math.min(4, total) }, worker))

failures.sort((a, b) => a.target.localeCompare(b.target))
if (failures.length > 0) {
  const heading = total > 1 ? `Admin Kit type check: ${failures.length} of ${total} projects failed.` : ''
  const skipped = notInstalled.length
    ? 'Not checked (missing node_modules): ' + notInstalled.sort().join(', ') + '. Run "npm ci".'
    : ''
  reportFailures(failures, [heading, skipped].filter(Boolean).join('\n'))
} else {
  const news = notInstalled.sort().filter((root) => firstTime(session, root, 'not-installed'))
  if (news.length > 0) {
    notify(`Admin Kit hooks: no type check ran in ${news.join(', ')} because node_modules is missing there. Run "npm install".`)
  }
}
