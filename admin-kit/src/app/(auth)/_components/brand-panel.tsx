import { ChartNoAxesColumn, ShieldCheck, UsersRound, type LucideIcon } from 'lucide-react'

import { LogoMark } from '@/components/shell/logo'

const highlights: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: ChartNoAxesColumn,
    title: 'Every number in one place',
    text: 'Orders, revenue and stock on dashboards your whole team can read.',
  },
  {
    icon: UsersRound,
    title: 'Built for working together',
    text: 'Roles, shared views and a clear record of who changed what.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe by default',
    text: 'Two-step verification and session controls on every plan.',
  },
]

const previewBars = ['h-8', 'h-12', 'h-10', 'h-16', 'h-14', 'h-20', 'h-24'] as const

/** Right-hand side of the auth layout from `lg` up: product pitch and a decorative chart, all from tokens. */
export function BrandPanel() {
  return (
    <aside aria-label="About Admin Kit" className="hidden min-w-0 p-4 lg:block">
      <div className="flex h-full flex-col justify-center gap-10 rounded-2xl hairline border-line-panel bg-canvas p-10 xl:p-14">
        <div className="max-w-md">
          <LogoMark className="size-10" />
          <p className="mt-6 text-[28px] leading-9 font-semibold tracking-[-0.4px] text-balance text-fg">
            Run the whole operation from one calm workspace.
          </p>
          <p className="mt-3 text-sm leading-5 text-pretty text-fg-subtle">
            Admin Kit gives your team the dashboards, tables and forms it needs, without the
            clutter.
          </p>
        </div>
        <ul className="max-w-md space-y-5">
          {highlights.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-tone-brand-bg text-tone-brand-fg"
              >
                <Icon strokeWidth={1.5} className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm leading-5 font-semibold text-fg">{title}</p>
                <p className="mt-0.5 text-sm leading-5 text-pretty text-fg-subtle">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="max-w-md rounded-xl hairline border-line bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="h-2.5 w-24 rounded-full bg-muted-strong" />
            <span className="h-5 w-14 rounded-full bg-tone-success-bg" />
          </div>
          <div className="mt-5 flex items-end gap-2">
            {previewBars.map((height, index) => (
              <span
                key={index}
                className={`flex-1 rounded-md ${height} ${index === previewBars.length - 1 ? 'bg-brand' : 'bg-brand-200'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}
