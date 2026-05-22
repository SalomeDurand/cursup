import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTicketStore } from '@/stores/ticketsStore'
import type { Item } from '@/stores/ticketsStore'

const mockTicket: Item = {
  id: 1,
  objet: 'Problème réseau',
  demandeur: 'Alice Dupont',
  status: 'En attente',
  priorite: 'Haute',
  assigne: 'Bob Martin',
  description: 'Le réseau ne fonctionne pas',
}

const mockTicketWithoutId: Omit<Item, 'id'> = {
  objet: 'Nouveau ticket',
  demandeur: 'Clara Bernard',
  status: 'En cours',
  priorite: 'Basse',
  assigne: 'Jean Leclerc',
  description: 'Description du ticket',
}

const mockFetch = (response: unknown, ok = true): void => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok,
      json: vi.fn().mockResolvedValue(response),
    }),
  )
}

const mockFetchError = (): void => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: false,
      json: vi.fn().mockResolvedValue({}),
    }),
  )
}

describe('useTicketStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('Initial state', () => {
    it('should initialize with empty tickets array', () => {
      const store = useTicketStore()
      expect(store.tickets).toEqual([])
    })
  })

  describe('fetchTickets', () => {
    it('should fetch and store tickets', async () => {
      const store = useTicketStore()
      mockFetch([mockTicket])

      await store.fetchTickets()

      expect(store.tickets).toHaveLength(1)
      expect(store.tickets[0]).toEqual(mockTicket)
    })

    it('should replace existing tickets on fetch', async () => {
      const store = useTicketStore()
      store.tickets = [mockTicket]

      const newTicket: Item = { ...mockTicket, id: 2, objet: 'Autre ticket' }
      mockFetch([newTicket])

      await store.fetchTickets()

      expect(store.tickets).toHaveLength(1)
      expect(store.tickets[0].objet).toBe('Autre ticket')
    })

    it('should store multiple tickets', async () => {
      const store = useTicketStore()
      const tickets: Item[] = [
        mockTicket,
        { ...mockTicket, id: 2, objet: 'Second ticket' },
        { ...mockTicket, id: 3, objet: 'Third ticket' },
      ]
      mockFetch(tickets)

      await store.fetchTickets()

      expect(store.tickets).toHaveLength(3)
    })

    it('should throw an error when API returns non-ok response', async () => {
      const store = useTicketStore()
      mockFetchError()

      await expect(store.fetchTickets()).rejects.toThrow('Error API tickets')
    })

    it('should not update tickets when fetch fails', async () => {
      const store = useTicketStore()
      store.tickets = [mockTicket]
      mockFetchError()

      await expect(store.fetchTickets()).rejects.toThrow()
      expect(store.tickets).toHaveLength(1)
    })

    it('should call fetch with correct URL', async () => {
      const store = useTicketStore()
      const fetchSpy = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue([]),
      })
      vi.stubGlobal('fetch', fetchSpy)

      await store.fetchTickets()

      expect(fetchSpy).toHaveBeenCalledWith(expect.stringContaining('/tickets'))
    })
  })

  // ─── addTicket ─────────────────────────────────────────────────────────────

  describe('addTicket', () => {
    it('should add a ticket to the store', async () => {
      const store = useTicketStore()
      const created: Item = { ...mockTicketWithoutId, id: 42 }
      mockFetch(created)

      await store.addTicket(mockTicketWithoutId)

      expect(store.tickets).toHaveLength(1)
      expect(store.tickets[0]).toEqual(created)
    })

    it('should append ticket to existing list', async () => {
      const store = useTicketStore()
      store.tickets = [mockTicket]

      const created: Item = { ...mockTicketWithoutId, id: 99 }
      mockFetch(created)

      await store.addTicket(mockTicketWithoutId)

      expect(store.tickets).toHaveLength(2)
      expect(store.tickets[1].id).toBe(99)
    })

    it('should call fetch with POST method and correct body', async () => {
      const store = useTicketStore()
      const created: Item = { ...mockTicketWithoutId, id: 1 }
      const fetchSpy = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(created),
      })
      vi.stubGlobal('fetch', fetchSpy)

      await store.addTicket(mockTicketWithoutId)

      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining('/tickets'),
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mockTicketWithoutId),
        }),
      )
    })

    it('should throw an error when API returns non-ok response', async () => {
      const store = useTicketStore()
      mockFetchError()

      await expect(store.addTicket(mockTicketWithoutId)).rejects.toThrow('Error adding ticket')
    })

    it('should not add ticket to store when API fails', async () => {
      const store = useTicketStore()
      mockFetchError()

      await expect(store.addTicket(mockTicketWithoutId)).rejects.toThrow()
      expect(store.tickets).toHaveLength(0)
    })

    it('should handle ticket with optional fields', async () => {
      const store = useTicketStore()
      const minimal: Omit<Item, 'id'> = {
        objet: 'Simple',
        demandeur: 'User',
        status: 'Résolu',
        priorite: 'Basse',
        assigne: 'Admin',
      }
      const created: Item = { ...minimal, id: 10 }
      mockFetch(created)

      await store.addTicket(minimal)

      expect(store.tickets[0].description).toBeUndefined()
    })
  })

  // ─── deleteTicket ──────────────────────────────────────────────────────────

  describe('deleteTicket', () => {
    it('should remove ticket from store', async () => {
      const store = useTicketStore()
      store.tickets = [mockTicket, { ...mockTicket, id: 2, objet: 'Second' }]
      mockFetch(null)

      await store.deleteTicket(1)

      expect(store.tickets).toHaveLength(1)
      expect(store.tickets[0].id).toBe(2)
    })

    it('should call fetch with DELETE method', async () => {
      const store = useTicketStore()
      store.tickets = [mockTicket]

      const fetchSpy = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue(null),
      })
      vi.stubGlobal('fetch', fetchSpy)

      await store.deleteTicket(1)

      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining('/tickets/1'),
        expect.objectContaining({ method: 'DELETE' }),
      )
    })

    it('should throw an error when API returns non-ok response', async () => {
      const store = useTicketStore()
      store.tickets = [mockTicket]
      mockFetchError()

      await expect(store.deleteTicket(1)).rejects.toThrow('Error deleting ticket')
    })

    it('should not remove ticket from store when API fails', async () => {
      const store = useTicketStore()
      store.tickets = [mockTicket]
      mockFetchError()

      await expect(store.deleteTicket(1)).rejects.toThrow()
      expect(store.tickets).toHaveLength(1)
    })

    it('should not affect other tickets when deleting one', async () => {
      const store = useTicketStore()
      const second: Item = { ...mockTicket, id: 2, objet: 'Second' }
      const third: Item = { ...mockTicket, id: 3, objet: 'Third' }
      store.tickets = [mockTicket, second, third]
      mockFetch(null)

      await store.deleteTicket(2)

      expect(store.tickets).toHaveLength(2)
      expect(store.tickets.find((t) => t.id === 2)).toBeUndefined()
      expect(store.tickets.find((t) => t.id === 1)).toBeDefined()
      expect(store.tickets.find((t) => t.id === 3)).toBeDefined()
    })

    it('should do nothing if ticket id does not exist in store', async () => {
      const store = useTicketStore()
      store.tickets = [mockTicket]
      mockFetch(null)

      await store.deleteTicket(999)

      expect(store.tickets).toHaveLength(1)
    })
  })

  // ─── Status types ──────────────────────────────────────────────────────────

  describe('Item status types', () => {
    it('should accept all valid status values', async () => {
      const store = useTicketStore()
      const statuses: Item['status'][] = ['Résolu', 'Avertissement', 'En attente', 'En cours']

      for (const status of statuses) {
        const ticket: Item = { ...mockTicket, id: statuses.indexOf(status), status }
        const fetchSpy = vi.fn().mockResolvedValue({
          ok: true,
          json: vi.fn().mockResolvedValue(ticket),
        })
        vi.stubGlobal('fetch', fetchSpy)

        await store.addTicket({ ...mockTicketWithoutId, status })
      }

      expect(store.tickets).toHaveLength(4)
    })
  })
})
