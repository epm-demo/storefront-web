import { formatMoney, lineTotal, sumMoney } from './money'

describe('lineTotal', () => {
  it('should round half up when the product ends in a tie', () => {
    expect(lineTotal('1', '0.125')).toBe('0.13')
    expect(lineTotal('2.5', '0.005')).toBe('0.01')
  })

  it('should keep exact two decimals when quantity has three decimals and price two', () => {
    expect(lineTotal('1.333', '12.50')).toBe('16.66')
    expect(lineTotal('0.001', '12.50')).toBe('0.01')
  })

  it('should return two decimals when the product is whole', () => {
    expect(lineTotal('3', '4')).toBe('12.00')
  })
})

describe('sumMoney', () => {
  it('should add values exactly without float drift', () => {
    expect(sumMoney(['0.10', '0.20'])).toBe('0.30')
  })

  it('should return 0.00 when there are no values', () => {
    expect(sumMoney([])).toBe('0.00')
  })
})

describe('formatMoney', () => {
  it.each([
    ['0', '0.00'],
    ['999', '999.00'],
    ['1000', '1,000.00'],
    ['1234567.5', '1,234,567.50'],
    ['81720', '81,720.00'],
    ['0.125', '0.13'],
    ['-1234.5', '-1,234.50'],
  ])('should format %s as %s when grouping thousands', (input, expected) => {
    expect(formatMoney(input)).toBe(expected)
  })
})
