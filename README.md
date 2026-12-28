<div align="center">

<img src="admin-kit-agent/.claude-plugin/icon.png" width="80" alt="Admin Kit">

**bcoders**

# Admin Kit Agent

Build a Next.js admin interface with a working dashboard, reusable components and a Claude Code plugin that understands the project.

[![Version](https://img.shields.io/badge/version-0.3.3-5145CD)](admin-kit-agent/CHANGELOG.md)
[![MIT](https://img.shields.io/badge/license-MIT-15803D)](LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-151515)
![React 19](https://img.shields.io/badge/React-19-0369A1)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0E7490)

[Quick start](#quick-start) · [Gallery](#gallery) · [Claude Code and Codex](#claude-code-and-codex) · [Audit](docs/audit-0.3.1.md) · [Οδηγίες στα ελληνικά](admin-kit-agent/README.md)

</div>

![Admin Kit dashboard overview](docs/images/overview.jpg)

| Explore | What you get |
| --- | --- |
| [Application](admin-kit) | 54 pages including 7 dashboards, with light and dark themes |
| [UI library](admin-kit/src/components/ui) | 44 component families built with React Aria and Tailwind CSS |
| [Claude Code plugin](admin-kit-agent) | 8 skills, 2 agents, 3 hooks and a command to scaffold a new project |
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
node admin-kit-agent/scripts/prepare-marketplace.mjs ../admin-kit-marketplace-0.3.3
claude plugin install admin-kit --marketplace "$PWD/../admin-kit-marketplace-0.3.3"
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
