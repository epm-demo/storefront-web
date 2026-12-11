export type SessionEvent = 'unauthorized' | 'forbidden'

type SessionEventListener = () => void

const listeners: Record<SessionEvent, Set<SessionEventListener>> = {
  unauthorized: new Set(),
  forbidden: new Set(),
}

export function subscribe(event: SessionEvent, listener: SessionEventListener): () => void {
  listeners[event].add(listener)
  return () => {
    listeners[event].delete(listener)
  }
}

function emit(event: SessionEvent): void {
  for (const listener of [...listeners[event]]) {
    listener()
  }
}

export function emitUnauthorized(): void {
  emit('unauthorized')
}

export function emitForbidden(): void {
  emit('forbidden')
}
