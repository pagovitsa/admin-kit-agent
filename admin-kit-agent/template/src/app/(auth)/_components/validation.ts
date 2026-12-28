import type { ValidationResult } from 'react-aria-components'

export const MIN_PASSWORD_LENGTH = 8

/** Message for an email field: says what is missing or what a valid address looks like. */
export function emailError({ validationDetails }: ValidationResult): string {
  return validationDetails.valueMissing
    ? 'Enter your email address.'
    : 'Enter a full email address, like name@company.test.'
}

/** Builds the message for a required field, falling back to the field's own validation errors. */
export function requiredError(missing: string) {
  return ({ validationDetails, validationErrors }: ValidationResult): string =>
    validationDetails.valueMissing ? missing : validationErrors.join(' ')
}
