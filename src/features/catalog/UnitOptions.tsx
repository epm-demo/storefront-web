import type { ProductUnit } from '../../api/requests'
import { formatMoney } from '../../domain/money'
import { messages } from '../../messages'

interface UnitOptionsProps {
  units: ProductUnit[]
  selectedUnitId: string | undefined
  onSelect: (unitId: string) => void
  large?: boolean
}

export function UnitOptions({ units, selectedUnitId, onSelect, large = false }: UnitOptionsProps) {
  return (
    <div className="unit-options" role="group" aria-label={messages.catalog.buyAsAriaLabel}>
      {units.map((unit) => (
        <button
          key={unit.unitId}
          type="button"
          className={large ? 'unit-option unit-option-lg' : 'unit-option'}
          aria-pressed={unit.unitId === selectedUnitId}
          onClick={() => onSelect(unit.unitId)}
        >
          <span className="unit-radio" aria-hidden="true" />
          <span className="unit-label">{unit.name}</span>
          <span className="unit-price">{formatMoney(unit.unitPrice)}</span>
        </button>
      ))}
    </div>
  )
}
