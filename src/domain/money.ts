import Big from 'big.js'

const MONEY_DECIMALS = 2
const THOUSANDS_GROUP = /\B(?=(\d{3})+(?!\d))/g

export function lineTotal(quantity: string, unitPrice: string): string {
  return new Big(quantity).times(unitPrice).round(MONEY_DECIMALS, Big.roundHalfUp).toFixed(MONEY_DECIMALS)
}

export function sumMoney(values: string[]): string {
  return values
    .reduce((sum, value) => sum.plus(value), new Big(0))
    .round(MONEY_DECIMALS, Big.roundHalfUp)
    .toFixed(MONEY_DECIMALS)
}

export function formatMoney(value: string): string {
  const [integerPart = '0', fraction = '00'] = new Big(value).round(MONEY_DECIMALS, Big.roundHalfUp).toFixed(MONEY_DECIMALS).split('.')
  const isNegative = integerPart.startsWith('-')
  const digits = isNegative ? integerPart.slice(1) : integerPart
  return `${isNegative ? '-' : ''}${digits.replace(THOUSANDS_GROUP, ',')}.${fraction}`
}
