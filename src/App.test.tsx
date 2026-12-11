import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from './app/router'
import { AuthGate } from './auth/AuthGate'
import { mintDevToken } from './auth/dev/devToken'
import { writeDevSession } from './auth/devSessionStorage'
import { readConfig } from './config/config'
import { CART_STORAGE_KEY } from './domain/cartStorage'
import { CartProvider } from './domain/CartContext'
import { formatDate } from './domain/formatDate'
import { makeProduct } from './features/catalog/testSupport'
import { messages } from './messages'

type ApiHandler = (request: Request) => Response | Promise<Response>

const fetchStub = vi.hoisted(() => {
  vi.stubEnv('VITE_API_BASE_URL', 'http://localhost/api')
  const handler: { current: ApiHandler } = { current: () => new Response(null, { status: 404 }) }
  globalThis.fetch = ((input: Request) => Promise.resolve(handler.current(input))) as typeof fetch
  return handler
})

const ORDER_ID = 'abcd1234-0000-4000-8000-000000000000'
const REQUEST_ID = '11111111-0000-4000-8000-000000000000'

const folderTree = {
  folders: [
    { id: 'f1', name: 'Groceries', children: [{ id: 'f2', name: 'Dry goods', children: [] }] },
    { id: 'f3', name: 'Household', children: [] },
  ],
}

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

function stubApi(routesByRequest: Record<string, (request: Request) => Response>) {
  fetchStub.current = (request) => {
    const key = `${request.method} ${new URL(request.url).pathname}`
    return routesByRequest[key]?.(request) ?? new Response(null, { status: 404 })
  }
}

function renderApp(initialPath: string) {
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] })
  render(
    <CartProvider>
      <AuthGate config={readConfig({})} isDev>
        <RouterProvider router={router} />
      </AuthGate>
    </CartProvider>,
  )
  return router
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    writeDevSession(mintDevToken('buyer-sub'))
  })

  afterEach(() => {
    fetchStub.current = () => new Response(null, { status: 404 })
  })

  it('should place an order and clear the cart when a product is added from a folder', async () => {
    const household = makeProduct('p9', { name: 'Dish soap', folderId: 'f3' })
    let orderBody: unknown
    stubApi({
      'GET /api/folders': () => jsonResponse(folderTree),
      'GET /api/folders/f1/products': () => jsonResponse({ items: [] }),
      'GET /api/folders/f3/products': () => jsonResponse({ items: [household] }),
      'POST /api/orders': (request) => {
        orderBody = request
        return jsonResponse({ orderId: ORDER_ID }, 202)
      },
    })
    const user = userEvent.setup()
    renderApp('/catalog')

    const tree = await screen.findByRole('navigation', { name: messages.catalog.foldersAriaLabel })
    expect(within(tree).getByRole('link', { name: 'Groceries' })).toBeInTheDocument()
    await user.click(within(tree).getByRole('link', { name: 'Household' }))
    const card = (await screen.findByRole('link', { name: 'Dish soap' })).closest('article')!
    await user.type(within(card).getByLabelText(messages.catalog.quantityLabel), '2')
    await user.click(within(card).getByRole('button', { name: messages.catalog.addToCart }))
    expect(screen.getByRole('link', { name: messages.header.cartBadgeLabel(1) })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: messages.header.cartBadgeLabel(1) }))
    expect(screen.getByRole('link', { name: 'Dish soap' })).toHaveAttribute('href', '/products/p9')
    await user.click(screen.getByRole('button', { name: messages.cart.placeOrder }))

    expect(await screen.findByRole('heading', { name: messages.orderPlaced.title })).toBeInTheDocument()
    expect(screen.getAllByText('#abcd1234').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: messages.header.cartEmptyLabel })).toBeInTheDocument()
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
    expect(await (orderBody as Request).json()).toMatchObject({
      lines: [{ productId: 'p9', unitId: 'p9-kg', quantity: expect.stringContaining('2') }],
    })
  })

  it('should show the session expired screen when an API call returns 401', async () => {
    stubApi({ 'GET /api/folders': () => new Response(null, { status: 401 }) })
    renderApp('/catalog')

    expect(await screen.findByText(messages.sessionExpired.lead)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: messages.sessionExpired.signInAgain })).toBeInTheDocument()
  })

  it('should confirm the requested period when a report is submitted', async () => {
    stubApi({ 'POST /api/reports': () => jsonResponse({ requestId: REQUEST_ID }, 202) })
    const user = userEvent.setup()
    renderApp('/reports')

    await screen.findByRole('heading', { name: messages.report.title })
    fireEvent.change(screen.getByLabelText(messages.report.from), { target: { value: '2026-11-01' } })
    fireEvent.change(screen.getByLabelText(messages.report.to), { target: { value: '2026-11-30' } })
    await user.click(screen.getByRole('button', { name: messages.report.requestReport }))

    expect(await screen.findByRole('heading', { name: messages.reportSent.title })).toBeInTheDocument()
    expect(screen.getByText(`${formatDate('2026-11-01')} - ${formatDate('2026-11-30')}`)).toBeInTheDocument()
  })
})
