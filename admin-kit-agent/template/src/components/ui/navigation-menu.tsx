import Link from 'next/link'
export function NavigationMenu({
  className,
  label,
  items,
  current,
}: {
  className?: string
  label: string
  items: { href: string; label: string }[]
  current?: string
}) {
  return (
    <nav className={className} aria-label={label}>
      <ul className="flex flex-wrap gap-1">
        {items.map(({ label, href }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={current === href ? 'page' : undefined}
              className="block rounded-lg px-3 py-2 text-sm text-fg-muted hover:bg-muted focus-visible:ring-4 aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-fg"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
