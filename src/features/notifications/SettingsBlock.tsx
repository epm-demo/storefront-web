import { useState, type ChangeEvent } from 'react'
import { isConflict, problemMessage } from '../../api/problem'
import {
  getSettings,
  listChannels,
  listTypes,
  putSettings,
  type ChannelCode,
  type ChannelOption,
  type NotificationTypeOption,
  type NotificationSettings,
} from '../../api/notificationRequests'
import { ErrorState, LoadingState, Notice } from '../../components'
import { messages } from '../../messages'
import { useAsync } from '../catalog/useAsync'

interface SettingsData {
  types: NotificationTypeOption[]
  channels: ChannelOption[]
  settings: NotificationSettings
}

async function loadSettingsData(): Promise<SettingsData> {
  const [types, channels, settings] = await Promise.all([listTypes(), listChannels(), getSettings()])
  return { types, channels, settings }
}

export function SettingsBlock() {
  const { state, reload } = useAsync(loadSettingsData)
  const [saved, setSaved] = useState<NotificationSettings>()
  const [failure, setFailure] = useState<string>()
  const [saving, setSaving] = useState(false)

  if (state.status === 'loading') {
    return <LoadingState label={messages.notifications.loadingLabel} />
  }
  if (state.status === 'error') {
    return (
      <ErrorState
        title={messages.notifications.loadErrorTitle}
        body={messages.notifications.loadErrorBody}
        onRetry={reload}
      />
    )
  }

  const { types, channels } = state.data
  const settings = saved ?? state.data.settings

  const save = async (channelOf: (type: string, current: ChannelCode) => ChannelCode) => {
    setSaving(true)
    setFailure(undefined)
    try {
      const items = settings.items.map((item) => ({ type: item.type, channel: channelOf(item.type, item.channel) }))
      setSaved(await putSettings(items))
    } catch (error) {
      setFailure(isConflict(error) ? messages.notifications.channelNotReady : problemMessage(error, messages.notifications.saveFailed))
      if (isConflict(error)) {
        setSaved(undefined)
        reload()
      }
    } finally {
      setSaving(false)
    }
  }

  const changeAll = (event: ChangeEvent<HTMLSelectElement>) => {
    const channel = event.target.value as ChannelCode
    if (event.target.value !== '') void save(() => channel)
  }

  const changeOne = (type: string) => (event: ChangeEvent<HTMLSelectElement>) => {
    const channel = event.target.value as ChannelCode
    void save((itemType, current) => (itemType === type ? channel : current))
  }

  const nameOf = (code: string) => types.find((type) => type.code === code)?.name ?? code

  return (
    <section className="card card-form">
      {failure && <Notice variant="error">{failure}</Notice>}
      <label className="field">
        {messages.notifications.setForAll}
        <select className="input" value="" onChange={changeAll} disabled={saving}>
          <option value="">{messages.notifications.chooseChannel}</option>
          {channels.map((channel) => (
            <option key={channel.code} value={channel.code}>
              {channel.name}
            </option>
          ))}
        </select>
      </label>
      <h2>{messages.notifications.typesTitle}</h2>
      {settings.items.map((item) => (
        <div className="row" key={item.type}>
          <label className="field field-grow">
            {nameOf(item.type)}
            <select className="input" value={item.channel} onChange={changeOne(item.type)} disabled={saving}>
              {channels.map((channel) => (
                <option key={channel.code} value={channel.code}>
                  {channel.name}
                </option>
              ))}
            </select>
          </label>
          {item.fallback && <span className="text-helper">{messages.notifications.fallbackNote}</span>}
        </div>
      ))}
    </section>
  )
}
