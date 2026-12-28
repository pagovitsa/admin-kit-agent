# Admin Kit — agent rules

Original admin dashboard kit. Next.js 16 App Router, React 19, Tailwind CSS v4, React Aria Components.

- Before writing any Next.js code, read the relevant guide in `node_modules/next/dist/docs/`. Your training data may be older than this Next.js version.
- Before writing or changing any UI, read the `admin-kit` skill and follow it (`.claude/skills/admin-kit/SKILL.md`; the same files are in `.agents/skills/` for tools that read that folder). It is the source of truth for tokens, components and visual rules.
- Other skills in the same folder apply while you work: `react-aria` (read the reference page of each primitive you use), `react-best-practices`, `composition-patterns`, `senior-frontend`, `web-design-guidelines`, `accessibility`, `core-web-vitals`.
- Use the components in `src/components/ui`. Never hand-roll a second version of one.
- A new route makes an explicit navigation choice in `src/config/navigation.ts`: add it to `navigation` (one entry shows it in the sidebar and in the ⌘K palette), or add it to `unlistedRoutes` with a comment saying why it is not listed. Never leave a `page.tsx` in neither.
- No hex or Tailwind palette colours outside `src/app/globals.css` (the two documented exceptions are in section 1 of the `admin-kit` skill).
- Do not add dependencies without asking.
- Finish with `npm run check` (typecheck, lint, format check, tests, build) and a browser check; report anything you could not verify.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
