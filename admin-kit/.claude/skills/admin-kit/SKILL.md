---
name: admin-kit
description: "You MUST use this whenever you write or change any UI in this project: a component in src/components/ui, the app shell, a page, a widget, a table, a chart or a form. It defines the design tokens, the component authoring contract and the visual rules that make every screen look like one product."
---

# Admin Kit design system

This project is an original admin dashboard kit: Next.js 16 (App Router), React 19,
Tailwind CSS v4 (CSS-first), React Aria Components, lucide-react icons, Recharts,
TanStack Query and TanStack Table v8. All component code is written by us.
Never copy source code from third-party templates or component kits.

Read these before writing code:

- `src/app/globals.css` — the tokens (the only place colours and shadows are defined)
- `src/components/ui/button.tsx`, `field.tsx`, `card.tsx` — the reference components; match their structure
- `.claude/skills/react-aria/references/components/<Name>.md` — the React Aria API for the primitive you wrap
- `.claude/skills/composition-patterns`, `react-best-practices`, `senior-frontend`, `web-design-guidelines` — apply them

## 1. Tokens (use these utilities, nothing else for colour)

| Role | Utilities |
|---|---|
| Surfaces | `bg-canvas` (page) → `bg-panel` (floating content panel) → `bg-card` (cards); `bg-overlay` (menus, popovers, dialogs), `bg-tooltip`, `bg-subtle` (quiet fill), `bg-muted` (table head, chips, hover rows), `bg-muted-strong`, `bg-tint` (nav hover and active), `bg-field` (inputs), `bg-control` / `bg-control-hover` (outline buttons, triggers), `bg-disabled`, `bg-skeleton`, `bg-backdrop` |
| Text | `text-fg` (titles, values), `text-fg-muted` (secondary, table heads), `text-fg-subtle` (captions, labels, axis), `text-fg-disabled`, `text-fg-control` |
| Icons | `text-icon`, `text-icon-muted`, `text-icon-subtle` (default); step up one level on hover or active |
| Lines | `border-line` (cards, inputs, dividers), `border-line-panel`, `border-line-subtle` (table rows), `border-line-strong` (outline buttons, checkboxes), `border-line-overlay` (inside menus and popovers) |
| Brand | `bg-brand`, `hover:bg-brand-hover`, `text-on-brand`, `brand-100…400`; focus halo is `ring-brand/20` |
| Status | `success`, `danger`, `warning`, `info` (+ `-hover` for success and danger) |
| Tones | `bg-tone-<t>-bg text-tone-<t>-fg` with t = neutral, brand, success, warning, danger, info, violet, orange |
| Accents | `accent-blue`, `accent-green`, `accent-orange`, `accent-purple`; chip fill is `bg-accent-blue/10 text-accent-blue` |
| Charts | `chart-1` (primary series), `chart-2`, `chart-3`, `chart-idle`, `chart-track`, `chart-grid`, `chart-cursor`; in JS use `var(--color-chart-1)` |
| Shadows | none on cards; `shadow-xs` controls; `shadow-md` menus, selects, tooltips; `shadow-lg` dialogs, sheets; `shadow-overlay` header popovers; `shadow-panel` content panel |

Rules:

- No hex, rgb or Tailwind palette colours (`text-red-600`, `bg-gray-100`) in components or pages. If a role is missing, add a token to `globals.css` in both themes.
- Two places cannot read CSS variables and hold literals that mirror tokens; they are the only exceptions, and each says so in a comment: `viewport.themeColor` in `src/app/layout.tsx` (must equal `--canvas`, light and dark) and the favicon, `src/app/icon.svg` with `src/app/favicon.ico` generated from it (must equal `--brand-500` and `--on-brand`). Change the token and these together.
- Dark mode comes from the token swap. Do not write `dark:` except to swap two images.
- `hairline` for the card and panel outline; everything else is a 1px `border`.

## 2. Visual rules

- Radius: 16px `rounded-2xl` panels and header popovers; 12px `rounded-xl` cards, menus, dialogs; 8px `rounded-lg` controls and nav items; 6px `rounded-md` menu items; `rounded-full` badges, avatars.
- Rhythm: 20px between cards and sections (`gap-5`, `space-y-5`); card padding `p-5`; card header to body 24px.
- Control heights: 28 / 32 / 36 / 40 / 44 / 48px. Default input and header control height is 40px.
- Type: Inter. Weights 400, 500 (default UI text), 600 (titles, values). No bold.
  - Page title `text-[28px] leading-8 font-medium text-fg`
  - Card title `text-base leading-6 font-semibold tracking-[-0.2px]`
  - Body and cells `text-sm leading-5`; captions `text-xs leading-4 text-fg-subtle`
  - Table head `text-xs leading-4 font-semibold text-fg-muted`, sentence case
  - Always pair size with its line height (xs/4, sm/5, base/6, xl/7, 2xl/8).
