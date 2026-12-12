import {
  MAX_CART_LINES,
  addLine,
  cartLineTotal,
  cartTotal,
  isCartValid,
  removeLine,
  toPlaceOrderLines,
  updateQuantity,
  type CartLine,
} from './cart'

function makeLine(overrides: Partial<CartLine> = {}): CartLine {
  return {
    productId: 'p1',
    unitId: 'u1',
    productName: 'Flour',
    unitName: 'kg',
    coefficient: '1',
    unitPrice: '10.00',
    quantity: '1',
    ...overrides,
  }
}

function makeLines(count: number): CartLine[] {
  return Array.from({ length: count }, (_, index) => makeLine({ productId: `p${index}` }))
}

describe('addLine', () => {
  it('should append a new line when product and unit are not in the cart', () => {
    const result = addLine([makeLine()], makeLine({ productId: 'p2', quantity: '2' }))
    expect(result.ok && result.lines.map((line) => line.productId)).toEqual(['p1', 'p2'])
  })

  it('should merge quantities when product and unit match', () => {
    const result = addLine([makeLine({ quantity: '1.5' })], makeLine({ quantity: '2.25' }))
    expect(result).toEqual({ ok: true, lines: [makeLine({ quantity: '3.75' })] })
  })

  it('should not merge when the unit differs', () => {
    const result = addLine([makeLine()], makeLine({ unitId: 'u2' }))
    expect(result.ok && result.lines).toHaveLength(2)
  })

  it('should reject with maxIntegerDigits when the merged quantity overflows', () => {
    const result = addLine([makeLine({ quantity: '999999999' })], makeLine({ quantity: '1' }))
    expect(result).toEqual({ ok: false, reason: 'maxIntegerDigits' })
  })

  it('should merge exactly when sums keep three decimals', () => {
    const result = addLine([makeLine({ quantity: '0.001' })], makeLine({ quantity: '0.002' }))
    expect(result).toEqual({ ok: true, lines: [makeLine({ quantity: '0.003' })] })
  })

  it('should reject a new line with cartFull when the cart has the maximum lines', () => {
    const result = addLine(makeLines(MAX_CART_LINES), makeLine({ productId: 'extra' }))
    expect(result).toEqual({ ok: false, reason: 'cartFull' })
  })

  it('should still merge into an existing line when the cart is full', () => {
    const result = addLine(makeLines(MAX_CART_LINES), makeLine({ productId: 'p0', quantity: '2' }))
    expect(result.ok && result.lines[0]?.quantity).toBe('3')
  })

  it('should reject a new line with the quantity error when the quantity is invalid', () => {
    expect(addLine([], makeLine({ quantity: '0' }))).toEqual({ ok: false, reason: 'mustBePositive' })
  })

  it('should reject a merge when the existing line holds an invalid quantity', () => {
    expect(addLine([makeLine({ quantity: 'abc' })], makeLine())).toEqual({ ok: false, reason: 'useNumber' })
  })
})

describe('updateQuantity', () => {
  it('should store the raw text on the matching line only', () => {
    const lines = [makeLine(), makeLine({ productId: 'p2' })]
    const updated = updateQuantity(lines, 'p1', 'u1', '1.2345')
    expect(updated.map((line) => line.quantity)).toEqual(['1.2345', '1'])
  })
})

describe('removeLine', () => {
  it('should remove only the line matching product and unit', () => {
    const lines = [makeLine(), makeLine({ unitId: 'u2' })]
    expect(removeLine(lines, 'p1', 'u1')).toEqual([makeLine({ unitId: 'u2' })])
  })
})

describe('cartLineTotal and cartTotal', () => {
  it('should multiply quantity by unit price with half-up rounding', () => {
    expect(cartLineTotal(makeLine({ quantity: '2.5', unitPrice: '0.005' }))).toBe('0.01')
  })

  it('should return 0.00 for a line with an invalid quantity', () => {
    expect(cartLineTotal(makeLine({ quantity: 'abc' }))).toBe('0.00')
  })

  it('should sum rounded line totals', () => {
    const lines = [makeLine({ quantity: '2', unitPrice: '10.10' }), makeLine({ productId: 'p2', quantity: '1.5', unitPrice: '3.33' })]
    expect(cartTotal(lines)).toBe('25.20')
  })

  it('should return 0.00 when the cart is empty', () => {
    expect(cartTotal([])).toBe('0.00')
  })
})

describe('isCartValid', () => {
  it('should be true when the cart has lines and all quantities are valid', () => {
    expect(isCartValid([makeLine()])).toBe(true)
  })

  it('should be false when any quantity is invalid', () => {
    expect(isCartValid([makeLine(), makeLine({ productId: 'p2', quantity: '' })])).toBe(false)
  })

  it('should be false when the cart is empty', () => {
    expect(isCartValid([])).toBe(false)
  })
})

describe('toPlaceOrderLines', () => {
  it('should map to ids and normalised quantity only', () => {
    expect(toPlaceOrderLines([makeLine({ quantity: '02.50' })])).toEqual([{ productId: 'p1', unitId: 'u1', quantity: '2.5' }])
  })

  it('should throw when a quantity is invalid', () => {
    expect(() => toPlaceOrderLines([makeLine({ quantity: 'x' })])).toThrow('useNumber')
  })
})
