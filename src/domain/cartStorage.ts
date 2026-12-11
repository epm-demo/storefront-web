import { MAX_CART_LINES, type CartLine } from './cart'

export const CART_STORAGE_KEY = 'larder.cart.v1'

const CART_LINE_FIELDS: (keyof CartLine)[] = ['productId', 'unitId', 'productName', 'unitName', 'coefficient', 'unitPrice', 'quantity']

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return CART_LINE_FIELDS.every((field) => typeof record[field] === 'string')
}

function isCartLines(value: unknown): value is CartLine[] {
  return Array.isArray(value) && value.length <= MAX_CART_LINES && value.every(isCartLine)
}

export function loadCart(storage: Storage = localStorage): CartLine[] {
  const raw = storage.getItem(CART_STORAGE_KEY)
  if (raw === null) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    return isCartLines(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveCart(lines: CartLine[], storage: Storage = localStorage): void {
  storage.setItem(CART_STORAGE_KEY, JSON.stringify(lines))
}

export function clearCart(storage: Storage = localStorage): void {
  storage.removeItem(CART_STORAGE_KEY)
}
