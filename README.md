<div align="center">

<img src="admin-kit-agent/.claude-plugin/icon.png" width="80" alt="Admin Kit">

**bcoders**

# Admin Kit Agent

Build a Next.js admin interface with a working dashboard, reusable components and a Codex and Claude Code plugin that understands the project.

[![Version](https://img.shields.io/badge/version-0.6.0--rc.2-5145CD)](admin-kit-agent/CHANGELOG.md)
[![Project Doctor](https://img.shields.io/badge/Project_Doctor-doctor.7-087567)](admin-kit-agent/CHANGELOG.md)
[![MIT](https://img.shields.io/badge/license-MIT-15803D)](LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-151515)
![React 19](https://img.shields.io/badge/React-19-0369A1)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0E7490)

[Quick start](#quick-start) · [Gallery](#gallery) · [Claude Code and Codex](#claude-code-and-codex) · [Verify doctor.6](docs/doctor-6.md) · [Οδηγίες στα ελληνικά](admin-kit-agent/README.md)

</div>

## Release candidate 0.6.0-rc.2 · doctor.7

Create a focused app with [optional Supabase authentication and Prisma CRUD](admin-kit-agent/scripts/backend/BACKEND.md). Start with the [example brief](admin-kit-agent/tests/fixtures/crud.json). The reference gallery stays public. No databases are created or migrated automatically.

Installed skills use the Codex prefix `admin-kit:`. In generated projects, the four bundled accessibility, composition, React and design guideline skills use a `bcoders-` prefix under `.agents/skills` so they can coexist with global skills. Claude copies keep their original names.

Review the Admin Kit hooks in Codex Settings → Hooks before trusting them. Open the generated app or one of its subdirectories. In an Admin Kit session, PreToolUse blocks patches targeting `.env*` and shell commands that explicitly reference those files, including reads, writes and redirects. Only the exact name `.env.example` is allowed. Codex reports PowerShell and other shell commands as `Bash`. PostToolUse checks formatting and lint after patches. Stop checks TypeScript.

The shell check inspects command text before execution. It can flag literal filenames in comments and cannot reliably detect computed paths, indirect access by scripts, or later input to a running process. Keep secrets outside the workspace when you need isolation. Only enable the hooks for trusted project code and dependencies.

## Changes retained from doctor.6

[Upgrade from an earlier build](docs/doctor-6.md#upgrade-an-existing-marketplace) · [Release checks](.github/workflows/release-checks.yml)

The edit command checks public symbols with the project's installed TypeScript compiler before writing. Preview checks now distinguish namespace-qualified types from JSX, and Project Doctor identifies missing locale modules, providers and stock icons. A wrapped path such as `import('./sales-card' as const)` receives the same rename protection as a plain string.

A dashboard can store a widget under a key such as `SalesCard`. Before renaming the component, run the dry run in the generated app. For a dynamic module lookup, the CLI stops and reports the source location. Move the lookup to a named import and an explicit map, then repeat the dry run. Verify that the saved key still renders the original metric.

| Workflow | What the plugin checks |
| --- | --- |
| Rename and edit | Saved widget keys, named exports, public types and helpers |
| Project Doctor | Kit version, imports of missing starter modules and accidental use of project notes in runtime code |
| Component preview | Missing modules, invalid members, types used as components and broken default exports |
| Theme | Built-in SVG and ICO icons follow the palette. Custom icons are preserved individually. |

See the [changelog](admin-kit-agent/CHANGELOG.md) for all changes since 0.3.3. Existing projects keep their local scripts. Use the external Doctor before updating a customized project.

## Build with prompts

With Node 24, npm and your chosen CLI on PATH, run the first line once from this checkout. Keep the new directory. Run the lines for your assistant, then start a fresh session in an empty folder.

```sh
node admin-kit-agent/scripts/prepare-marketplace.mjs ../bcoders-0.6.0-rc.2 --both
# Codex
codex plugin marketplace add "$PWD/../bcoders-0.6.0-rc.2"
codex plugin add admin-kit@bcoders
# Claude Code
claude plugin install admin-kit --marketplace "$PWD/../bcoders-0.6.0-rc.2/admin-kit-agent"
```

1. “Use admin-kit and admin-builder to create a hotel admin with Overview, Bookings and Rooms. Include guest and status with sample bookings.”
2. Open the generated folder. “Add a BookingFilter component to Bookings with status filters and a live result count.”
3. “Update BookingFilter to reset search and status together. Rename the app Aster Suites and use the ocean palette. Preserve the data.”

The [builder guide](admin-kit-agent/skills/admin-builder/SKILL.md) includes the JSON format for `node admin-kit-agent/scripts/scaffold.mjs my-admin --brief brief.json`. Run `npm ci`, `npm run format` and `npm run check` inside the new app. Use `npm run admin -- inspect` before subsequent edits. Focused mode supports same-origin GET arrays under /api and local samples. Choose the optional backend for authenticated writes. The gallery below shows the full reference kit.

## UI library

New focused apps include a local gallery at /component-preview via `npm run preview`. The [interactive showcase](admin-kit/src/components/examples/kit-showcase.tsx) demonstrates local implementations of patterns from the [shadcn/ui catalog](https://ui.shadcn.com/docs/components). These use Admin Kit tokens and React Aria. Their props follow local conventions. Use the module names in the [UI folder](admin-kit/src/components/ui) and check [browser testing instructions](admin-kit-agent/qa/README.md) before extending them.

| Need | Local components |
| --- | --- |
| Search, ranges and choices | [Combobox](admin-kit/src/components/ui/combobox.tsx), [Slider](admin-kit/src/components/ui/slider.tsx), [NativeSelect](admin-kit/src/components/ui/native-select.tsx), [Toggle and ToggleGroup](admin-kit/src/components/ui/toggle.tsx) |
| Actions and navigation | [ContextMenu](admin-kit/src/components/ui/context-menu.tsx), [Menubar](admin-kit/src/components/ui/menubar.tsx), [NavigationMenu](admin-kit/src/components/ui/navigation-menu.tsx), [Drawer](admin-kit/src/components/ui/drawer.tsx), [HoverCard](admin-kit/src/components/ui/hover-card.tsx) |
| Conversation | [Message](admin-kit/src/components/ui/message.tsx), [MessageScroller](admin-kit/src/components/ui/message-scroller.tsx), [Bubble](admin-kit/src/components/ui/bubble.tsx), [Attachment](admin-kit/src/components/ui/attachment.tsx), [Marker](admin-kit/src/components/ui/marker.tsx) |
| Layout and language | [AspectRatio](admin-kit/src/components/ui/aspect-ratio.tsx), [Item](admin-kit/src/components/ui/item.tsx), [Typography](admin-kit/src/components/ui/typography.tsx), [DirectionProvider](admin-kit/src/components/ui/direction.tsx) |
| Guided tasks and activity | [Questionnaire](admin-kit/src/components/ui/questionnaire.tsx), [CodeBlock](admin-kit/src/components/ui/code-block.tsx), [Trace](admin-kit/src/components/ui/trace.tsx) |

Drawer uses a bottom Sheet with focus management. Menubar is a toolbar of dropdowns. HoverCard shows noninteractive details on hover or keyboard focus. MessageScroller follows new content until the reader scrolls away. Each example uses local data.

## Component workflow · 0.5.0

Start in a new focused app. Ask “Build a StayCounter with a 1–7 night limit and show it on Overview.” In a new session ask “Keep the limits, add Reset and display the total at €85 per night.” The assistant edits the existing TypeScript and the adjacent example. These commands are also available directly.

| Command after `npm run admin --` | Purpose |
| --- | --- |
| `registry` | Scan top-level TSX files in admin, ui, shell and widgets. Names are inferred from common exported declarations. |
| `component StayCounter action` | Generate a starting point and an example. Choose action, metric or card. Wire it into a page separately. |
| `example StayCounter maximum` | Create a separate preview for the upper limit. Edit the new .maximum.preview.tsx file. |
| `edit StayCounter patch.json` | Replace one unique literal in a custom component, e.g. `{"before":"count + 1","after":"count + 2"}`. Review the diff. |
| `design round compact sans` | Set radius (square/soft/round), spacing (compact/regular/roomy) and font (sans/serif/mono). Use theme separately for color and name. |
| `remember reset-label "Reset stay"` | Store a non-sensitive preference in admin-memory.json. Use inspect to review it or forget reset-label to delete it. |
| `sync` | Refresh the example index from matching admin/*.preview.tsx default exports. |

Run `npm run format` and `npm run check`. Use `npm run preview` and visit /component-preview on the local dev server. This route returns 404 in production. Keep examples free of secrets. Only run trusted example code.

For visual QA install the existing QA dependencies with `npm ci` and `npx playwright install chromium` inside admin-kit-agent/qa. Stop the project's dev server. From the repository root run

```sh
node admin-kit-agent/qa/scripts/components.mjs ../my-admin ../images
node admin-kit-agent/qa/scripts/components.mjs ../my-admin ../new-images ../images
```

The first run captures all custom examples in Chromium at 390, 768 and 1440 px in light and dark mode. It checks overflow, runtime errors and serious or critical axe findings. The optional third path enables exact PNG comparisons on the same machine. Use stable example data and verify the interactions separately. Older applications retain their existing scripts until migrated.

![Admin Kit dashboard overview](docs/images/overview.jpg)

| Explore | What you get |
| --- | --- |
| [Application](admin-kit) | 54 pages including 7 dashboards, with light and dark themes |
| [UI library](admin-kit/src/components/ui) | 66 TSX modules built with React Aria and Tailwind CSS |
| [Codex and Claude Code plugin](admin-kit-agent) | 9 skills, 2 agents, 3 hooks and a command to scaffold a new project |
| [Browser QA](admin-kit-agent/qa) | Route, accessibility and interaction checks with Playwright in Chromium, Firefox and WebKit |

## Quick start

Use Node.js 24 (also tested on 20.19) and npm. Run these commands from a directory where you want to keep the repository and your new app side by side.

```sh
git clone https://github.com/pagovitsa/admin-kit-agent.git
cd admin-kit-agent
node admin-kit-agent/scripts/scaffold.mjs ../my-admin
cd ../my-admin
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Set your locale, currency and time zone in `src/config/locale.ts`. Add pages to `src/config/navigation.ts`. Use a new or empty directory each time you scaffold.

> [!IMPORTANT]
> The app uses sample data. Sign-in, OTP and password reset are demo screens. Every page is publicly accessible by default. Connect your backend and enforce authentication and authorization on the server before handling real data.

## Gallery

| Task board | Calendar |
| :---: | :---: |
| [![Task board](docs/images/board.jpg)](docs/images/board.jpg) | [![Calendar](docs/images/calendar.jpg)](docs/images/calendar.jpg) |

<details>
<summary><strong>View the analytics dashboard in dark mode</strong></summary>

![Analytics dashboard](docs/images/analytics.jpg)

</details>

## Claude Code and Codex

From the repository root, load the plugin for a Claude Code session.

```sh
claude --plugin-dir "$PWD/admin-kit-agent"
```

Use `/admin-kit:init ../another-admin` to create a fresh app. Ask `admin-kit-builder` to extend a page or `accessibility-tester` to review an interaction.

For a persistent installation, create a clean marketplace outside this checkout. Keep the directory after installation. Even if you have run browser QA, its dependencies and reports stay out of the Claude Code cache.

```sh
node admin-kit-agent/scripts/prepare-marketplace.mjs ../admin-kit-marketplace-0.6.0-rc.2
claude plugin install admin-kit --marketplace "$PWD/../admin-kit-marketplace-0.6.0-rc.2"
```

For Codex, open the generated app and start with `AGENTS.md`. The app includes local skills. Run the checks below directly when working outside Claude Code.

## Verify your changes

Run `npm run check` inside the generated app for TypeScript, ESLint 10, Oxlint, formatting, unit tests and a production build. The build downloads Inter from Google Fonts.

To verify the plugin against the source app, start at the repository root.

```sh
cd admin-kit-agent
node scripts/verify.mjs --strict --require-source
```

See the [browser test guide](admin-kit-agent/qa/README.md) for the Playwright setup and the [changelog](admin-kit-agent/CHANGELOG.md) for release notes.

## License

© 2026 bcoders · [MIT](LICENSE). Keep the copyright and permission notice with copies or substantial portions of the software. See [third-party notices](THIRD-PARTY-NOTICES.md) for bundled material.

## Project Doctor

Use `npm run --silent doctor` in a new focused app. For older apps, the full gallery or missing local scripts, run `node admin-kit-agent/scripts/doctor.mjs /path/to/project` from this repository. The external command reads project files without executing the project's scripts. It reports version, build, detected features, errors and warnings in JSON. Exit 1 means at least one error. Warnings alone return 0.

Build `doctor.7` checks missing and orphaned generated pages, memory shape, custom exports and preview consistency. Full gallery projects get basic package, overview and dependency checks. Use `npm run admin -- inspect` for current project details and `npm run check` for the full build. The doctor is read-only. Check source history before restoring a page. For a stale generated index, review the examples, run `npm run admin -- sync`, then repeat the diagnosis.

Project CLI writes are serialized with a local .admin-kit.lock file. A blocked writer times out after 15 seconds. If the process was killed, verify the recorded PID and confirm that no writer is active before removing a leftover lock. Direct file edits outside the CLI are independent. Refresh old visual baselines in a new directory because internal gallery and non-Chromium filenames now have reserved prefixes. Existing projects keep their own scripts until upgraded.

### Focused projects in doctor.6

A namespace used as a dynamic widget map blocks automatic renaming. Read the file, line and key in the dry run and use an explicit stable key for each widget. Doctor checks each preview for a default export and accepts local TypeScript props imports. The page palette and table search both recognize Greek text without accents.


Fields can specify `"type":"number"` for numeric values or `"type":"text"` for identifiers. API results follow the same rules. Greek search accepts accents, unaccented text, local decimal forms and raw numbers. Independent reports in navigation.ts may combine several registered sections. After a rename, review `preservedBindings` and check that saved widget keys still work. Edits must retain named and default component exports.

Set `"locale":"el"` in the brief for Greek shell and table copy, numbers and dates. English is the default. Configure currency and time zone separately. Generated previews are tracked in admin-previews.json. Restore missing files before sync or deliberately retire their keys. Use one static sectionBySlug call per configured route. The build checks the rendered section on static table pages.
After npm ci, preview a named export change with `npm run admin -- rename OrderCount OrdersTotal --dry-run`, then repeat without --dry-run. The TypeScript check runs before writing. Filenames, preview keys and string literals remain stable. Review affected files and run format and check. Reverse the names to undo the rename. Use local named exports, including export lists and aliases, for editable components.
