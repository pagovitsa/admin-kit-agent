#!/usr/bin/env node
// PostToolUse (Edit|Write): format the edited file with the project's Prettier and lint it with the
// project's ESLint and, when configured, Oxlint. Every failure goes back to the agent in one message (exit 2) so it fixes the cause.
//
// Covered file types (anything else is left alone):
//   Prettier: .ts .tsx .mts .cts .js .jsx .mjs .cjs .css .json .md
//   ESLint:   .ts .tsx .mts .cts .js .jsx .mjs .cjs
// Files the project's .prettierignore or ESLint ignores exclude are skipped by the tools themselves.
import { existsSync } from 'node:fs'
import { dirname, extname, relative, resolve, sep } from 'node:path'
import { POST_TOOL_BUDGET_MS } from './_budgets.mjs'
import {
  budgetMs,
  dependenciesInstalled,
  findKitRoot,
  firstTime,
  missingTool,
  notify,
  projectTool,
  readInput,
  rememberKitRoot,
  reportFailures,
  runTool,
  sessionKey,
} from './_lib.mjs'

export const PRETTIER_EXTENSIONS = ['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs', '.css', '.json', '.md']
export const ESLINT_EXTENSIONS = ['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs']

const input = readInput()
const given = input.tool_input?.file_path
if (typeof given !== 'string' || given === '') process.exit(0)
const file = resolve(typeof input.cwd === 'string' ? input.cwd : process.cwd(), given)
const extension = extname(file).toLowerCase()
const format = PRETTIER_EXTENSIONS.includes(extension)
const lint = ESLINT_EXTENSIONS.includes(extension)
if ((!format && !lint) || !existsSync(file)) process.exit(0)

const root = findKitRoot(dirname(file))
if (!root) process.exit(0)
// Installed packages and build output inside the project are not the project's own code.
if (relative(root, file).split(sep).some((part) => part === 'node_modules' || part === '.next')) process.exit(0)

const session = sessionKey(input)
rememberKitRoot(session, root)

if (!dependenciesInstalled(root)) {
  if (firstTime(session, root, 'not-installed')) {
    notify(`Admin Kit hooks: ${root} has no node_modules yet, so formatting, lint and type checks are not running there. Run "npm install" in it.`)
  } else process.exit(0)
} else {
  const deadline = Date.now() + budgetMs(POST_TOOL_BUDGET_MS)
  const failures = []
  const steps = [
    format && ['Prettier', 'prettier', ['--write', '--log-level', 'warn', file]],
    lint && existsSync(resolve(root, '.oxlintrc.json')) && ['Oxlint', 'oxlint', [file]],
    lint && ['ESLint', 'eslint', ['--fix', '--quiet', file]],
  ].filter(Boolean)
  for (const [tool, name, args] of steps) {
    const bin = projectTool(root, name)
    const result = bin ? await runTool(bin, args, root, deadline) : missingTool(name)
    if (!result.ok) failures.push({ tool, target: file, result })
  }
  if (failures.length > 0) reportFailures(failures, '')
}
