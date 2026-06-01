import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { ref } from 'vue'
import TicketView from '@/views/admin/TicketsView.vue'

const fetchTicketsMock = vi.fn()

const ticketsMock = ref([
  {
    id: 1,
    objet: 'Bug connexion',
    demandeur: 'Jean Dupont',
    status: 'Ouvert',
    priorite: 'Haute',
    assigne: 'Admin',
  },
  {
    id: 2,
    objet: 'Erreur PDF',
    demandeur: 'Marie Martin',
    status: 'En cours',
    priorite: 'Moyenne',
    assigne: 'Support',
  },
])

vi.mock('@/stores/ticketsStore.ts', () => ({
  useTicketStore: () => ({
    fetchTickets: fetchTicketsMock,
  }),
}))

vi.mock('pinia', () => ({
  storeToRefs: () => ({
    tickets: ticketsMock,
  }),
}))

vi.mock('@/components/QuickInfoCard.vue', () => ({
  default: {
    name: 'QuickInfoCard',
    props: ['title', 'data'],
    template: `
      <div class="quick-card">
        <span class="title">{{ title }}</span>
        <span class="data">{{ data }}</span>
      </div>
    `,
  },
}))

vi.mock('@/components/admin/TicketTable.vue', () => ({
  default: {
    name: 'TicketTable',
    props: ['data', 'headers'],
    template: `
      <div class="ticket-table">
        <div
          v-for="ticket in data"
          :key="ticket.id"
          class="ticket-row"
        >
          {{ ticket.objet }}
        </div>

        <div
          v-for="header in headers"
          :key="header.key"
          class="header-row"
        >
          {{ header.label }}
        </div>
      </div>
    `,
  },
}))

const createWrapper = (): VueWrapper => {
  return mount(TicketView)
}

describe('TicketView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders quick info cards', () => {
    const wrapper = createWrapper()

    const cards = wrapper.findAll('.quick-card')

    expect(cards.length).toBe(4)

    expect(wrapper.text()).toContain('Nombre de tickets')
    expect(wrapper.text()).toContain('Tickets ouverts')
    expect(wrapper.text()).toContain('Tickets en cours')
    expect(wrapper.text()).toContain('Résolu aujourd’hui')
  })

  it('renders ticket statistics values', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('28')
    expect(wrapper.text()).toContain('98')
    expect(wrapper.text()).toContain('67')
    expect(wrapper.text()).toContain('4000')
  })

  it('calls fetchTickets on mounted', () => {
    createWrapper()

    expect(fetchTicketsMock).toHaveBeenCalledTimes(1)
  })

  it('renders page title', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('Liste des tickets')
  })

  it('renders ticket table', () => {
    const wrapper = createWrapper()

    expect(wrapper.find('.ticket-table').exists()).toBe(true)
  })

  it('passes tickets to TicketTable', () => {
    const wrapper = createWrapper()

    const rows = wrapper.findAll('.ticket-row')

    expect(rows.length).toBe(2)

    expect(wrapper.text()).toContain('Bug connexion')
    expect(wrapper.text()).toContain('Erreur PDF')
  })

  it('renders all table headers', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('ID')
    expect(wrapper.text()).toContain('Objet')
    expect(wrapper.text()).toContain('Demandeur')
    expect(wrapper.text()).toContain('Status')
    expect(wrapper.text()).toContain('Priorité')
    expect(wrapper.text()).toContain('Assigné à')
  })

  it('contains sortable headers configuration', () => {
    const wrapper = createWrapper()

    const headers = wrapper.findAll('.header-row')

    expect(headers.length).toBe(6)
  })

  it('renders component without crash when tickets are empty', () => {
    ticketsMock.value = []

    const wrapper = createWrapper()

    expect(wrapper.find('.ticket-table').exists()).toBe(true)
    expect(wrapper.findAll('.ticket-row').length).toBe(0)
  })

  it('renders correctly with one ticket', () => {
    ticketsMock.value = [
      {
        id: 99,
        objet: 'Test unique',
        demandeur: 'Alice',
        status: 'Résolu',
        priorite: 'Faible',
        assigne: 'Bob',
      },
    ]

    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('Test unique')
    expect(wrapper.findAll('.ticket-row').length).toBe(1)
  })
})
