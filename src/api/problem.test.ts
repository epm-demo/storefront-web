import { describe, expect, it } from 'vitest'
import { ApiError, isForbidden, isNotFound, isUnauthorized, problemMessage } from './problem'

describe('problemMessage', () => {
  it('should return the detail when the problem has a detail', () => {
    const error = new ApiError(400, { title: 'Bad', detail: 'Quantity is invalid' })
    expect(problemMessage(error, 'fallback')).toBe('Quantity is invalid')
  })

  it('should return the title when the problem has no detail', () => {
    expect(problemMessage(new ApiError(400, { title: 'Bad' }), 'fallback')).toBe('Bad')
  })

  it('should return the title when the detail is blank', () => {
    expect(problemMessage(new ApiError(400, { title: 'Bad', detail: ' ' }), 'fallback')).toBe('Bad')
  })

  it('should return the fallback when the problem has neither detail nor title', () => {
    expect(problemMessage(new ApiError(500, {}), 'fallback')).toBe('fallback')
  })

  it('should return the fallback when the error has no problem', () => {
    expect(problemMessage(new ApiError(401), 'fallback')).toBe('fallback')
  })

  it('should return the fallback when the error is not an ApiError', () => {
    expect(problemMessage(new Error('boom'), 'fallback')).toBe('fallback')
    expect(problemMessage(undefined, 'fallback')).toBe('fallback')
  })
})

describe('ApiError', () => {
  it('should expose status and problem when created with a problem', () => {
    const problem = { title: 'Bad', detail: 'Nope' }
    const error = new ApiError(400, problem)
    expect(error.status).toBe(400)
    expect(error.problem).toBe(problem)
    expect(error.message).toBe('Nope')
  })

  it('should use a status message when created without a problem', () => {
    expect(new ApiError(502).message).toBe('Request failed with status 502')
  })

  it('should use the title as message when the problem has no detail', () => {
    expect(new ApiError(400, { title: 'Bad' }).message).toBe('Bad')
  })
})

describe('status helpers', () => {
  it('should match only their own status when given an ApiError', () => {
    expect(isUnauthorized(new ApiError(401))).toBe(true)
    expect(isUnauthorized(new ApiError(403))).toBe(false)
    expect(isForbidden(new ApiError(403))).toBe(true)
    expect(isForbidden(new ApiError(404))).toBe(false)
    expect(isNotFound(new ApiError(404))).toBe(true)
    expect(isNotFound(new ApiError(401))).toBe(false)
  })

  it('should return false when the error is not an ApiError', () => {
    expect(isUnauthorized(new Error('x'))).toBe(false)
    expect(isForbidden(null)).toBe(false)
    expect(isNotFound({ status: 404 })).toBe(false)
  })
})
