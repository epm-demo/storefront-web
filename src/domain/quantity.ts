import Big from 'big.js'

export type QuantityError = 'enterQuantity' | 'useNumber' | 'maxDecimals' | 'maxIntegerDigits' | 'mustBePositive'

export type QuantityResult = { ok: true; value: string } | { ok: false; error: QuantityError }

const DECIMAL_NUMBER = /^\d+(\.\d+)?$/
const MAX_INTEGER_DIGITS = 9
const MAX_FRACTION_DIGITS = 3

function fail(error: QuantityError): QuantityResult {
  return { ok: false, error }
}

export function validateQuantity(text: string): QuantityResult {
  const trimmed = text.trim()
  if (trimmed === '') return fail('enterQuantity')
  if (!DECIMAL_NUMBER.test(trimmed)) return fail('useNumber')

  const [integerPart = '', fractionPart = ''] = trimmed.split('.')
  if (fractionPart.length > MAX_FRACTION_DIGITS) return fail('maxDecimals')
  if (integerPart.replace(/^0+/, '').length > MAX_INTEGER_DIGITS) return fail('maxIntegerDigits')

  const value = new Big(trimmed)
  if (value.lte(0)) return fail('mustBePositive')
  return { ok: true, value: value.toFixed() }
}
