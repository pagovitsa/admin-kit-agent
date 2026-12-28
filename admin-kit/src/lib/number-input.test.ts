import { describe, expect, it } from 'vitest'

import {
  getSeparators,
  hasNumberSeparator,
  parseNumberInput,
  toLocaleNumberText,
  type NumberInputOptions,
  type NumberInputResult,
} from './number-input'

const BOTH: NumberInputOptions = { inputLocales: ['en-US', 'el-GR'], displayLocale: 'en-US' }
const MONEY: NumberInputOptions = {
  ...BOTH,
  minValue: 0,
  formatOptions: { style: 'currency', currency: 'USD' },
}

function valueOf(result: NumberInputResult): number | string {
  if (result.status === 'valid') return result.value
  return result.status === 'invalid' ? result.error.code : 'empty'
}

function read(raw: string, options: NumberInputOptions = BOTH): number | string {
  return valueOf(parseNumberInput(raw, options))
}

describe('parseNumberInput with English and Greek conventions', () => {
  it.each([
    ['12,50', 12.5],
    ['12.50', 12.5],
    ['1.234,56', 1234.56],
    ['1,234.56', 1234.56],
    ['0,01', 0.01],
    ['0.01', 0.01],
    ['100', 100],
    ['100,00', 100],
    ['100.00', 100],
    ['1.234.567,89', 1234567.89],
    ['1,234,567.89', 1234567.89],
    ['1.234.567', 1234567],
    ['1,234,567', 1234567],
    ['0,125', 0.125],
    ['0.125', 0.125],
    ['1234,567', 1234.567],
    ['12,5', 12.5],
    [',5', 0.5],
    ['12,', 12],
    ['007', 7],
    ['  42  ', 42],
  ])('reads %s as %d', (raw, expected) => {
    expect(read(raw)).toBe(expected)
  })

  it('K1: a Greek decimal comma is never read as a thousands separator', () => {
    expect(read('12,50', MONEY)).toBe(12.5)
    expect(read('12,50', MONEY)).not.toBe(1250)
    expect(read('$12,50', MONEY)).toBe(12.5)
  })

  it.each(['1,234', '1.234', '12,345', '999.999', '$1,234'])(
    'refuses %s because the two conventions read it a thousandfold apart',
    (raw) => {
      const result = parseNumberInput(raw, MONEY)
      expect(valueOf(result)).toBe('ambiguous')
      expect(result.status === 'invalid' && result.error.message).toContain('without a separator')
    },
  )

  it.each([
    ['abc', 'invalid'],
    ['12a', 'invalid'],
    ['1 234', 'invalid'],
    ['€12', 'invalid'],
    ['12%', 'invalid'],
    ['-', 'invalid'],
    ['--5', 'invalid'],
    ['+', 'invalid'],
    ['+$', 'invalid'],
    ['USD 12.50 USD', 'invalid'],
    ['12$USD', 'invalid'],
    ['12,34,56', 'grouping'],
    ['1,23,456.7', 'grouping'],
    ['1.2.3', 'grouping'],
    ['1,234.56.7', 'grouping'],
    ['1,234,56', 'grouping'],
    ['0,123,456', 'grouping'],
    ['12345678901234567890', 'tooLong'],
  ])('refuses %s as %s', (raw, code) => {
    expect(read(raw)).toBe(code)
  })

  it('treats empty text and a lone symbol as empty, not as zero', () => {
    expect(read('')).toBe('empty')
    expect(read('   ')).toBe('empty')
    expect(read('$', MONEY)).toBe('empty')
  })

  it('reads negatives where the field allows them and refuses them where it does not', () => {
    expect(read('-12,50')).toBe(-12.5)
    expect(read('\u22121.234,56')).toBe(-1234.56)
    expect(read('-$5.00', { ...MONEY, minValue: undefined })).toBe(-5)
    expect(read('-0')).toBe(0)
    const refused = parseNumberInput('-12,50', MONEY)
    expect(valueOf(refused)).toBe('range')
    expect(refused.status === 'invalid' && refused.error.message).toBe('Enter $0.00 or more.')
  })

  it('never clamps, snaps or rounds: a value outside the field is refused', () => {
    const percent: NumberInputOptions = {
      ...BOTH,
      minValue: 0,
      maxValue: 1,
      step: 0.001,
      formatOptions: { style: 'percent', maximumFractionDigits: 1 },
    }
    expect(read('12,5', percent)).toBe(0.125)
    expect(read('12.5%', percent)).toBe(0.125)
    expect(read('20,3', percent)).toBe(0.203)
    expect(read('150', percent)).toBe('range')
    expect(read('12,55', percent)).toBe('precision')
    expect(read('12.5051', MONEY)).toBe('precision')
    expect(read('12.505', MONEY)).toBe('ambiguous')
    expect(read('2,5', { ...BOTH, minValue: 0, step: 1 })).toBe('step')
    expect(read('12', { ...percent, step: 0.05 })).toBe('step')
    expect(read('15', { ...percent, step: 0.05 })).toBe(0.15)
    expect(read('0,3', { ...BOTH, step: 0.1 })).toBe(0.3)
  })

  it('ignores the field’s own symbols, in either position', () => {
    expect(read('USD 1,234.56', MONEY)).toBe(1234.56)
    expect(read('USD 12,50', MONEY)).toBe(12.5)
    const euro: NumberInputOptions = {
      ...BOTH,
      formatOptions: { style: 'currency', currency: 'EUR' },
    }
    expect(read('1.234,56 €', euro)).toBe(1234.56)
    expect(read('€1,234.56', euro)).toBe(1234.56)
    const weight: NumberInputOptions = {
      ...BOTH,
      formatOptions: { style: 'unit', unit: 'kilogram' },
    }
    expect(read('2,4 kg', weight)).toBe(2.4)
  })

  it('gives the canonical text that the field can format', () => {
    const result = parseNumberInput('1.234,50', BOTH)
    expect(result.status === 'valid' && result.canonical).toBe('1234.5')
    expect(toLocaleNumberText('1234.5', 'el-GR')).toBe('1234,5')
    expect(toLocaleNumberText('1234.5', 'en-US')).toBe('1234.5')
  })
})

