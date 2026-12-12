import { useCallback, useEffect, useState } from 'react'

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: unknown }

type Settled<T> = { load: () => Promise<T>; attempt: number; state: AsyncState<T> }

const LOADING: AsyncState<never> = { status: 'loading' }

export function useAsync<T>(load: () => Promise<T>): { state: AsyncState<T>; reload: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled<T>>()

  useEffect(() => {
    let isCurrent = true
    load().then(
      (data) => isCurrent && setSettled({ load, attempt, state: { status: 'success', data } }),
      (error: unknown) => isCurrent && setSettled({ load, attempt, state: { status: 'error', error } }),
    )
    return () => {
      isCurrent = false
    }
  }, [load, attempt])

  const reload = useCallback(() => setAttempt((current) => current + 1), [])
  const isFresh = settled !== undefined && settled.load === load && settled.attempt === attempt
  return { state: isFresh ? settled.state : LOADING, reload }
}
