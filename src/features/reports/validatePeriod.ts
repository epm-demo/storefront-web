import { messages } from '../../messages'

export type PeriodField = 'from' | 'to'

export interface PeriodError {
  field: PeriodField
  message: string
}

export function validatePeriod(from: string, to: string): PeriodError | undefined {
  if (from === '') return { field: 'from', message: messages.validation.report.chooseStartDate }
  if (to === '') return { field: 'to', message: messages.validation.report.chooseEndDate }
  if (to < from) return { field: 'to', message: messages.validation.report.endBeforeStart }
  return undefined
}
