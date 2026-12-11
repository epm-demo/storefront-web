import { messages } from '../../messages'

interface QuantityFieldProps {
  value: string
  onChange: (text: string) => void
  isInvalid: boolean
  describedBy: string
  large?: boolean
}

export function QuantityField({ value, onChange, isInvalid, describedBy, large = false }: QuantityFieldProps) {
  return (
    <label className="field">
      {messages.catalog.quantityLabel}
      <input
        type="text"
        inputMode="decimal"
        className={large ? 'input input-qty input-qty-large' : 'input input-qty'}
        value={value}
        aria-invalid={isInvalid}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}
