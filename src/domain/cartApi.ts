import { createContext } from 'react'
import type { AddLineResult, CartLine } from './cart'

export type CartApi = {
  lines: CartLine[]
  lineCount: number
  total: string
  isValid: boolean
  add: (line: CartLine) => AddLineResult
  update: (productId: string, unitId: string, quantity: string) => void
  remove: (productId: string, unitId: string) => void
  clear: () => void
}

export const CartContext = createContext<CartApi | null>(null)
