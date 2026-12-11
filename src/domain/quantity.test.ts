import { validateQuantity } from './quantity'

describe('validateQuantity', () => {
  it('should return enterQuantity when input is empty or blank', () => {
    expect(validateQuantity('')).toEqual({ ok: false, error: 'enterQuantity' })
    expect(validateQuantity('   ')).toEqual({ ok: false, error: 'enterQuantity' })
  })

  it.each(['abc', '-1', '1e3', '1,5', '.5', '5.', '1 2'])('should return useNumber when input is %j', (input) => {
    expect(validateQuantity(input)).toEqual({ ok: false, error: 'useNumber' })
  })

  it('should return maxDecimals when there are more than three decimals', () => {
    expect(validateQuantity('1.2345')).toEqual({ ok: false, error: 'maxDecimals' })
  })

  it('should return maxIntegerDigits when there are more than nine integer digits', () => {
    expect(validateQuantity('1000000000')).toEqual({ ok: false, error: 'maxIntegerDigits' })
  })

  it('should return mustBePositive when the value is zero', () => {
    expect(validateQuantity('0')).toEqual({ ok: false, error: 'mustBePositive' })
    expect(validateQuantity('0.000')).toEqual({ ok: false, error: 'mustBePositive' })
  })

  it('should accept the boundary values', () => {
    expect(validateQuantity('999999999.999')).toEqual({ ok: true, value: '999999999.999' })
    expect(validateQuantity('0.001')).toEqual({ ok: true, value: '0.001' })
  })

  it('should trim whitespace when the input is otherwise valid', () => {
    expect(validateQuantity('  2.5  ')).toEqual({ ok: true, value: '2.5' })
  })

  it('should normalise leading zeros and return a string matching the API pattern', () => {
    const result = validateQuantity('007.50')
    expect(result).toEqual({ ok: true, value: '7.5' })
    expect(result.ok && /^(?!0+(\.0+)?$)\d{1,9}(\.\d{1,3})?$/.test(result.value)).toBe(true)
  })
})
