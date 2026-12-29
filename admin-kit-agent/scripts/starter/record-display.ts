import { searchText } from '@/lib/search-text'
import { localeConfig } from '@/config/locale'

// Display numbers without changing the table accessor or coercing identifiers.
const greekNumber = new Intl.NumberFormat('el-GR', { maximumSignificantDigits: 17 })
const greekPlain = new Intl.NumberFormat('el-GR', {
  useGrouping: false,
  maximumSignificantDigits: 17,
})

export function recordText(value: unknown, locale = localeConfig.displayLocale): string {
  return typeof value === 'number' && locale === 'el-GR' ? greekNumber.format(value) : String(value)
}

export function recordMatches(
  value: unknown,
  query: string,
  locale = localeConfig.displayLocale,
): boolean {
  const term = query.trim()
  if (typeof value === 'number' && locale === 'el-GR') {
    // Search representations only. Never reinterpret or round the underlying value.
    return (
      greekNumber.format(value).includes(term) ||
      greekPlain.format(value).includes(term) ||
      String(value).includes(term)
    )
  }
  return searchText(String(value), locale).includes(searchText(term, locale))
}
