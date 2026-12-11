import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '../../api/problem'
import * as requests from '../../api/requests'
import { messages } from '../../messages'
import { ProductScreen } from './ProductScreen'
import { makeProduct, renderRoute } from './testSupport'

vi.mock('../../api/requests')

const tree = {
  folders: [{ id: 'f0', name: 'Groceries', children: [{ id: 'f1', name: 'Dry goods', children: [] }] }],
}

function renderProduct() {
  return renderRoute(<ProductScreen />, '/products/:productId', '/products/p1')
}

function quantityInput() {
  return screen.getByLabelText(messages.product.quantityLabel)
}

beforeEach(() => {
  vi.mocked(requests.listFolders).mockResolvedValue(tree)
  vi.mocked(requests.getProduct).mockResolvedValue(makeProduct('p1'))
})

describe('ProductScreen', () => {
  it('should show the folder path and details when the product loads', async () => {
    renderProduct()

    expect(await screen.findByRole('heading', { level: 1, name: 'Product p1' })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Groceries / Dry goods' })).toHaveAttribute('href', '/catalog/f1')
    expect(screen.getByText('About p1')).toBeInTheDocument()
  })

  it('should disable add and show the message when the quantity is invalid', async () => {
    renderProduct()
    await screen.findByRole('heading', { level: 1 })

    await userEvent.clear(quantityInput())
    await userEvent.type(quantityInput(), 'abc')

    expect(screen.getByRole('button', { name: messages.product.addToCart })).toBeDisabled()
    expect(screen.getByText(messages.validation.quantity.useNumber)).toBeInTheDocument()
    expect(quantityInput()).toHaveAttribute('aria-invalid', 'true')
  })

  it('should put the line in the cart and show the confirmation when the quantity is valid', async () => {
    renderProduct()
    await screen.findByRole('heading', { level: 1 })

    await userEvent.click(screen.getByRole('button', { name: /Bag 5 kg/ }))
    await userEvent.clear(quantityInput())
    await userEvent.type(quantityInput(), '2')
    await userEvent.click(screen.getByRole('button', { name: messages.product.addToCart }))

    expect(screen.getByText(messages.product.addedToCart)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: messages.product.viewCart })).toHaveAttribute('href', '/cart')
    const stored = JSON.parse(localStorage.getItem(Object.keys(localStorage)[0] ?? '') ?? '[]') as unknown[]
    expect(stored).toEqual([
      expect.objectContaining({ productId: 'p1', unitId: 'p1-bag', quantity: '2', unitPrice: '4950.00' }),
    ])
  })

  it('should update the line total live when quantity and unit change', async () => {
    renderProduct()
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByText('1,040.00', { selector: '.line-total-value' })).toBeInTheDocument()

    await userEvent.clear(quantityInput())
    await userEvent.type(quantityInput(), '2.5')
    expect(screen.getByText('2,600.00', { selector: '.line-total-value' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Bag 5 kg/ }))
    expect(screen.getByText('12,375.00', { selector: '.line-total-value' })).toBeInTheDocument()
  })

  it('should show the not found state when the product does not exist', async () => {
    vi.mocked(requests.getProduct).mockRejectedValue(new ApiError(404))
    renderProduct()

    expect(await screen.findByText(messages.product.notFoundTitle)).toBeInTheDocument()
  })

  it('should show the error state and reload when loading fails', async () => {
    vi.mocked(requests.getProduct).mockRejectedValueOnce(new ApiError(500))
    renderProduct()

    await screen.findByText(messages.product.loadErrorTitle)
    await userEvent.click(screen.getByRole('button', { name: messages.common.tryAgain }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Product p1' })).toBeInTheDocument()
  })
})
