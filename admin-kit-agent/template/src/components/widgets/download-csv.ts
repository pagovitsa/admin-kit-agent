export type CsvCell = string | number

export type CsvRows = ReadonlyArray<ReadonlyArray<CsvCell>>

const NEEDS_QUOTES = /[",\n]/

function escapeCell(cell: CsvCell): string {
  const text = String(cell)
  return NEEDS_QUOTES.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** Saves rows as a CSV file from the browser. The first row is the header. */
export function downloadCsv(filename: string, rows: CsvRows): void {
  const csv = rows.map((row) => row.map(escapeCell).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
