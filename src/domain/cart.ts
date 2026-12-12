import Big from 'big.js'
import { lineTotal, sumMoney } from './money'
import { validateQuantity, type QuantityError } from './quantity'

export type CartLine = {
  productId: string
  unitId: string
  productName: string
  unitName: string
  coefficient: string
  unitPrice: string
  quantity: string
}

export type PlaceOrderLine = { productId: string; unitId: string; quantity: string }

export type AddLineResult = { ok: true; lines: CartLine[] } | { ok: false; reason: 'cartFull' | QuantityError }

export const MAX_CART_LINES = 100

function isSameLine(line: CartLine, productId: string, unitId: string): boolean {
  return line.productId === productId && line.unitId === unitId
}

function mergeQuantities(existing: string, added: string): AddLineResult | string {
  const existingResult = validateQuantity(existing)
  if (!existingResult.ok) return { ok: false, reason: existingResult.error }
  const addedResult = validateQuantity(added)
  if (!addedResult.ok) return { ok: false, reason: addedResult.error }
  const merged = validateQuantity(new Big(existingResult.value).plus(addedResult.value).toFixed())
  return merged.ok ? merged.value : { ok: false, reason: merged.error }
}

export function addLine(lines: CartLine[], line: CartLine): AddLineResult {
  const existing = lines.find((candidate) => isSameLine(candidate, line.productId, line.unitId))
  if (existing) {
    const merged = mergeQuantities(existing.quantity, line.quantity)
    if (typeof merged !== 'string') return merged
    return { ok: true, lines: lines.map((candidate) => (candidate === existing ? { ...candidate, quantity: merged } : candidate)) }
  }
  if (lines.length >= MAX_CART_LINES) return { ok: false, reason: 'cartFull' }
  const quantity = validateQuantity(line.quantity)
  if (!quantity.ok) return { ok: false, reason: quantity.error }
  return { ok: true, lines: [...lines, { ...line, quantity: quantity.value }] }
}

export function updateQuantity(lines: CartLine[], productId: string, unitId: string, quantity: string): CartLine[] {
  return lines.map((line) => (isSameLine(line, productId, unitId) ? { ...line, quantity } : line))
}

export function removeLine(lines: CartLine[], productId: string, unitId: string): CartLine[] {
  return lines.filter((line) => !isSameLine(line, productId, unitId))
}

export function cartLineTotal(line: CartLine): string {
  const quantity = validateQuantity(line.quantity)
  return lineTotal(quantity.ok ? quantity.value : '0', line.unitPrice)
}

export function cartTotal(lines: CartLine[]): string {
  return sumMoney(lines.map(cartLineTotal))
}

export function isCartValid(lines: CartLine[]): boolean {
  return lines.length > 0 && lines.every((line) => validateQuantity(line.quantity).ok)
}

export function toPlaceOrderLines(lines: CartLine[]): PlaceOrderLine[] {
  return lines.map(({ productId, unitId, quantity }) => {
    const validated = validateQuantity(quantity)
    if (!validated.ok) throw new Error(`Invalid quantity for product ${productId}: ${validated.error}`)
    return { productId, unitId, quantity: validated.value }
  })
}
