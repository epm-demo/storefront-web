import type { CartLine } from './cart'
import { CART_STORAGE_KEY, clearCart, loadCart, saveCart } from './cartStorage'

const line: CartLine = {
  productId: 'p1',
  unitId: 'u1',
  productName: 'Flour',
  unitName: 'kg',
  coefficient: '1',
  unitPrice: '10.00',
  quantity: '2',
}

beforeEach(() => localStorage.clear())

describe('loadCart', () => {
  it('should return an empty array when nothing is stored', () => {
    expect(loadCart()).toEqual([])
  })

  it('should return the saved lines when saved earlier', () => {
    saveCart([line], localStorage)
    expect(loadCart(localStorage)).toEqual([line])
  })

  it('should return an empty array when the data is not valid JSON', () => {
    localStorage.setItem(CART_STORAGE_KEY, '{oops')
    expect(loadCart()).toEqual([])
  })

  it.each([['{"a":1}'], ['[1]'], ['[{"productId":"p1"}]'], ['[{"productId":1,"unitId":"u"}]'], ['null']])(
    'should return an empty array when the shape is wrong: %s',
    (raw) => {
      localStorage.setItem(CART_STORAGE_KEY, raw)
      expect(loadCart()).toEqual([])
    },
  )

  it('should return an empty array when more than 100 lines are stored', () => {
    saveCart(Array.from({ length: 101 }, () => line))
    expect(loadCart()).toEqual([])
  })
})

describe('clearCart', () => {
  it('should remove the stored cart', () => {
    saveCart([line])
    clearCart()
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
  })
})
