import { useEffect, useState } from 'react'
import type { Product } from '../../api/requests'
import { lineTotal } from '../../domain/money'
import { validateQuantity, type QuantityError } from '../../domain/quantity'
import { useCart } from '../../domain/useCart'

type AddFailure = QuantityError | 'cartFull'

const DEFAULT_QUANTITY = '1'

export function useBuyForm(product: Product, confirmationMs?: number) {
  const cart = useCart()
  const [selectedUnitId, setSelectedUnitId] = useState(product.units[0]?.unitId)
  const [quantity, setQuantity] = useState(DEFAULT_QUANTITY)
  const [failure, setFailure] = useState<AddFailure>()
  const [isAdded, setIsAdded] = useState(false)

  useEffect(() => {
    if (!isAdded || confirmationMs === undefined) return undefined
    const timer = setTimeout(() => setIsAdded(false), confirmationMs)
    return () => clearTimeout(timer)
  }, [isAdded, confirmationMs])

  const unit = product.units.find((candidate) => candidate.unitId === selectedUnitId) ?? product.units[0]
  const validation = validateQuantity(quantity)
  const isCartFull = failure === 'cartFull'
  const failureError = failure !== undefined && failure !== 'cartFull' ? failure : undefined
  const quantityError = failureError ?? (validation.ok ? undefined : validation.error)

  function clearOutcome() {
    setFailure(undefined)
    setIsAdded(false)
  }

  function selectUnit(unitId: string) {
    setSelectedUnitId(unitId)
    clearOutcome()
  }

  function changeQuantity(text: string) {
    setQuantity(text)
    clearOutcome()
  }

  function add() {
    if (unit === undefined || !validation.ok) return
    const result = cart.add({
      productId: product.id,
      unitId: unit.unitId,
      productName: product.name,
      unitName: unit.name,
      coefficient: unit.coefficient,
      unitPrice: unit.unitPrice,
      quantity: validation.value,
    })
    setFailure(result.ok ? undefined : result.reason)
    setIsAdded(result.ok)
  }

  return {
    unit,
    quantity,
    quantityError,
    isCartFull,
    isAdded,
    canAdd: unit !== undefined && validation.ok && !isCartFull,
    lineTotal: unit !== undefined && validation.ok ? lineTotal(validation.value, unit.unitPrice) : undefined,
    selectUnit,
    changeQuantity,
    add,
  }
}
