import { Link } from 'react-router-dom'

const SHORT_ID_LENGTH = 8

function toShortOrderId(orderId: string): string {
  return orderId.slice(0, SHORT_ID_LENGTH)
}

interface ShortOrderIdProps {
  orderId: string
  to?: string
}

export function ShortOrderId({ orderId, to }: ShortOrderIdProps) {
  const text = `#${toShortOrderId(orderId)}`
  if (to === undefined) return <span title={orderId}>{text}</span>
  return (
    <Link to={to} title={orderId}>
      {text}
    </Link>
  )
}
