import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { ReportSentScreen } from './ReportSentScreen'

function renderAt(state: unknown) {
  render(
    <MemoryRouter initialEntries={[{ pathname: '/reports/sent', state }]}>
      <Routes>
        <Route path="/reports/sent" element={<ReportSentScreen />} />
        <Route path="/reports" element={<p>reports page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ReportSentScreen', () => {
  it('should redirect to reports when there is no state', () => {
    renderAt(undefined)
    expect(screen.getByText('reports page')).toBeInTheDocument()
  })

  it('should redirect to reports when the state has invalid dates', () => {
    renderAt({ from: 'soon', to: 42 })
    expect(screen.getByText('reports page')).toBeInTheDocument()
  })

  it('should show the period and links when the state is valid', () => {
    renderAt({ from: '2026-11-01', to: '2026-11-30' })
    expect(screen.getByText('1 Nov 2026 - 30 Nov 2026')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Request another report' })).toHaveAttribute('href', '/reports')
    expect(screen.getByRole('link', { name: 'Back to catalog' })).toHaveAttribute('href', '/catalog')
  })
})