- Focus: inputs and header controls get a 4px halo (`border-brand ring-4 ring-brand/20`). Never remove an outline without this replacement.
- Hover: surfaces move one neutral step (`bg-control-hover`, `bg-muted`, `bg-subtle`); text and icons step up one level. Brand colour is for primary buttons, focus, checked controls, the primary chart series and unread dots. Navigation never uses brand colour: active nav is `bg-tint text-fg`.
- Motion: list the transitioned properties (`transition-colors`, `transition-[border-color,box-shadow]`); never `transition-all`. 150ms hovers, 200ms menus and chevrons, 300ms height and sidebar width. Overlays enter with `animate-in fade-in-0 zoom-in-95` (tw-animate-css) keyed on React Aria's `data-entering` / `data-exiting`. Reduced motion is handled globally in `globals.css`.
- Overlays: backdrop `bg-backdrop backdrop-blur-xs`; `overscroll-behavior: contain` on scrollable overlays.
- Icons: lucide-react, stroke 1.5 (`strokeWidth={1.5}`), 16px in tables and inline, 18px in navigation, 20px in header controls. Decorative icons get `aria-hidden="true"`.

## 3. Component authoring contract (`src/components/ui`)

1. One file per component family, kebab-case, named exports only. No barrel `index.ts`; import as `@/components/ui/<file>`.
2. Wrap a React Aria Components primitive whenever one exists (Button, TextField, Select, Dialog, Menu, Tabs, Disclosure, Checkbox, Switch, Tooltip, Popover, DatePicker…). Do not rebuild keyboard or focus logic by hand. Add `'use client'` to files that use React Aria, hooks or handlers; keep purely presentational files (Card, Badge, Skeleton, Table primitives) as Server-compatible. When one part of a family needs the browser (the table's scroll wrapper in `table-container.tsx`), put only that part in its own client file and re-export it from the family file.
3. React 19: `ref` is a normal prop; never use `forwardRef`. Read context with `use()`.
4. Props extend the wrapped primitive's props (`extends AriaXProps`) so nothing is hidden. Every component accepts `className`, merged last through `cn()`. For React Aria render-prop classNames use `composeRenderProps(className, (value) => cn(base, value))`.
5. Variants are declared with `cva`. Prefer compound components and explicit variants over boolean props (`<Card padding="none">`, `<AlertTitle>`), per the composition-patterns skill. Do not define components inside components.
6. State styling uses data attributes, not JS: `data-hovered`, `data-pressed`, `data-focus-visible`, `data-focused`, `data-selected`, `data-disabled`, `data-invalid`, `data-entering`, `data-exiting`, `data-expanded`, `data-placement`.
7. Accessibility is part of the type: icon-only controls require `aria-label` (see `IconButton`); form controls take a `label` or are composed with `<Label>`; landmarks and `aria-current` where they apply (Breadcrumbs is a `<nav aria-label>`); status messages use `role="status"`, blocking errors `role="alert"`. Touch targets are at least 24×24px. A control's accessible name contains its visible words (WCAG 2.5.3): name it from the visible text (`aria-labelledby`) rather than a different `aria-label`; a shortcut hint goes in `aria-keyshortcuts` and is drawn beside the control, and an avatar is drawn beside its button, not inside it (see `header-search.tsx`, `user-menu.tsx`).
8. Reuse before writing: `buttonVariants`, `controlStyles`, `fieldStyles`, `Label`, `Description`, `FieldError`, `FieldGroup`, `Card*`. Never hand-roll a second button or input style.
9. Text handling: flex children that hold text get `min-w-0`; long content truncates or wraps deliberately; numeric columns use `tabular-nums`; use `…` not `...`.
10. A short JSDoc line on each exported component saying what it is for and any non-obvious rule. No other comments unless the code would surprise a reader.
11. Collection wrappers resolve streamed children. A wrapper around a React Aria collection (Tabs, Breadcrumbs, Select, Menu, and any new one: ListBox, GridList, TagGroup, Tree, ComboBox, React Aria Table) calls `settleStreamedChildren(children)` from `@/components/ui/collection-children` at the top of its render, before the React Aria component. Without it, items written in a Server Component can be missing from the server HTML and hydration fails with React error 418. The reason is in that file's comment.
12. No new dependencies without asking. Everything allowed is already in `package.json`.

## 4. Pages and widgets

- Page scaffold: title row (`h1` left, Breadcrumbs right; breadcrumbs above the title on mobile), then a `space-y-5` stack of cards. Gutters `px-2 lg:px-6`.
- Pages are Server Components that export `metadata`; interactive parts are small client components.
- Every new route makes an explicit navigation choice in `src/config/navigation.ts`. Either add it to `navigation` (the sidebar and the ⌘K palette are both built from that tree, so one entry covers both), or add its path to `unlistedRoutes` in the same file with a comment giving the reason (a redirect, a tab of another page, a page reached only from a flow). A `page.tsx` that is in neither is a bug.
- Every widget that loads data designs all states: skeleton that mirrors the final layout, empty state with a next step, error state with Retry, and long content.
- Tables: TanStack Table v8 through the kit's `DataTable`; status as `Badge`; row actions as a menu with a named `IconButton`.
- Wide tables: wrap a `Table` in `TableContainer` and give it a `TableCaption`. While the table overflows, the container is a keyboard stop with a focus outline and a `region` named by the caption; a table that fits adds no tab stop. Do not add `tabIndex` to it by hand.
- Collection items (`Tab`, `Breadcrumb`, `SelectItem`, `MenuItem`) can be written in a Server Component. Keep them as plain JSX children of their wrapper, not behind your own component that fetches or suspends.
- Charts: Recharts inside a Card through the kit's chart wrapper, fixed height, horizontal dashed grid only, no axis lines, HTML legend, custom tooltip, at most two series, colours from chart tokens.
- Dates, numbers and currency go through `Intl` helpers in `src/lib/format.ts`.
- Dashboard widgets reuse `src/components/widgets/` (`WidgetCard`, `TableCard`, `KpiGrid`, `DonutBreakdown`, `ActivityCard`, `RankedList`, `Sparkline`, `FunnelBars`, `PeriodControl`, lazy charts). Read that folder before writing a widget; do not hand-roll loading, empty and error states again.
- Every horizontal scroller (`overflow-x-auto`) is also `relative`, so visually hidden children cannot make the page scroll sideways.
- Contrast: small text is at least 4.5:1 in both themes. `fg-subtle` is the lightest text colour (never `fg-disabled` for placeholders or inactive dates); white text sits only on `brand`, `success-solid` or `danger-solid`; text on `brand-100` uses `brand-strong`.

Use `src/config/locale.ts` for language and numeric conventions. Keep raw edits in the shared NumberField until validation. Always reject ambiguous amounts visibly and validate cross-field constraints before printing.

## 5. Before you say it is done

Run `npm run check` (typecheck, lint, formatting, unit tests and production build), then open the page in a browser at 375px and 1280px in both themes and try it with the keyboard. If you cannot run something, say exactly what was not verified.

## 6. Additional UI patterns

Use local equivalents for shadcn/ui-style requests. See src/components/examples/kit-showcase.tsx for working compositions. Check availability in older projects before importing.

- Search and input. Combobox from combobox accepts a label and options with string ids and labels. Slider supports one number or a range. Give each thumb an accessible name. NativeSelect uses native option children. Toggle and ToggleGroup live in toggle. Questionnaire accepts single, multiple or text questions and onComplete.
- Actions. ContextMenu provides a right-click action list and a visible trigger. Menubar is a toolbar of menus. NavigationMenu renders links. Drawer wraps the bottom Sheet and exposes DrawerTrigger, DrawerHeader, DrawerTitle, DrawerClose and DrawerBody. HoverCard is for noninteractive information, never essential actions.
- Presentation. AspectRatio, Typography, Item, Attachment, CodeBlock, DirectionProvider (direction.tsx), Message, MessageScroller, Bubble, Marker and Trace. Use kebab-case file names in src/components/ui. Trace displays public application events.
- Use the existing CommandPalette, OtpInput, EmptyState, AlertDialog, Menu, Sheet, Kbd and Sonner for their corresponding patterns. Do not install a second design system or overwrite local primitives.
