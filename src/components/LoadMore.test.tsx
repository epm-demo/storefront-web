import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoadMore } from './LoadMore'

describe('LoadMore', () => {
  it('should render nothing when there is no more to load', () => {
    const { container } = render(<LoadMore hasMore={false} loading={false} onLoadMore={vi.fn()} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('should call onLoadMore when the button is clicked', async () => {
    const onLoadMore = vi.fn()
    render(<LoadMore hasMore loading={false} onLoadMore={onLoadMore} />)
    await userEvent.click(screen.getByRole('button', { name: 'Load more' }))
    expect(onLoadMore).toHaveBeenCalledOnce()
  })

  it('should show a disabled busy button when loading', () => {
    render(<LoadMore hasMore loading onLoadMore={vi.fn()} />)
    const button = screen.getByRole('button', { name: 'Loading…' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })

  it('should show the error and retry through onLoadMore when loading failed', async () => {
    const onLoadMore = vi.fn()
    render(<LoadMore hasMore loading={false} error="Couldn't load more orders." onLoadMore={onLoadMore} />)
    expect(screen.getByRole('alert')).toHaveTextContent("Couldn't load more orders.")
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onLoadMore).toHaveBeenCalledOnce()
  })
})
