import { useContext } from 'react'
import { CartContext, type CartApi } from './cartApi'

export function useCart(): CartApi {
  const cart = useContext(CartContext)
  if (cart === null) throw new Error('useCart must be used inside a CartProvider')
  return cart
}
