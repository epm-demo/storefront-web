import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import type { CartLine } from './cart'
import { CartProvider } from './CartContext'
import { CART_STORAGE_KEY, saveCart } from './cartStorage'
import { useCart } from './useCart'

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

function renderCart() {
  const wrapper = ({ children }: { children: ReactNode }) => <CartProvider storage={localStorage}>{children}</CartProvider>
  return renderHook(() => useCart(), { wrapper })
}

describe('useCart', () => {
  it('should throw when used outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => renderHook(() => useCart())).toThrow('CartProvider')
  })

  it('should start from the stored cart', () => {
    saveCart([line], localStorage)
    const { result } = renderCart()
    expect(result.current.lineCount).toBe(1)
    expect(result.current.total).toBe('20.00')
  })

  it('should add, persist, update and remove lines', () => {
    const { result } = renderCart()
    act(() => {
      result.current.add(line)
    })
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '[]')).toHaveLength(1)
    act(() => result.current.update('p1', 'u1', 'abc'))
    expect(result.current.isValid).toBe(false)
    act(() => result.current.remove('p1', 'u1'))
    expect(result.current.lineCount).toBe(0)
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
  })

  it('should clear the cart and storage', () => {
    saveCart([line], localStorage)
    const { result } = renderCart()
    act(() => result.current.clear())
    expect(result.current.lines).toEqual([])
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
  })
})
