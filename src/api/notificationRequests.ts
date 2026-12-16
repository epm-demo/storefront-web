import { notificationClient } from './client'
import { ApiError, type Problem } from './problem'
import type { components } from './notificationSchema'

type Schemas = components['schemas']

export type NotificationTypeOption = Schemas['NotificationTypeOption']
export type ChannelOption = Schemas['ChannelOption']
export type ChannelCode = Schemas['ChannelCode']
export type NotificationSettings = Schemas['Settings']
export type NotificationSettingsItem = Schemas['Setting']
export type NotificationSettingsUpdateItem = Schemas['SettingChoice']
export type TelegramStatus = Schemas['TelegramState']
export type TelegramEnrollment = Schemas['Enrollment']

interface ApiResult<T> {
  data?: T
  error?: unknown
  response: Response
}

function asProblem(error: unknown): Problem | undefined {
  return typeof error === 'object' && error !== null ? (error as Problem) : undefined
}

function unwrap<T>({ data, error, response }: ApiResult<T>): T {
  if (!response.ok || data === undefined) {
    throw new ApiError(response.status, asProblem(error))
  }
  return data
}

export async function listTypes(): Promise<NotificationTypeOption[]> {
  return unwrap(await notificationClient.GET('/types'))
}

export async function listChannels(): Promise<ChannelOption[]> {
  return unwrap(await notificationClient.GET('/channels'))
}

export async function getSettings(): Promise<NotificationSettings> {
  return unwrap(await notificationClient.GET('/settings'))
}

export async function putSettings(items: NotificationSettingsUpdateItem[]): Promise<NotificationSettings> {
  return unwrap(await notificationClient.PUT('/settings', { body: { items } }))
}

export async function getTelegram(): Promise<TelegramStatus> {
  return unwrap(await notificationClient.GET('/telegram'))
}

export async function enrollTelegram(): Promise<TelegramEnrollment> {
  return unwrap(await notificationClient.POST('/telegram/enroll'))
}

export async function unlinkTelegram(): Promise<void> {
  const { response, error } = await notificationClient.DELETE('/telegram')
  if (!response.ok) {
    throw new ApiError(response.status, asProblem(error))
  }
}
