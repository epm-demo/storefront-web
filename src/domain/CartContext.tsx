import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { addLine, cartTotal, isCartValid, removeLine, updateQuantity, type CartLine } from './cart'
import { CartContext, type CartApi } from './cartApi'
import { clearCart, loadCart, saveCart } from './cartStorage'

type CartProviderProps = { children: ReactNode; storage?: Storage }

export function CartProvider({ children, storage = localStorage }: CartProviderProps) {
  const [lines, setLines] = useState<CartLine[]>(() => loadCart(storage))

  useEffect(() => {
    if (lines.length === 0) clearCart(storage)
    else saveCart(lines, storage)
  }, [lines, storage])

  const api = useMemo<CartApi>(
    () => ({
      lines,
      lineCount: lines.length,
      total: cartTotal(lines),
      isValid: isCartValid(lines),
      add: (line) => {
        const result = addLine(lines, line)
        if (result.ok) setLines(result.lines)
        return result
      },
      update: (productId, unitId, quantity) => setLines((current) => updateQuantity(current, productId, unitId, quantity)),
      remove: (productId, unitId) => setLines((current) => removeLine(current, productId, unitId)),
      clear: () => setLines([]),
    }),
    [lines],
  )

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>
}
