import { useCallback, useEffect, useState } from 'react'
import { problemMessage } from '../../api/problem'
import {
  enrollTelegram,
  getTelegram,
  unlinkTelegram,
  type TelegramEnrollment,
  type TelegramStatus,
} from '../../api/notificationRequests'
import { Notice } from '../../components'
import { messages } from '../../messages'

const POLL_INTERVAL_MS = 5000

interface TelegramBlockProps {
  onLinkChanged: () => void
}

function isExpired(enrollment: TelegramEnrollment): boolean {
  return Date.now() >= Date.parse(enrollment.expiresAt)
}

export function TelegramBlock({ onLinkChanged }: TelegramBlockProps) {
  const [status, setStatus] = useState<TelegramStatus>()
  const [enrollment, setEnrollment] = useState<TelegramEnrollment>()
  const [failure, setFailure] = useState<string>()

  const refresh = useCallback(async () => {
    try {
      setStatus(await getTelegram())
    } catch (error) {
      setFailure(problemMessage(error, messages.notifications.telegramLoadFailed))
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (enrollment === undefined) return
    const timer = setInterval(async () => {
      try {
        const current = await getTelegram()
        setStatus(current)
        if (current.linked) {
          setEnrollment(undefined)
          onLinkChanged()
        } else if (isExpired(enrollment)) {
          setEnrollment(undefined)
        }
      } catch (error) {
        setFailure(problemMessage(error, messages.notifications.telegramLoadFailed))
      }
    }, POLL_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [enrollment, onLinkChanged])

  const getCode = async () => {
    setFailure(undefined)
    try {
      setEnrollment(await enrollTelegram())
    } catch (error) {
      setFailure(problemMessage(error, messages.notifications.enrollFailed))
    }
  }

  const unlink = async () => {
    setFailure(undefined)
    try {
      await unlinkTelegram()
      setEnrollment(undefined)
      await refresh()
      onLinkChanged()
    } catch (error) {
      setFailure(problemMessage(error, messages.notifications.unlinkFailed))
    }
  }

  return (
    <section className="card card-form">
      <h2>{messages.notifications.telegramTitle}</h2>
      {failure && <Notice variant="error">{failure}</Notice>}
      {status && !status.available && <p className="text-muted">{messages.notifications.telegramUnavailable}</p>}
      {status?.available && status.linked && (
        <div className="row">
          <p className="text-muted">{messages.notifications.telegramLinked(status.chatName ?? '')}</p>
          <button type="button" className="btn btn-secondary btn-compact" onClick={unlink}>
            {messages.notifications.unlink}
          </button>
        </div>
      )}
      {status?.available && !status.linked && enrollment === undefined && (
        <div className="row">
          <p className="text-muted">{messages.notifications.telegramNotLinked}</p>
          <button type="button" className="btn btn-primary btn-compact" onClick={getCode}>
            {messages.notifications.getCode}
          </button>
        </div>
      )}
      {enrollment && (
        <div className="stack">
          <p className="text-strong">{messages.notifications.sendCode(enrollment.code, enrollment.botUsername)}</p>
          <a href={enrollment.botLink} target="_blank" rel="noreferrer">
            {messages.notifications.openBot}
          </a>
          <span className="text-helper">
            {messages.notifications.codeExpires(new Date(enrollment.expiresAt).toLocaleTimeString())}
          </span>
        </div>
      )}
    </section>
  )
}
