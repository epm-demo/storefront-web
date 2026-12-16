import type { components } from './schema'

export type Problem = components['schemas']['Problem']

const HTTP_UNAUTHORIZED = 401
const HTTP_FORBIDDEN = 403
const HTTP_NOT_FOUND = 404
const HTTP_CONFLICT = 409

export class ApiError extends Error {
  readonly status: number
  readonly problem?: Problem

  constructor(status: number, problem?: Problem) {
    super(problem?.detail ?? problem?.title ?? `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
  }
}

function nonBlank(text: string | undefined): string | undefined {
  return text !== undefined && text.trim() !== '' ? text : undefined
}

export function problemMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ApiError)) {
    return fallback
  }
  return nonBlank(error.problem?.detail) ?? nonBlank(error.problem?.title) ?? fallback
}

function hasStatus(error: unknown, status: number): boolean {
  return error instanceof ApiError && error.status === status
}

export const isUnauthorized = (error: unknown): boolean => hasStatus(error, HTTP_UNAUTHORIZED)
export const isForbidden = (error: unknown): boolean => hasStatus(error, HTTP_FORBIDDEN)
export const isNotFound = (error: unknown): boolean => hasStatus(error, HTTP_NOT_FOUND)
export const isConflict = (error: unknown): boolean => hasStatus(error, HTTP_CONFLICT)
