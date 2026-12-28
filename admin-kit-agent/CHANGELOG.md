# Changelog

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
