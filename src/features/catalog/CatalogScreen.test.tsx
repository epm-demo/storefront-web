import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '../../api/problem'
import * as requests from '../../api/requests'
import { messages } from '../../messages'
import { CatalogScreen } from './CatalogScreen'
import { makeProduct, renderRoute } from './testSupport'

vi.mock('../../api/requests')

const tree = {
  folders: [
    { id: 'f1', name: 'Groceries', children: [{ id: 'f2', name: 'Dry goods', children: [] }] },
    { id: 'f3', name: 'Household', children: [] },
  ],
}

function renderCatalog(url = '/catalog/f1') {
  return renderRoute(<CatalogScreen />, '/catalog/:folderId?', url)
}

beforeEach(() => {
  vi.mocked(requests.listFolders).mockResolvedValue(tree)
})

describe('CatalogScreen', () => {
  it('should show Load more while a next cursor exists and hide it after the last page', async () => {
    vi.mocked(requests.listFolderProducts)
      .mockResolvedValueOnce({ items: [makeProduct('p1')], nextCursor: 'c2' })
      .mockResolvedValueOnce({ items: [makeProduct('p2')] })
    renderCatalog()

    await userEvent.click(await screen.findByRole('button', { name: messages.catalog.loadMore }))

    expect(await screen.findByRole('link', { name: 'Product p2' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Product p1' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: messages.catalog.loadMore })).not.toBeInTheDocument()
    expect(requests.listFolderProducts).toHaveBeenLastCalledWith('f1', 'c2')
  })

  it('should show an inline error and retry when loading more fails', async () => {
    vi.mocked(requests.listFolderProducts)
      .mockResolvedValueOnce({ items: [makeProduct('p1')], nextCursor: 'c2' })
      .mockRejectedValueOnce(new ApiError(500))
      .mockResolvedValueOnce({ items: [makeProduct('p2')] })
    renderCatalog()

    await userEvent.click(await screen.findByRole('button', { name: messages.catalog.loadMore }))
    expect(await screen.findByText(messages.states.lists.loadMoreProductsError)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: messages.common.tryAgain }))

    expect(await screen.findByRole('link', { name: 'Product p2' })).toBeInTheDocument()
  })

  it('should show the empty state when the folder has no products', async () => {
    vi.mocked(requests.listFolderProducts).mockResolvedValue({ items: [] })
    renderCatalog()

    expect(await screen.findByText(messages.states.lists.productsEmptyTitle)).toBeInTheDocument()
  })

  it('should show the error state and reload when retry is pressed', async () => {
    vi.mocked(requests.listFolderProducts)
      .mockRejectedValueOnce(new ApiError(500))
      .mockResolvedValueOnce({ items: [makeProduct('p1')] })
    renderCatalog()

    await screen.findByText(messages.states.lists.productsErrorTitle)
    await userEvent.click(screen.getByRole('button', { name: messages.common.tryAgain }))

    expect(await screen.findByRole('link', { name: 'Product p1' })).toBeInTheDocument()
  })

  it('should show the folder error state when the tree fails to load', async () => {
    vi.mocked(requests.listFolders).mockRejectedValue(new ApiError(500))
    vi.mocked(requests.listFolderProducts).mockResolvedValue({ items: [] })
    renderCatalog()

    expect(await screen.findByText(messages.states.lists.foldersErrorTitle)).toBeInTheDocument()
  })

  it('should open the first root folder when no folder is selected', async () => {
    vi.mocked(requests.listFolderProducts).mockResolvedValue({ items: [makeProduct('p1')] })
    renderCatalog('/catalog')

    expect(await screen.findByRole('heading', { level: 1, name: 'Groceries' })).toBeInTheDocument()
    expect(requests.listFolderProducts).toHaveBeenCalledWith('f1')
  })

  it('should expand a folder and navigate when a child is selected', async () => {
    vi.mocked(requests.listFolderProducts).mockResolvedValue({ items: [] })
    renderCatalog('/catalog/f3')

    await screen.findByRole('heading', { level: 1, name: 'Household' })
    await userEvent.click(screen.getByRole('button', { name: 'Groceries' }))
    expect(screen.getByRole('button', { name: 'Groceries' })).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(screen.getByRole('link', { name: 'Dry goods' }))

    await waitFor(() => expect(requests.listFolderProducts).toHaveBeenCalledWith('f2'))
    expect(await screen.findByRole('heading', { level: 1, name: 'Dry goods' })).toBeInTheDocument()
  })

  it('should add a product to the cart and confirm when a valid quantity is entered', async () => {
    vi.mocked(requests.listFolderProducts).mockResolvedValue({ items: [makeProduct('p1')] })
    renderCatalog()

    await userEvent.click(await screen.findByRole('button', { name: messages.catalog.addToCart }))

    expect(await screen.findByText(messages.product.addedToCart)).toBeInTheDocument()
  })
})
