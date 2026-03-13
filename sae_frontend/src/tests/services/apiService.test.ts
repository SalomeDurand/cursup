import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import apiService, { ApiError } from '@/services/apiService.ts'

const makeResponse = (body: unknown, status = 200, statusText = 'OK') =>
  ({
    ok: status >= 200 && status < 300,
    status,
    statusText,
    json: vi.fn().mockResolvedValue(body),
  }) as unknown as Response

let fetchSpy: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  fetchSpy = vi.spyOn(globalThis, 'fetch')
})

afterEach(() => {
  fetchSpy.mockRestore()
})

describe('ApiError', () => {
  it('is an instance of Error', () => {
    const err = new ApiError(404, 'Not Found', 'Resource missing')
    expect(err).toBeInstanceOf(Error)
  })

  it('sets name to "ApiError"', () => {
    const err = new ApiError(500, 'Internal Server Error', 'Something went wrong')
    expect(err.name).toBe('ApiError')
  })

  it('exposes status and statusText', () => {
    const err = new ApiError(403, 'Forbidden', 'Access denied')
    expect(err.status).toBe(403)
    expect(err.statusText).toBe('Forbidden')
  })

  it('sets the message correctly', () => {
    const err = new ApiError(422, 'Unprocessable Entity', 'Validation failed')
    expect(err.message).toBe('Validation failed')
  })
})

describe('apiService.healthCheck', () => {
  it('calls the /health endpoint', async () => {
    fetchSpy.mockResolvedValue(makeResponse({ status: 'ok' }))
    await apiService.healthCheck()
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/health'),
      expect.any(Object),
    )
  })

  it('returns the parsed health response', async () => {
    fetchSpy.mockResolvedValue(makeResponse({ status: 'ok' }))
    const result = await apiService.healthCheck()
    expect(result).toEqual({ status: 'ok' })
  })

  it('throws ApiError on HTTP error', async () => {
    fetchSpy.mockResolvedValue(makeResponse({ detail: 'Service unavailable' }, 503, 'Service Unavailable'))
    await expect(apiService.healthCheck()).rejects.toBeInstanceOf(ApiError)
  })

  it('uses the detail field as error message when available', async () => {
    fetchSpy.mockResolvedValue(makeResponse({ detail: 'Down for maintenance' }, 503, 'Service Unavailable'))
    const err = await apiService.healthCheck().catch((e) => e)
    expect(err.message).toBe('Down for maintenance')
  })
})

describe('apiService.getRoot', () => {
  it('calls the / endpoint', async () => {
    fetchSpy.mockResolvedValue(makeResponse({ message: 'Welcome' }))
    await apiService.getRoot()
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/'),
      expect.any(Object),
    )
  })

  it('returns the parsed root response', async () => {
    const body = { message: 'Welcome', docs: '/docs' }
    fetchSpy.mockResolvedValue(makeResponse(body))
    const result = await apiService.getRoot()
    expect(result).toEqual(body)
  })

  it('throws ApiError on HTTP error', async () => {
    fetchSpy.mockResolvedValue(makeResponse({}, 500, 'Internal Server Error'))
    await expect(apiService.getRoot()).rejects.toBeInstanceOf(ApiError)
  })

  it('falls back to generic message when detail is absent', async () => {
    fetchSpy.mockResolvedValue(makeResponse({}, 500, 'Internal Server Error'))
    const err = await apiService.getRoot().catch((e) => e)
    expect(err.message).toBe('Erreur HTTP: 500')
  })
})

describe('apiService.getData', () => {
  it('calls /api/data without query params when headerRow is 0', async () => {
    fetchSpy.mockResolvedValue(makeResponse([]))
    await apiService.getData(0)
    const url: string = fetchSpy.mock.calls[0][0]
    expect(url).toContain('/api/data')
    expect(url).not.toContain('header_row')
  })

  it('appends header_row param when headerRow is not 0', async () => {
    fetchSpy.mockResolvedValue(makeResponse([]))
    await apiService.getData(2)
    const url: string = fetchSpy.mock.calls[0][0]
    expect(url).toContain('header_row=2')
  })

  it('returns an array of student data', async () => {
    const students = [
      { 'n° etudiant': '001', nom: 'Dupont', prenom: 'Jean' },
      { 'n° etudiant': '002', nom: 'Martin', prenom: 'Marie' },
    ]
    fetchSpy.mockResolvedValue(makeResponse(students))
    const result = await apiService.getData()
    expect(result).toHaveLength(2)
    expect(result[0].nom).toBe('Dupont')
  })

  it('returns an empty array when there is no data', async () => {
    fetchSpy.mockResolvedValue(makeResponse([]))
    const result = await apiService.getData()
    expect(result).toEqual([])
  })

  it('throws ApiError on HTTP error', async () => {
    fetchSpy.mockResolvedValue(makeResponse({ detail: 'Not found' }, 404, 'Not Found'))
    await expect(apiService.getData()).rejects.toBeInstanceOf(ApiError)
  })

  it('sets status 404 on the thrown ApiError', async () => {
    fetchSpy.mockResolvedValue(makeResponse({ detail: 'Not found' }, 404, 'Not Found'))
    const err = await apiService.getData().catch((e) => e)
    expect(err.status).toBe(404)
  })
})

describe('fetchApi — network errors', () => {
  it('throws ApiError with status 0 on network failure', async () => {
    fetchSpy.mockRejectedValue(new TypeError('Failed to fetch'))
    const err = await apiService.healthCheck().catch((e) => e)
    expect(err).toBeInstanceOf(ApiError)
    expect(err.status).toBe(0)
  })

  it('uses "Network Error" as statusText on network failure', async () => {
    fetchSpy.mockRejectedValue(new TypeError('Failed to fetch'))
    const err = await apiService.healthCheck().catch((e) => e)
    expect(err.statusText).toBe('Network Error')
  })

  it('uses a user-friendly message on network failure', async () => {
    fetchSpy.mockRejectedValue(new TypeError('Failed to fetch'))
    const err = await apiService.healthCheck().catch((e) => e)
    expect(err.message).toBe('Impossible de contacter le serveur')
  })
})

describe('fetchApi — request configuration', () => {
  it('sends Content-Type: application/json by default', async () => {
    fetchSpy.mockResolvedValue(makeResponse({}))
    await apiService.healthCheck()
    const config = fetchSpy.mock.calls[0][1]
    expect(config.headers['Content-Type']).toBe('application/json')
  })
})
