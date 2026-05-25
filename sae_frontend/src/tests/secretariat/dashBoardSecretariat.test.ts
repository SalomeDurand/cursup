import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import DashBoardSecretariat from '@/views/secretariat/DashBoardSecretariat.vue'

const pushMock = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: pushMock,
  }),
  useRoute: () => ({ path: '/' }),
}))

vi.mock('@/components/QuickInfoCard.vue', () => ({
  default: {
    name: 'QuickInfoCard',
    props: ['title', 'data'],
    template: `<div class="quick-card">{{ title }}</div>`,
  },
}))

const createWrapper = (): VueWrapper => {
  return mount(DashBoardSecretariat, {
    global: {
      stubs: {
        RouterLink: true,
        RouterView: true,
      },
    },
  })
}

type DashboardVm = {
  isModalOpen: boolean
  selectedItem: {
    id: number
    title: string
    subtitle: string
    filename: string
    type: 'import' | 'export'
  } | null
}

describe('DashboardSecretariat', () => {
  beforeEach(() => {
    pushMock.mockClear()
  })

  it('renders quick info cards', () => {
    const wrapper = createWrapper()

    const cards = wrapper.findAll('.quick-card')

    expect(cards.length).toBe(4)
    expect(cards[0].text()).toContain('Étudiants actifs')
    expect(cards[1].text()).toContain("Étudiant en cours d'inscription")
    expect(cards[2].text()).toContain('Taux de réussite')
    expect(cards[3].text()).toContain('Insertion pro')
  })

  it('does not navigate when input is empty', async () => {
    const wrapper = createWrapper()

    await wrapper.find('input').setValue('   ')
    const button = wrapper
      .findAll('button')
      .find(b => b.text().includes('Consulter Dossier'))

    await button!.trigger('click')
    expect(pushMock).not.toHaveBeenCalled()
  })

  it('navigates when input is valid', async () => {
    const wrapper = createWrapper()

    const input = wrapper.find('input')

    await input.setValue('John Doe')
    await input.trigger('input')

    const button = wrapper
      .findAll('button')
      .find(b => b.text().includes('Consulter Dossier'))

    await button!.trigger('click')
    expect(pushMock).toHaveBeenCalledWith({
      name: 'student-follow',
      query: { q: 'John Doe' },
    })
  })

  it('navigates on Enter key', async () => {
    const wrapper = createWrapper()

    const input = wrapper.find('input')
    await input.setValue('Jane')

    await input.trigger('keyup.enter')

    expect(pushMock).toHaveBeenCalledWith({
      name: 'student-follow',
      query: { q: 'Jane' },
    })
  })

  it('renders history items', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('Synchronisation des données')
    expect(wrapper.text()).toContain('Export liste étudiants')
    expect(wrapper.text()).toContain('Mise à jour des notes')
  })

  it('opens modal on details click', async () => {
    const wrapper = createWrapper()

    const vm = wrapper.vm as unknown as DashboardVm

    const detailsBtn = wrapper
      .findAll('button')
      .find(b => b.text().includes('Détails'))

    expect(detailsBtn).toBeTruthy()

    await detailsBtn!.trigger('click')

    expect(vm.isModalOpen).toBe(true)
    expect(vm.selectedItem).not.toBeNull()
  })

  it('closes modal', async () => {
    const wrapper = createWrapper()

    const detailsBtn = wrapper
      .findAll('button')
      .find(b => b.text().includes('Détails'))

    await detailsBtn!.trigger('click')
    expect(wrapper.find('.fixed').exists()).toBe(true)

    const closeBtn = wrapper.find('.fixed button')
    await closeBtn.trigger('click')

    await wrapper.vm.$nextTick()

    expect(wrapper.find('.fixed').exists()).toBe(false)
  })

  it('trigger download without crash', async () => {
    const wrapper = createWrapper()

    const btn = wrapper
      .findAll('button')
      .find(b => b.text().includes('Téléchargement'))

    expect(btn).toBeTruthy()

    await btn!.trigger('click')

    expect(true).toBe(true)
  })
})
