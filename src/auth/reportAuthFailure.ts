export function reportAuthFailure(error: unknown): void {
  const reason = error instanceof Error ? error.message : 'unknown error'
  console.error(`Authentication request failed: ${reason}`)
}