describe('parseNumberInput with one convention', () => {
  const english: NumberInputOptions = { inputLocales: ['en-US'], displayLocale: 'en-US' }
  const greek: NumberInputOptions = { inputLocales: ['el-GR'], displayLocale: 'el-GR' }

  it('en-US only: a comma groups, so 12,50 is refused instead of becoming 1250', () => {
    expect(read('1,234', english)).toBe(1234)
    expect(read('1.234', english)).toBe(1.234)
    expect(read('12,50', english)).toBe('grouping')
    expect(read('1.234,56', english)).toBe('grouping')
  })

  it('el-GR only: a point groups and a comma is the decimal separator', () => {
    expect(read('1.234', greek)).toBe(1234)
    expect(read('1,234', greek)).toBe(1.234)
    expect(read('12,50', greek)).toBe(12.5)
    expect(read('12.50', greek)).toBe('grouping')
  })
})

describe('parseNumberInput on text the field formatted itself', () => {
  const display: NumberInputOptions = { ...BOTH, separators: 'display' }

  it('keeps the formatter’s meaning for separators the person did not write', () => {
    expect(read('1,501', display)).toBe(1501)
    expect(read('$4,80.00', { ...MONEY, separators: 'display' })).toBe(480)
    expect(read('1.234', display)).toBe(1.234)
    expect(read('1.501', { ...display, displayLocale: 'el-GR' })).toBe(1501)
  })

  it('still refuses what the display locale cannot read', () => {
    expect(read('1.2.3', display)).toBe('grouping')
    expect(read('12x', display)).toBe('invalid')
  })
})

describe('separator helpers', () => {
  it('knows each locale’s separators', () => {
    expect(getSeparators('en-US')).toEqual({ decimal: '.', group: ',' })
    expect(getSeparators('el-GR')).toEqual({ decimal: ',', group: '.' })
  })

  it('spots a separator in inserted text', () => {
    expect(hasNumberSeparator('12,5', ['en-US', 'el-GR'])).toBe(true)
    expect(hasNumberSeparator('125', ['en-US', 'el-GR'])).toBe(false)
  })
})

it.each(['1²', '①②', '₁₂', '𝟙𝟚', '1⁰', '12⅓'])('A3 rejects compatibility digits in %s', (text) => {
  expect(parseNumberInput(text, MONEY).status).toBe('invalid')
})
it('A3 preserves full-width ASCII and supported spacing', () => {
  expect(read('１２，５０', MONEY)).toBe(12.5)
  expect(read('USD\u00a012.50', MONEY)).toBe(12.5)
})

it.each(['12\u200e50', '12\u200f50', '１２\u2066５０\u2069', '1\u061c\u20672'])(
  'rejects embedded directional markers in %s',
  (text) => {
    expect(valueOf(parseNumberInput(text, MONEY))).toBe('invalid')
  },
)
it('keeps directional markers around a complete value', () => {
  expect(read('\u2066$12.50\u2069', MONEY)).toBe(12.5)
})
