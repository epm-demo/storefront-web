import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/problem'
import * as requests from '../../api/notificationRequests'
import { NotificationsScreen } from './NotificationsScreen'

vi.mock('../../api/notificationRequests')

const api = vi.mocked(requests)

const TYPES: requests.NotificationTypeOption[] = [
  { code: 'ORDER_ACCEPTED', name: 'Order accepted' },
  { code: 'ORDER_REJECTED', name: 'Order rejected' },
]
const EMAIL: requests.ChannelOption = { code: 'EMAIL', name: 'Email' }
const TELEGRAM: requests.ChannelOption = { code: 'TELEGRAM', name: 'Telegram' }

const settings = (channel: requests.ChannelCode, fallback = false): requests.NotificationSettings => ({
  items: TYPES.map((type) => ({ type: type.code, channel, preferredChannel: channel, fallback })),
})

function arrange(channels = [EMAIL, TELEGRAM], telegram: requests.TelegramStatus = { available: true, linked: false }) {
  api.listTypes.mockResolvedValue(TYPES)
  api.listChannels.mockResolvedValue(channels)
  api.getSettings.mockResolvedValue(settings('EMAIL'))
  api.getTelegram.mockResolvedValue(telegram)
}

describe('NotificationsScreen', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('should offer exactly the channels the service returns', async () => {
    arrange([EMAIL])
    render(<NotificationsScreen />)
    const select = await screen.findByLabelText('Order accepted')
    expect(Array.from((select as HTMLSelectElement).options).map((option) => option.text)).toEqual(['Email'])
  })

  it('should send every type when one line changes', async () => {
    arrange()
    api.putSettings.mockResolvedValue(settings('EMAIL'))
    render(<NotificationsScreen />)
    await userEvent.selectOptions(await screen.findByLabelText('Order accepted'), 'TELEGRAM')
    expect(api.putSettings).toHaveBeenCalledWith([
      { type: 'ORDER_ACCEPTED', channel: 'TELEGRAM' },
      { type: 'ORDER_REJECTED', channel: 'EMAIL' },
    ])
  })

  it('should set one channel for all types', async () => {
    arrange()
    api.putSettings.mockResolvedValue(settings('TELEGRAM'))
    render(<NotificationsScreen />)
    await userEvent.selectOptions(await screen.findByLabelText('Set for all'), 'TELEGRAM')
    expect(api.putSettings).toHaveBeenCalledWith([
      { type: 'ORDER_ACCEPTED', channel: 'TELEGRAM' },
      { type: 'ORDER_REJECTED', channel: 'TELEGRAM' },
    ])
  })

  it('should explain a channel that is not ready and reload the channels', async () => {
    arrange()
    api.putSettings.mockRejectedValue(new ApiError(409, { title: 'channel-not-ready' }))
    render(<NotificationsScreen />)
    await userEvent.selectOptions(await screen.findByLabelText('Order accepted'), 'TELEGRAM')
    expect(await screen.findByRole('alert')).toHaveTextContent('That channel is not ready for your account')
    await waitFor(() => expect(api.listChannels).toHaveBeenCalledTimes(2))
  })

  it('should show the fallback note when Telegram is unavailable for a type', async () => {
    arrange()
    api.getSettings.mockResolvedValue(settings('EMAIL', true))
    render(<NotificationsScreen />)
    expect(await screen.findAllByText('Telegram unavailable, using email.')).toHaveLength(2)
  })

  it('should say plainly that Telegram is unavailable', async () => {
    arrange([EMAIL], { available: false, linked: false })
    render(<NotificationsScreen />)
    expect(await screen.findByText('Telegram is not available right now.')).toBeInTheDocument()
  })

  it('should show the code and the bot username after getting a code', async () => {
    arrange()
    api.enrollTelegram.mockResolvedValue({
      code: 'AB12',
      expiresAt: '2099-01-01T00:00:00Z',
      botUsername: 'larder_bot',
      botLink: 'https://t.me/larder_bot?start=AB12',
    })
    render(<NotificationsScreen />)
    await userEvent.click(await screen.findByRole('button', { name: 'Get code' }))
    expect(await screen.findByText('Send this code to @larder_bot: AB12')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open the bot in Telegram' })).toHaveAttribute(
      'href',
      'https://t.me/larder_bot?start=AB12',
    )
  })

  it('should unlink a linked chat', async () => {
    arrange([EMAIL, TELEGRAM], { available: true, linked: true, chatName: 'Ann' })
    api.unlinkTelegram.mockResolvedValue()
    render(<NotificationsScreen />)
    await userEvent.click(await screen.findByRole('button', { name: 'Unlink' }))
    expect(api.unlinkTelegram).toHaveBeenCalledOnce()
  })
})
