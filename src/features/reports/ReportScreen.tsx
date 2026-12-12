import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { problemMessage } from '../../api/problem'
import { requestReport } from '../../api/requests'
import { FieldError, Notice } from '../../components'
import { SpinnerIcon } from '../../components/icons'
import { messages } from '../../messages'
import { previousMonthPeriod } from './defaultPeriod'
import { validatePeriod } from './validatePeriod'

const ERROR_ID = 'date-error'
const FAILURE_FALLBACK = `${messages.report.failedLead} ${messages.report.failedBody}`

export function ReportScreen() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState(() => previousMonthPeriod(new Date()))
  const [touched, setTouched] = useState(false)
  const [requesting, setRequesting] = useState(false)
  const [failure, setFailure] = useState<string>()

  const error = validatePeriod(period.from, period.to)
  const visibleError = touched ? error : undefined

  const changeField = (field: 'from' | 'to') => (event: ChangeEvent<HTMLInputElement>) => {
    setTouched(true)
    setPeriod((current) => ({ ...current, [field]: event.target.value }))
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (error !== undefined || requesting) return
    setRequesting(true)
    setFailure(undefined)
    try {
      await requestReport(period.from, period.to)
      navigate('/reports/sent', { state: { from: period.from, to: period.to }, replace: true })
    } catch (err) {
      setFailure(problemMessage(err, FAILURE_FALLBACK))
      setRequesting(false)
    }
  }

  const fieldProps = (field: 'from' | 'to') => {
    const invalid = visibleError?.field === field
    return {
      'aria-invalid': invalid,
      'aria-describedby': invalid ? ERROR_ID : undefined,
    }
  }

  return (
    <main className="page">
      <h1>{messages.report.title}</h1>
      <form className="card card-form" onSubmit={submit} noValidate>
        <div className="row">
          <h2>{messages.report.salesByProduct}</h2>
          <p className="text-muted">{messages.report.description}</p>
        </div>
        <div className="row">
          <label className="field field-grow">
            {messages.report.from}
            <input
              type="date"
              className="input"
              value={period.from}
              onChange={changeField('from')}
              {...fieldProps('from')}
            />
          </label>
          <label className="field field-grow">
            {messages.report.to}
            <input
              type="date"
              className="input"
              value={period.to}
              onChange={changeField('to')}
              {...fieldProps('to')}
            />
          </label>
        </div>
        {visibleError && <FieldError id={ERROR_ID}>{visibleError.message}</FieldError>}
        {failure && <Notice variant="error">{failure}</Notice>}
        <div className="row">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={error !== undefined || requesting}
            aria-busy={requesting}
          >
            {requesting && <SpinnerIcon />}
            {messages.report.requestReport}
          </button>
          <span className="text-helper">{messages.report.pastReportsNote}</span>
        </div>
      </form>
    </main>
  )
}
