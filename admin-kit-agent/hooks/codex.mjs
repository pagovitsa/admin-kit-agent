// Codex reports a single patch in tool_input.command, including moves and multiple paths.
import { existsSync, lstatSync, realpathSync } from 'node:fs'
import { basename, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { isEnvFile } from '../scripts/_files.mjs'
import {
  budgetMs,
  dependenciesInstalled,
  exitWith,
  findKitRoot,
  notify,
  readInput,
  runTool,
} from './_lib.mjs'

const input = readInput()
if (typeof input.cwd !== 'string' || input.stop_hook_active) process.exit(0)
const root = findKitRoot(input.cwd)
if (!root) process.exit(0)
const event = input.hook_event_name
const inside = (path) => {
  const name = relative(realpathSync(root), path)
  return (
    name &&
    !isAbsolute(name) &&
    !name
      .split(sep)
      .some((part) => ['..', '.git', 'node_modules', '.next'].includes(part.toLowerCase()))
  )
}
const paths = [
  ...String(input.tool_input?.command ?? '').matchAll(
    /^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$/gm,
  ),
].map(([, value]) => resolve(input.cwd, value.trim()))
if (event === 'PreToolUse') {
  if (paths.some((file) => isEnvFile(basename(file)))) {
    exitWith(
      2,
      process.stderr,
      'Admin Kit protects environment files. Use .env.example with placeholders.',
    )
  } else process.exit(0)
} else if (event === 'PostToolUse' || event === 'Stop') {
  const files = [...new Set(paths)].filter(
    (file) =>
      inside(file) &&
      !isEnvFile(basename(file)) &&
      /\.(?:[cm]?[jt]sx?|css|md|json)$/i.test(file) &&
      existsSync(file) &&
      lstatSync(file).isFile() &&
      realpathSync(file) === file,
  )
  if (event === 'PostToolUse' && !files.length) process.exit(0)
  if (!dependenciesInstalled(root)) notify('Admin Kit checks need npm ci in the project.')
  else {
    const lint = files.filter((file) => /\.[cm]?[jt]sx?$/i.test(file))
    const checks =
      event === 'Stop'
        ? [['typescript/bin/tsc', '--noEmit', '--incremental', 'false']]
        : [
            ['prettier/bin/prettier.cjs', '--check', '--ignore-unknown', '--', ...files],
            ...(lint.length ? [['eslint/bin/eslint.js', '--', ...lint]] : []),
            ...(lint.length && existsSync(join(root, '.oxlintrc.json'))
              ? [['oxlint/bin/oxlint', '--', ...lint]]
              : []),
          ]
    const deadline = Date.now() + budgetMs(event === 'Stop' ? 110000 : 50000)
    const failures = []
    for (const [tool, ...args] of checks) {
      const file = join(root, 'node_modules', tool)
      if (!existsSync(file)) failures.push(tool + ' missing')
      else {
        const result = await runTool(process.execPath, [file, ...args], root, deadline)
        if (!result.ok) failures.push(tool + (result.timedOut ? ' timed out' : ' failed'))
      }
    }
    if (failures.length)
      exitWith(
        2,
        process.stderr,
        'Admin Kit checks: ' +
          failures.join(', ') +
          '. Run the failing checks locally. Inspect diagnostics before sharing.',
      )
  }
}
