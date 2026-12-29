// Codex sends both shell commands (Bash, including PowerShell) and patches in tool_input.command.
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

// Inspect literal path components, including redirects, option values, and nested commands.
// A boundary before the dot keeps process.env, import.meta.env and my.env usable.
// Never execute, expand, or echo the command. This is not a filesystem sandbox.
function mentionsEnvFile(command) {
  // Spaces and punctuation can be part of a quoted filename, e.g. ".env.example backup".
  for (const [, , value] of command.matchAll(/(["'])([^"'\r\n]*)\1/g)) {
    if (isEnvFile(value.split(/[\\/]/).at(-1))) return true
  }
  const paths = /(?:^|[\s\\/"'`=:,;|&()<>{*?])(\.env[^\s\\/"'`,;|&()<>]*)/gi
  const matches = (text) => {
    for (const [, name] of text.matchAll(paths)) {
      if (isEnvFile(name)) return true
    }
    return false
  }
  if (matches(command)) return true
  // Also catch adjacent quoted fragments and common shell line continuations.
  const joined = command.replace(/[\\`^]\r?\n/g, '').replace(/["'`^]/g, '')
  return joined !== command && matches(joined)
}

const input = readInput()
const event = input.hook_event_name
if (typeof input.cwd !== 'string' || (event === 'Stop' && input.stop_hook_active)) process.exit(0)
const root = findKitRoot(input.cwd)
if (!root) process.exit(0)
const command = input.tool_input?.command
const shell = input.tool_name === 'Bash'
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
const headers = /^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$/gm
const paths = shell
  ? []
  : [...String(command ?? '').matchAll(headers)].map(([, value]) => resolve(input.cwd, value.trim()))
if (event === 'PreToolUse') {
  const blocked = shell
    ? typeof command !== 'string' || mentionsEnvFile(command)
    : paths.some((file) => isEnvFile(basename(file)))
  if (blocked) {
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
