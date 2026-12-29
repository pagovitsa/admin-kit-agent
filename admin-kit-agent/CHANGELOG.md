# Changelog

## 0.6.0-rc.2 — Codex shell checks

- Check shell commands for direct references to `.env*` before execution in Admin Kit projects. The exact filename `.env.example` stays available. Review the updated hooks in Codex before use.
- Keep formatting and lint checks scoped to patches. Limit the Stop recursion guard to the Stop event.
- Check both version fields of the managed backend lockfile during release verification.
- Document shell coverage, its limits and the expected `doctor.7` build.

## 0.6.0-rc.1 — initial release candidate

- Add optional Supabase Auth and Prisma CRUD for explicitly selected sections.
- Introduce Codex patch checks and restrict Claude agents. Update the App Router guidance.
- Keep the default reference gallery and sample-only workflows independent of backend dependencies.

## 0.5.0 · doctor.6 — 2026-12-29

### Project Doctor · doctor.6

- Stop rename before a saved widget disappears when an import path uses a TypeScript assertion, parentheses or `satisfies`. Include the source location in the dry run.
- Fix the TypeScript language service host on case-sensitive file systems, including Linux runners.
- Protect namespaces and additional declarations after generic types. With dependencies installed, edit compares public TypeScript symbols and checks syntax in memory before writing. The external Doctor still requires no installation.
- Accept namespace-qualified props in generics. Catch type-only imports used as values, missing types, JSX elements exported in place of preview functions and missing members in destructured dynamic imports.
- Check active imports of locale, messages, providers, shell and example modules. Identify missing stock assets by filename without changing custom artwork.
- Keep invoice inputs, Reset and Print inactive until the form can handle changes. Exercise delayed JavaScript in WebKit and Firefox.
- Share chart loading markup while preserving the curves. Test the reference application and plugin on Node 20 and 24, including a production widget check and the browser suites on Node 24.
- Follow the marketplace migration steps in the README. Check both the plugin version and the Doctor build after an upgrade. Existing projects keep their local scripts.

### Project Doctor · doctor.5

- Guard saved widget keys when a module is loaded with a literal dynamic import or passed through a namespace re-export. Both rename commands stop before writing and identify the source location.
- Protect public types, interfaces and helper exports independently of the visible component registry. Keep normal edits to component bodies available.
- Share preview checks between Doctor and sync. Report missing local imports, unavailable namespace members, type-only values and invalid default re-exports. Flag unresolved wildcard exports for a TypeScript check.
- Report missing referenced starter modules in navigation, configuration, tables, data fetching, formatting and search. Check capabilities across formatting styles.
- Apply the same semantic version check to kit discovery and local and external diagnostics.
- Warn about imports of developer notes throughout application source, including configuration and shell modules.
- Apply the theme to stock SVG and multi-size ICO icons during generation and theme changes. Preserve custom assets independently.

**Upgrade guidance.** Refresh the marketplace and the installed copy. Previously generated apps keep their scripts. Run the external Doctor on those apps, review the changes and migrate only the helpers you need. Preserve user components, assets and data.

### Project Doctor · doctor.4

- Stop unsafe namespace-based component renames before writing. Report the namespace, key and source location in the dry run. Keep static property references and explicit widget maps supported.
- Distinguish locally declared types from components in preview imports. Diagnose missing runtime default exports in preview files.
- Share Greek search normalization across tables and the page palette, including accents and final sigma.
- Require a complete successful baseline and compare only its verified screenshot inventory. Ignore unrelated files in reused folders.
- Wait for layout before capture and report measured pixel differences. Bound rounding noise by area and channel, with optional byte-strict comparison.

### Project Doctor · doctor.3

- Preserve object keys and aliases during component renames. Review TypeScript binding changes in the dry run.
- Protect default and named exports independently during edits. Check preview imports, including aliases, in Doctor.
- Allow custom aggregate reports to read multiple registered sections. Keep strict route checks on generated table pages.
- Support optional text and number fields in focused briefs and API data. Localize Greek search labels, amounts and data errors. Match Greek text without requiring accents.
- Start a fresh component QA report before validation. Pair report.json with run.json to identify early failures and interrupted runs. Keep screenshot capture from altering inline input styles during hydration.

### Project Doctor · doctor.2

- Unmount the mobile menu overlay on navigation so interrupted WebKit animations cannot block the next click.
- Check static section bindings and rendered section markers. Keep diagnostics active when project mode or npm commands are missing.
- Track generated previews across sync and report custom QA coverage separately. Support explicit required preview keys.
- Recognize local export lists and aliases. Guard edits and preview TypeScript-checked renames before writing.
- Validate stored decision keys and values consistently and allow targeted removal of malformed entries.
- Add Greek shell, table, number and date localization for focused briefs. Format new component files with the installed Prettier and clarify the scaffold completion message.

### Project Doctor · doctor.1

- Add read-only project diagnostics, build identity and capability reporting for new and existing projects.
- Serialize CLI writes, roll back failed page creation and check generated routes against configuration.
- Require an exact custom component export for edits and named examples, including legacy acronym filenames.
- Normalize search whitespace and reject malformed record rows with row and field feedback.
- Separate built-in and custom preview identifiers and browser screenshot names. Regenerate visual baselines in a fresh directory.

- Add 21 UI modules and an interactive gallery covering searchable selection, ranges, menus, questionnaires, messaging and document presentation.
- Add named preview states, detect missing fixtures and compare images in Chromium, Firefox and WebKit. Include optional interaction tests for gallery controls.

- Generate cards, metrics and actions with editable example fixtures.
- Discover components, make scoped edits and preview examples in development.
- Save project decisions and adjust typography, corner radius and density.
- Test examples across screen sizes and themes with Playwright.

## 0.4.0 — Development

- Add Codex marketplace support and a shared admin-builder skill.
- Scaffold only requested sections from a brief and keep the full kit available as a reference.
- Inspect projects, add pages and components, configure branding and read from same-origin APIs.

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
