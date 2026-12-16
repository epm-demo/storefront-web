import { useState } from 'react'
import { messages } from '../../messages'
import { SettingsBlock } from './SettingsBlock'
import { TelegramBlock } from './TelegramBlock'

export function NotificationsScreen() {
  const [linkVersion, setLinkVersion] = useState(0)

  return (
    <main className="page">
      <h1>{messages.notifications.title}</h1>
      <TelegramBlock onLinkChanged={() => setLinkVersion((current) => current + 1)} />
      <SettingsBlock key={linkVersion} />
    </main>
  )
}
