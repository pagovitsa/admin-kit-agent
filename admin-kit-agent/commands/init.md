---
description: Scaffold the Admin Kit into a folder and verify it builds
argument-hint: <target-folder>
---

Scaffold the Admin Kit into `$ARGUMENTS` (use `./admin-kit` if no folder is given):

1. First check where you are: run `node "${CLAUDE_PLUGIN_ROOT}/scripts/kit-info.mjs"`. Exit 0 means the current folder is already inside an Admin Kit project (its `package.json` has `adminKit.version`). In that case do not scaffold into it or below it: tell the user which project was found and ask for a folder outside it.
2. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/scaffold.mjs" "$ARGUMENTS"` (an empty argument means `./admin-kit`). If that path does not resolve, run the bare command `admin-kit-scaffold "$ARGUMENTS"` instead (the plugin puts it on PATH). It exits 1 and writes nothing when the target is a non-empty folder, a file, a symbolic link or a folder inside an existing Admin Kit project. If it reports that it removed the staging folder of an interrupted run, that is the clean-up of an earlier attempt, not an error.
3. In the target folder run `npm ci`, then `npm run check`.
4. Report the result of each command. If something fails, show the output and fix the cause; do not skip a check.
5. Tell the user how to start it: `npm run dev`.
6. Tell the user that the authentication screens are UI demos: nothing is authenticated and every page opens without a session. Real data needs real authentication and server-side permission checks.
