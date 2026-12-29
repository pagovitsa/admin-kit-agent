import { expect, test } from 'vitest'

import { searchText } from '@/lib/search-text'

test('Greek labels match decomposed accents, capitals and both forms of sigma', () => {
  for (const [label, query] of [
    ['Απόθεμα', 'ΑΠΟΘΕΜΑ'],
    ['Επιστροφές', 'επιστροφεσ'],
    ['Παραγγελίες'.normalize('NFD'), 'ΠΑΡΑΓΓΕΛΙΕΣ'],
  ] as const) {
    expect(searchText(label, 'el-GR')).toBe(searchText(query, 'el-GR'))
  }
  expect(searchText('Café', 'en-US')).toBe('café')
})
