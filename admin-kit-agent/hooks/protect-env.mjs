#!/usr/bin/env node
// PreToolUse: keep secrets files out of the agent's reach. .env.example stays readable.
// Uses the same name rule as the scaffold and the release archive: any name that starts with
// `.env`, in any letter case (.env, .env.local, .envrc, .ENV.PROD), except exactly `.env.example`.
import { basename } from 'node:path'
import { isEnvFile } from '../scripts/_files.mjs'
import { readInput } from './_lib.mjs'

const file = readInput().tool_input?.file_path
if (typeof file === 'string') {
  const name = basename(file)
  if (isEnvFile(name)) {
    console.log(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'deny',
          permissionDecisionReason: `${name} holds secrets. Use .env.example for documented variables.`,
        },
      }),
    )
  }
}
