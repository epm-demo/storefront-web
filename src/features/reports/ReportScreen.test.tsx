import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/problem'
import { requestReport } from '../../api/requests'
import { ReportScreen } from './ReportScreen'
import { ReportSentScreen } from './ReportSentScreen'

vi.mock('../../api/requests', () => ({ requestReport: vi.fn() }))

const requestReportMock = vi.mocked(requestReport)

function renderScreen() {
  render(
    <MemoryRouter initialEntries={['/reports']}>
      <Routes>
        <Route path="/reports" element={<ReportScreen />} />
        <Route path="/reports/sent" element={<ReportSentScreen />} />
      </Routes>
    </MemoryRouter>,
  )
}

const fromInput = () => screen.getByLabelText('From')
const toInput = () => screen.getByLabelText('To')
const submitButton = () => screen.getByRole('button', { name: 'Request report' })

function fillPeriod(from: string, to: string) {
  fireEvent.change(fromInput(), { target: { value: from } })
  fireEvent.change(toInput(), { target: { value: to } })
  return userEvent.setup()
}

describe('ReportScreen', () => {
  beforeEach(() => {
    requestReportMock.mockReset()
  })

  it('should show the start date error when from is missing', async () => {
    renderScreen()
    fillPeriod('', '2026-11-30')
    expect(screen.getByText('Choose a start date.')).toBeInTheDocument()
    expect(fromInput()).toHaveAttribute('aria-invalid', 'true')
    expect(fromInput()).toHaveAccessibleDescription('Choose a start date.')
    expect(submitButton()).toBeDisabled()
  })

  it('should show the end date error when to is missing', async () => {
    renderScreen()
    fillPeriod('2026-11-01', '')
    expect(screen.getByText('Choose an end date.')).toBeInTheDocument()
    expect(toInput()).toHaveAttribute('aria-invalid', 'true')
    expect(submitButton()).toBeDisabled()
  })

  it('should show the order error when the end date is before the start date', async () => {
    renderScreen()
    fillPeriod('2026-11-30', '2026-11-01')
    expect(screen.getByText('The end date is before the start date.')).toBeInTheDocument()
    expect(toInput()).toHaveAttribute('aria-invalid', 'true')
    expect(submitButton()).toBeDisabled()
  })

  it('should allow the request when both dates are equal', async () => {
    renderScreen()
    fillPeriod('2026-11-15', '2026-11-15')
    expect(fromInput()).toHaveAttribute('aria-invalid', 'false')
    expect(toInput()).toHaveAttribute('aria-invalid', 'false')
    expect(submitButton()).toBeEnabled()
  })

  it('should show an error notice with the problem detail when the request fails', async () => {
    requestReportMock.mockRejectedValue(new ApiError(500, { title: 'Boom', detail: 'Reports are down.' }))
    renderScreen()
    const user = fillPeriod('2026-11-01', '2026-11-30')
    await user.click(submitButton())
    expect(await screen.findByRole('alert')).toHaveTextContent('Reports are down.')
    expect(submitButton()).toBeEnabled()
  })

  it('should show the fallback message when the failure is not an API error', async () => {
    requestReportMock.mockRejectedValue(new Error('network'))
    renderScreen()
    const user = fillPeriod('2026-11-01', '2026-11-30')
    await user.click(submitButton())
    expect(await screen.findByRole('alert')).toHaveTextContent("The report wasn't requested. Try again in a moment.")
  })

  it('should navigate to the sent screen with the formatted period when the request succeeds', async () => {
    requestReportMock.mockResolvedValue({ requestId: 'r-1' })
    renderScreen()
    const user = fillPeriod('2026-11-01', '2026-11-30')
    await user.click(submitButton())
    await waitFor(() => expect(screen.getByText('1 Nov 2026 - 30 Nov 2026')).toBeInTheDocument())
    expect(requestReportMock).toHaveBeenCalledWith('2026-11-01', '2026-11-30')
  })
})
