import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { ref } from 'vue'
import HeadTeacherGroupsView from '@/views/headTeacherViews/HeadTeacherGroupsView.vue'

vi.mock('@/util.ts', () => ({
  difficultyFilter: ref('all'),
}))

vi.mock('@/components/student/sutdentPanelComponent.vue', () => ({
  default: {
    name: 'SutdentPanelComponent',
    template: `
      <div class="student-panel">
        <slot name="title"></slot>
        <slot name="content"></slot>
      </div>
    `,
  },
}))

vi.mock('@/components/student/StudentCard.vue', () => ({
  default: {
    name: 'StudentCard',
    props: [
      'studentData',
      'type',
      'variant',
      'selectedCard',
      'modelValue',
    ],
    emits: ['update:model-value'],
    template: `
      <div
        class="student-card"
        @click="$emit('update:model-value', true)"
      >
        <span v-if="studentData">
          {{ studentData.name }}
        </span>

        <span v-if="type">
          {{ type }}
        </span>
      </div>
    `,
  },
}))

vi.mock('@/components/QuickInfoCard.vue', () => ({
  default: {
    name: 'QuickInfoCard',
    props: ['title', 'data'],
    template: `
      <div class="quick-card">
        <span>{{ title }}</span>
        <span>{{ data }}</span>
      </div>
    `,
  },
}))

type HeadTeacherVm = {
  activeCard: number
  selectedCard: number
  studentPanelOpen: boolean
  setActiveCard: (index: number) => void
  selectedGroup: {
    label: string
  }
  filteredStudents: Array<{
    name: string
    enDifficulte: boolean
  }>
}

const createWrapper = (): VueWrapper => {
  return mount(HeadTeacherGroupsView, {
    global: {
      stubs: {
        Transition: false,
      },
    },
  })
}

describe('HeadTeacherGroupsView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders quick info cards', () => {
    const wrapper = createWrapper()

    const cards = wrapper.findAll('.quick-card')

    expect(cards.length).toBe(4)

    expect(wrapper.text()).toContain('Étudiants suivis')
    expect(wrapper.text()).toContain('Étudiants en difficulté')
    expect(wrapper.text()).toContain('Taux de réussite')
    expect(wrapper.text()).toContain('Annotations')
  })

  it('renders group title', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('Groupe A')
  })

  it('renders filter buttons', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('Tous')
    expect(wrapper.text()).toContain('En difficulté')
    expect(wrapper.text()).toContain('Normaux')
  })

  it('renders students', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('Sophie Leclerc')
    expect(wrapper.text()).toContain('Pierre Durant')
  })

  it('changes active card when setActiveCard is called', () => {
    const wrapper = createWrapper()

    const vm = wrapper.vm as unknown as HeadTeacherVm

    vm.setActiveCard(1)

    expect(vm.activeCard).toBe(1)
    expect(vm.selectedCard).toBe(1)
  })

  it('changes selected group when active card changes', () => {
    const wrapper = createWrapper()

    const vm = wrapper.vm as unknown as HeadTeacherVm

    vm.setActiveCard(2)

    expect(vm.selectedGroup.label).toBe('Groupe C')
  })

  it('opens student panel', async () => {
    const wrapper = createWrapper()

    const vm = wrapper.vm as unknown as HeadTeacherVm

    expect(vm.studentPanelOpen).toBe(false)

    const button = wrapper.find('button')

    await button.trigger('click')

    expect(vm.studentPanelOpen).toBe(true)
  })

  it('renders statistics for selected group', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('20')
    expect(wrapper.text()).toContain('2')
    expect(wrapper.text()).toContain('95%')
    expect(wrapper.text()).toContain('3')
  })

  it('filters students in difficulty', async () => {
    const utilModule = await import('@/util.ts')

    utilModule.difficultyFilter.value = 'enDifficulte'

    const wrapper = createWrapper()

    const vm = wrapper.vm as unknown as HeadTeacherVm

    expect(vm.filteredStudents.length).toBe(2)

    expect(
      vm.filteredStudents.every((s) => s.enDifficulte)
    ).toBe(true)
  })

  it('filters normal students', async () => {
    const utilModule = await import('@/util.ts')

    utilModule.difficultyFilter.value = 'normal'

    const wrapper = createWrapper()

    const vm = wrapper.vm as unknown as HeadTeacherVm

    expect(vm.filteredStudents.length).toBe(0)
  })

  it('shows all students with all filter', async () => {
    const utilModule = await import('@/util.ts')

    utilModule.difficultyFilter.value = 'all'

    const wrapper = createWrapper()

    const vm = wrapper.vm as unknown as HeadTeacherVm

    expect(vm.filteredStudents.length).toBe(2)
  })

  it('renders mobile filter button', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('Filtrer par matière')
  })

  it('renders multiple student cards', () => {
    const wrapper = createWrapper()

    const cards = wrapper.findAll('.student-card')

    expect(cards.length).toBeGreaterThan(2)
  })

  it('displays Groupe B statistics after selection', () => {
    const wrapper = createWrapper()

    const vm = wrapper.vm as unknown as HeadTeacherVm

    vm.setActiveCard(1)

    expect(vm.selectedGroup.label).toBe('Groupe B')
  })

  it('displays Groupe C statistics after selection', () => {
    const wrapper = createWrapper()

    const vm = wrapper.vm as unknown as HeadTeacherVm

    vm.setActiveCard(2)

    expect(vm.selectedGroup.label).toBe('Groupe C')
  })

  it('contains panel component', () => {
    const wrapper = createWrapper()

    expect(wrapper.find('.student-panel').exists()).toBe(true)
  })
})
