export interface PlacedOrderSnapshot {
  orderId: string
  lineCount: number
  total: string
}

export function isPlacedOrderSnapshot(value: unknown): value is PlacedOrderSnapshot {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.orderId === 'string' &&
    candidate.orderId !== '' &&
    typeof candidate.lineCount === 'number' &&
    typeof candidate.total === 'string'
  )
}
