import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/problem'
import type { Order } from '../../api/requests'
import { getOrder } from '../../api/requests'
import { OrderDetailsScreen } from './OrderDetailsScreen'

vi.mock('../../api/requests', () => ({ getOrder: vi.fn() }))

const getOrderMock = vi.mocked(getOrder)

const ORDER_ID = '33333333-aaaa-4bbb-8ccc-000000000003'

const REJECTED_ORDER: Order = {
  id: ORDER_ID,
  status: 'REJECTED',
  rejectReason: 'Arborio rice is out of stock',
  createdAt: '2026-11-27T10:05:00',
  total: '12440.00',
  lines: [
    {
      productId: '44444444-aaaa-4bbb-8ccc-000000000004',
      productName: 'Arborio rice',
      unitName: 'Pack 1 kg',
      coefficient: '1',
      quantity: '4',
      unitPrice: '1390.00',
      lineTotal: '5560.00',
    },
  ],
}

function renderScreen() {
  render(
    <MemoryRouter initialEntries={[`/orders/${ORDER_ID}`]}>
      <Routes>
        <Route path="/orders/:orderId" element={<OrderDetailsScreen />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('OrderDetailsScreen', () => {
  beforeEach(() => {
    getOrderMock.mockReset()
  })

  it('should show the reject reason when the order is rejected', async () => {
    getOrderMock.mockResolvedValue(REJECTED_ORDER)
    renderScreen()

    expect(await screen.findByText('Reason: Arborio rice is out of stock')).toBeInTheDocument()
  })

  it('should show the full order id when the order loads', async () => {
    getOrderMock.mockResolvedValue(REJECTED_ORDER)
    renderScreen()

    expect(await screen.findByText(ORDER_ID)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Order #33333333' })).toBeInTheDocument()
  })

  it('should render lines and totals when the order loads', async () => {
    getOrderMock.mockResolvedValue(REJECTED_ORDER)
    renderScreen()

    expect(await screen.findByRole('rowheader', { name: 'Arborio rice' })).toBeInTheDocument()
    expect(screen.getByText('Pack 1 kg')).toBeInTheDocument()
    expect(screen.getByText('1,390.00')).toBeInTheDocument()
    expect(screen.getByText('5,560.00')).toBeInTheDocument()
    expect(screen.getAllByText('12,440.00')).toHaveLength(2)
  })

  it('should show the waiting notice when the order is pending', async () => {
    getOrderMock.mockResolvedValue({ ...REJECTED_ORDER, status: 'PENDING', rejectReason: undefined })
    renderScreen()

    expect(await screen.findByText(/Waiting for the supplier/)).toBeInTheDocument()
  })

  it('should show the error state and reload when retry is pressed', async () => {
    getOrderMock.mockRejectedValueOnce(new ApiError(500)).mockResolvedValueOnce(REJECTED_ORDER)
    renderScreen()

    await screen.findByText("Couldn't load this order")
    expect(screen.getByRole('link', { name: '← All orders' })).toHaveAttribute('href', '/orders')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText(ORDER_ID)).toBeInTheDocument()
  })

  it('should show not-found copy when the order does not exist', async () => {
    getOrderMock.mockRejectedValue(new ApiError(404))
    renderScreen()

    expect(await screen.findByText("We can't find this order")).toBeInTheDocument()
  })
})
