# Changelog

## 0.3.3 — 2026-12-28

- Render the last-active label for profile sessions on the server. WebKit now receives the same initial text as the HTML even when its date formatter uses “at” instead of a comma.
- Prepare a clean local marketplace with `scripts/prepare-marketplace.mjs`. Its file list excludes QA dependencies, reports and local settings. Keep the new directory while the marketplace is installed.
- Add a 1024 px plugin icon derived from the Admin Kit mark and fix an invalid XML comment in the app icon.
- Add Firefox and WebKit to the default release checks. Each engine visits all 57 routes, tests invoice edits and signs out a demo session at mobile and desktop widths.
- Upgrade to ESLint 10 with Next.js, React Hooks and TypeScript rules. Oxlint handles JSX, accessibility and import rules. Test both tools on deliberately invalid TSX. Keep the compiler opt-out for TanStack Table v8 and scope the lint exception to its mutable hook.
- Use Node 20.19.x, 22.13+ within Node 22, or 24+. Existing apps need the updated package files, lint configs, tests and profile components together. Run `npm ci` and `npm run check` after merging. No automatic migration.

## 0.3.2 — 2026-12-28

- Require an explicit number in invoice fields. Clearing a value or pasting only a currency symbol or code blocks the preview until corrected.
- Reject invisible directional marks embedded between digits. Keep locale formatting marks at the edges of a value.
- Include the bcoders MIT license and third-party notices in the plugin, template and generated projects.
- Add browser regression coverage for clipboard inputs, correction and explicit zero.

## 0.3.1 — 2026-12-28

- A1. Check incomplete date segments in both invoice editors and prevent printing stale dates.
- A2. Replace the printable preview with a notice during a pending numeric edit. Blur or Enter commits the change.
- A3. Restrict Unicode normalization to full-width ASCII and supported spaces. Superscripts and enclosed digits are refused.
- A4. Compute decimal products with integer arithmetic and enforce a 15-digit minor-unit limit on displayed amounts.
- A5. Compare the browser route list against the actual App Router pages before running the route suite.
- A6. Validate SemVer numeric identifiers, prerelease and build metadata strictly.
- Existing projects retain their own files. Port the updated invoice components, styles, input guards, money helpers and tests together.

## 0.3.0 — 2026-12-28

- Validate numeric edits before committing them. Accept Greek and English decimal input and flag ambiguous values. Prevent printing invalid invoice dates or refused amounts.
- Normalize literal time separators, resolve streamed collection children before building React Aria collections, and enlarge editable date segments.
- Give scrolling tables keyboard focus when needed. Align header button names with visible text. Add a local app icon and isolate the broken avatar demonstration. Preserve list semantics in the launch timer.
- Share project identification, block links and special files during packaging, track synchronization with a manifest and protect existing archives. Isolate hook sessions, limit tool runtimes and report failures across projects.
- Discover tests explicitly across Node versions. Add project unit tests, Playwright workflows, PDF and axe checks, and an isolated release verification command.
- Existing projects are not automatically migrated. Review the differences in your own project before porting updates.

## 0.2.0 — 2026-12-28

Reliability
- Scaffold copies through one file rule: `.env*` (except `.env.example`), `.next`, `node_modules`, `.git`, logs and temporary files never reach a new project. It builds in a staging folder, so a failure writes nothing and can be retried. An empty argument now means `./admin-kit`, like a missing one.
- Hooks report every failure: Prettier errors, ESLint and TypeScript failures printed only on stderr, tools that cannot start or are killed. Messages name the tool. `stop_hook_active` still prevents loops.
- Projects are recognised by an `adminKit` field in `package.json`, not by look-alike files. The Stop hook also checks kit projects edited in the session when it runs from a parent folder.
- Automated tests (`node --test tests/`): 34 cases for scaffold and hooks. `scripts/build-zip.mjs` runs them and builds the archive with the same file rule.
- `check_ui.mjs` runs axe at every width and exits 3 when a page could not be loaded.

Kit
- Contrast: lighter text, status colours, placeholders, avatar initials and solid buttons now reach 4.5:1 in both themes on the pages measured.
- `npm run format:check` passes on a fresh project (`.prettierignore` for the skill copies) and is part of `npm run check`.
- Wide tables and boards no longer make the page scroll sideways on phones.
- The authentication screens are labelled as UI demos in the README, the init command and the builder agent.

## 0.1.0 — 2026-12-28

First package: plugin, 8 skills, 2 agents, 3 hooks, kit template.
