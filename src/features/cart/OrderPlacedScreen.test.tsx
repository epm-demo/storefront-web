import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { messages } from '../../messages'
import { OrderPlacedScreen } from './OrderPlacedScreen'

function renderPlaced(state?: unknown) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/orders/placed', state }]}>
      <Routes>
        <Route path="/orders/placed" element={<OrderPlacedScreen />} />
        <Route path="/orders" element={<p>orders list</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('OrderPlacedScreen', () => {
  it('should redirect to orders when there is no router state', () => {
    renderPlaced()
    expect(screen.getByText('orders list')).toBeInTheDocument()
  })

  it('should redirect to orders when the router state is malformed', () => {
    renderPlaced({ orderId: 5 })
    expect(screen.getByText('orders list')).toBeInTheDocument()
  })

  it('should show the summary when the router state is valid', () => {
    renderPlaced({ orderId: 'abcd1234-0000', lineCount: 1, total: '1234.5' })
    expect(screen.getByRole('heading', { name: messages.orderPlaced.title })).toBeInTheDocument()
    expect(screen.getByText(messages.orderPlaced.totalLabel('1,234.50'))).toBeInTheDocument()
    expect(screen.getByRole('link', { name: messages.orderPlaced.goToOrders })).toHaveAttribute('href', '/orders')
  })
})
