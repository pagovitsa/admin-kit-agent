// @vitest-environment happy-dom
import { act, type ReactElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { NumberField } from '@/components/ui/number-field'

let root: Root | null = null
let host: HTMLElement | null = null

beforeAll(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
})

function mount(element: ReactElement): HTMLElement {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(element))
  return host
}

const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set

/** What the browser does when a person replaces the field's text: set the value, fire `input`. */
function enter(input: HTMLInputElement, text: string, inputType = 'insertFromPaste') {
  act(() => {
    input.focus()
    setValue?.call(input, text)
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType, data: null }))
  })
}

function setup(onSubmit: (value: FormDataEntryValue | null) => void) {
  const container = mount(
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(new FormData(event.currentTarget).get('price'))
      }}
    >
      <NumberField
        label="Price"
        name="price"
        defaultValue={96}
        minValue={0}
        formatOptions={{ style: 'currency', currency: 'USD' }}
      />
      <button type="submit">Save</button>
    </form>,
  )
  const form = container.querySelector('form')
  const input = container.querySelector<HTMLInputElement>('input[type="text"]')
  if (!form || !input) throw new Error('form did not render')
  return { container, form, input }
}

describe('NumberField inside a form', () => {
  it('K1: commits a Greek decimal on blur and submits that number', () => {
    const onSubmit = vi.fn()
    const { form, input } = setup(onSubmit)
    enter(input, '12,50')
    act(() => input.blur())
    expect(input.value).toBe('$12.50')
    act(() => form.requestSubmit())
    expect(onSubmit).toHaveBeenCalledWith('12.5')
  })

  it('does not submit the previous value while the text is refused', () => {
    const onSubmit = vi.fn()
    const { container, form, input } = setup(onSubmit)
    enter(input, '1,234')
    expect(input.validity.valid).toBe(false)
    expect(input.validationMessage).toContain('could mean 1234 or 1.234')

    act(() => form.requestSubmit())

    expect(onSubmit).not.toHaveBeenCalled()
    expect(input.value).toBe('1,234')
    expect(document.activeElement).toBe(input)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(container.querySelector('[slot="errorMessage"]')?.textContent).toContain(
      'could mean 1234 or 1.234',
    )
  })

  it('shows the reason on blur, keeps the old value, and submits again once corrected', () => {
    const onSubmit = vi.fn()
    const { container, form, input } = setup(onSubmit)
    enter(input, 'abc')
    act(() => input.blur())
    expect(input.value).toBe('abc')
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('is not a number')
    expect(container.querySelector<HTMLInputElement>('input[name="price"]')?.value).toBe('96')
    act(() => form.requestSubmit())
    expect(onSubmit).not.toHaveBeenCalled()

    enter(input, '1.234,56')
    expect(input.validity.valid).toBe(true)
    act(() => form.requestSubmit())
    expect(onSubmit).toHaveBeenCalledWith('1234.56')
  })

  it('reports an invalid draft before blur, so the invoice cannot print a stale value', () => {
    const onInputError = vi.fn()
    const container = mount(
      <NumberField
        label="Unit price"
        defaultValue={96}
        formatOptions={{ style: 'currency', currency: 'USD' }}
        onInputError={onInputError}
      />,
    )
    const input = container.querySelector<HTMLInputElement>('input[type="text"]')
    if (!input) throw new Error('Missing number input')
    enter(input, '+')
    expect(onInputError).toHaveBeenLastCalledWith(expect.objectContaining({ code: 'invalid' }))
    expect(document.activeElement).toBe(input)
    enter(input, '12,50')
    expect(onInputError).toHaveBeenLastCalledWith(null)
    act(() => input.blur())
    expect(input.value).toBe('$12.50')
  })

  it('Escape drops the refused text and makes the form submittable again', () => {
    const onSubmit = vi.fn()
    const { form, input } = setup(onSubmit)
    enter(input, '1.234')
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(input.value).toBe('$96.00')
    expect(input.validity.valid).toBe(true)
    act(() => form.requestSubmit())
    expect(onSubmit).toHaveBeenCalledWith('96')
  })
})
