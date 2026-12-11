import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Order, OrderPage } from '../../api/requests'
import { listOrders } from '../../api/requests'
import { OrdersScreen } from './OrdersScreen'

vi.mock('../../api/requests', () => ({ listOrders: vi.fn() }))

const listOrdersMock = vi.mocked(listOrders)

function buildOrder(id: string): Order {
  return { id, status: 'PENDING', createdAt: '2026-12-11T12:31:00', lines: [], total: '81720.00' }
}

const FIRST_ID = '11111111-aaaa-4bbb-8ccc-000000000001'
const SECOND_ID = '22222222-aaaa-4bbb-8ccc-000000000002'

function renderScreen() {
  render(
    <MemoryRouter>
      <OrdersScreen />
    </MemoryRouter>,
  )
}

function page(items: Order[], nextCursor?: string): OrderPage {
  return { items, nextCursor }
}

describe('OrdersScreen', () => {
  beforeEach(() => {
    listOrdersMock.mockReset()
  })

  it('should show short id with full id as title when orders load', async () => {
    listOrdersMock.mockResolvedValue(page([buildOrder(FIRST_ID)]))
    renderScreen()

    const link = await screen.findByRole('link', { name: '#11111111' })

    expect(link).toHaveAttribute('title', FIRST_ID)
    expect(link).toHaveAttribute('href', `/orders/${FIRST_ID}`)
    expect(screen.getByText('81,720.00')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument()
  })

  it('should append the next page and hide load more when the last page loads', async () => {
    listOrdersMock
      .mockResolvedValueOnce(page([buildOrder(FIRST_ID)], 'cursor-2'))
      .mockResolvedValueOnce(page([buildOrder(SECOND_ID)]))
    renderScreen()

    await userEvent.click(await screen.findByRole('button', { name: 'Load more' }))

    expect(await screen.findByRole('link', { name: '#22222222' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '#11111111' })).toBeInTheDocument()
    expect(listOrdersMock).toHaveBeenLastCalledWith('cursor-2')
    expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument()
  })

  it('should show an inline error and keep rows when loading more fails', async () => {
    listOrdersMock
      .mockResolvedValueOnce(page([buildOrder(FIRST_ID)], 'cursor-2'))
      .mockRejectedValueOnce(new Error('boom'))
    renderScreen()

    await userEvent.click(await screen.findByRole('button', { name: 'Load more' }))

    const alert = await screen.findByRole('alert')
    expect(within(alert).getByText("Couldn't load more orders.")).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '#11111111' })).toBeInTheDocument()
  })

  it('should show the empty state when there are no orders', async () => {
    listOrdersMock.mockResolvedValue(page([]))
    renderScreen()

    expect(await screen.findByText('No orders yet')).toBeInTheDocument()
  })

  it('should reload orders when retry is pressed after an error', async () => {
    listOrdersMock.mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce(page([buildOrder(FIRST_ID)]))
    renderScreen()

    await screen.findByText("Couldn't load your orders")
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('link', { name: '#11111111' })).toBeInTheDocument()
  })
})
