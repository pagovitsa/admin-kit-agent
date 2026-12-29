/** Normalize only search comparisons. Preserve the original label and destination. */
export function searchText(text: string, locale: string) {
  const lower = text.toLocaleLowerCase(locale)
  if (locale.split('-')[0] !== 'el') return lower
  return lower.normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ς', 'σ')
}
