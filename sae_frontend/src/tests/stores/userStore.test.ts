import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

function makeToken(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = btoa(JSON.stringify(payload))
  return `${header}.${body}.fakesignature`
}

const validToken = makeToken({
  sub: 'alice@example.com',
  roles: ['student'],
  id: 42,
})

const adminToken = makeToken({
  sub: 'admin@example.com',
  roles: ['admin', 'user'],
  id: 1,
})

const tokenWithoutRoles = makeToken({
  sub: 'noroles@example.com',
  id: 99,
})

const tokenWithoutId = makeToken({
  sub: 'noid@example.com',
  roles: ['teacher'],
})

const mockUserInfo = {
  first_name: 'Alice',
  last_name: 'Dupont',
  birth_date: '2000-01-01',
  email: 'alice@example.com',
}

// ─── Setup ────────────────────────────────────────────────────────────────────

beforeEach(() => {
  setActivePinia(createPinia())
  localStorage.clear()
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(mockUserInfo),
    }),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
  localStorage.clear()
})

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('useUserStore', () => {
  describe('Initial state', () => {
    it('should initialize with empty roles when no token in localStorage', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      expect(store.roles).toEqual([])
    })

    it('should initialize id as null when no token', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      expect(store.id).toBeNull()
    })

    it('should initialize email as null when no token', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      expect(store.email).toBeNull()
    })

    it('should initialize firstName as null when no token', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      expect(store.firstName).toBeNull()
    })

    it('should initialize lastName as null when no token', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      expect(store.lastName).toBeNull()
    })

    it('should initialize birthDate as null when no token', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      expect(store.birthDate).toBeNull()
    })
  })

  describe('login', () => {
    it('should store token in localStorage', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      expect(localStorage.getItem('token')).toBe(validToken)
    })

    it('should set email from token sub', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      expect(store.email).toBe('alice@example.com')
    })

    it('should set roles from token', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      expect(store.roles).toEqual(['student'])
    })

    it('should set id from token', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      expect(store.id).toBe(42)
    })

    it('should set multiple roles from admin token', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(adminToken)
      expect(store.roles).toContain('admin')
      expect(store.roles).toContain('user')
    })

    it('should set roles to empty array when token has no roles field', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(tokenWithoutRoles)
      expect(store.roles).toEqual([])
    })

    it('should set id to null when token has no id field', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(tokenWithoutId)
      expect(store.id).toBeNull()
    })

    it('should logout when token is invalid', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login('not.a.valid.token.at.all')
      expect(store.roles).toEqual([])
      expect(store.email).toBeNull()
      expect(localStorage.getItem('token')).toBeNull()
    })

    it('should call fetchUserInfo after login', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      await vi.waitFor(() => {
        expect(vi.mocked(fetch)).toHaveBeenCalled()
      })
    })
  })

  describe('fetchUserInfo', () => {
    it('should update firstName from API response', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      await vi.waitFor(() => {
        expect(store.firstName).toBe('Alice')
      })
    })

    it('should update lastName from API response', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      await vi.waitFor(() => {
        expect(store.lastName).toBe('Dupont')
      })
    })

    it('should update birthDate from API response', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      await vi.waitFor(() => {
        expect(store.birthDate).toBe('2000-01-01')
      })
    })

    it('should update email from API response', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      await vi.waitFor(() => {
        expect(store.email).toBe('alice@example.com')
      })
    })

    it('should not update fields when API returns non-ok response', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: false,
          json: vi.fn().mockResolvedValue({}),
        }),
      )
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      await vi.waitFor(() => {
        expect(store.firstName).toBeNull()
        expect(store.lastName).toBeNull()
      })
    })

    it('should not throw when fetch fails with network error', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')))
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      await expect(async () => store.login(validToken)).not.toThrow()
    })

    it('should not call fetch when no token in localStorage', async () => {
      localStorage.removeItem('token')
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          json: vi.fn().mockResolvedValue(mockUserInfo),
        }),
      )

      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()

      expect(vi.mocked(fetch)).not.toHaveBeenCalled()
      expect(store.firstName).toBeNull()
    })

    it('should set null for missing fields in API response', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
          ok: true,
          json: vi.fn().mockResolvedValue({ email: 'alice@example.com' }),
        }),
      )
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      await vi.waitFor(() => {
        expect(store.firstName).toBeNull()
        expect(store.lastName).toBeNull()
        expect(store.birthDate).toBeNull()
      })
    })
  })

  describe('logout', () => {
    it('should clear roles', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      store.logout()
      expect(store.roles).toEqual([])
    })

    it('should clear id', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      store.logout()
      expect(store.id).toBeNull()
    })

    it('should clear email', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      store.logout()
      expect(store.email).toBeNull()
    })

    it('should clear firstName', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      store.logout()
      expect(store.firstName).toBeNull()
    })

    it('should clear lastName', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      store.logout()
      expect(store.lastName).toBeNull()
    })

    it('should clear birthDate', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      store.logout()
      expect(store.birthDate).toBeNull()
    })

    it('should remove token from localStorage', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      store.logout()
      expect(localStorage.getItem('token')).toBeNull()
    })
  })

  describe('hasAnyRole', () => {
    it('should return true when user has one of the required roles', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      expect(store.hasAnyRole(['student'])).toBe(true)
    })

    it('should return true when user has multiple required roles and matches one', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(adminToken)
      expect(store.hasAnyRole(['teacher', 'admin'])).toBe(true)
    })

    it('should return false when user has none of the required roles', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken) // roles: ['student']
      expect(store.hasAnyRole(['admin', 'teacher'])).toBe(false)
    })

    it('should return false when user has no roles', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(tokenWithoutRoles)
      expect(store.hasAnyRole(['student'])).toBe(false)
    })

    it('should return false when required roles array is empty', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      store.login(validToken)
      expect(store.hasAnyRole([])).toBe(false)
    })
  })

  describe('Token persistence', () => {
    it('should auto-login from localStorage token on store init', async () => {
      localStorage.setItem('token', validToken)
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      expect(store.email).toBe('alice@example.com')
      expect(store.roles).toEqual(['student'])
    })

    it('should not auto-login when localStorage is empty', async () => {
      const { useUserStore } = await import('@/stores/userStore')
      const store = useUserStore()
      expect(store.email).toBeNull()
      expect(store.roles).toEqual([])
    })
  })
})
