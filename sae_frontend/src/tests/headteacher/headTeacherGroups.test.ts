import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, VueWrapper, flushPromises } from '@vue/test-utils'
import { ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import HeadTeacherGroupsView from '@/views/headTeacherViews/HeadTeacherGroupsView.vue'

const difficultyFilterRef = ref('all')

vi.mock('@/util.ts', () => ({
  get difficultyFilter() {
    return difficultyFilterRef
  },
}))

vi.mock('@/services/apiService.ts', () => ({
  default: {
    getStudentGrades: vi.fn().mockResolvedValue([
      {
        studentFirstName: 'Alice',
        studentName: 'Ambert',
        ues: [{ subjects: [{ note: 6 }, { note: 8 }] }],
      },
      {
        studentFirstName: 'Pierre',
        studentName: 'Brun',
        ues: [{ subjects: [{ note: 12 }, { note: 14 }] }],
      },
      {
        studentFirstName: 'Sophie',
        studentName: 'Cazal',
        ues: [{ subjects: [{ note: 4 }, { note: 6 }] }],
      },
      {
        studentFirstName: 'Jean',
        studentName: 'Dupont',
        ues: [{ subjects: [{ note: 8 }, { note: 6 }] }],
      },
      {
        studentFirstName: 'Marie',
        studentName: 'Evrard',
        ues: [{ subjects: [{ note: 16 }, { note: 18 }] }],
      },
    ]),
    get: vi.fn().mockResolvedValue([{}, {}, {}]),
  },
}))

vi.mock('@/stores/studentStore.ts', () => ({
  useStudentStore: vi.fn(() => ({
    students: ref([
      { firstName: 'Alice',  lastName: 'Ambert'  },
      { firstName: 'Pierre', lastName: 'Brun'    },
      { firstName: 'Sophie', lastName: 'Cazal'   },
      { firstName: 'Jean',   lastName: 'Dupont'  },
      { firstName: 'Marie',  lastName: 'Evrard'  },
    ]),
    fetchStudents: vi.fn().mockResolvedValue(undefined),
  })),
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
    props: ['studentData', 'type', 'variant', 'selectedCard', 'modelValue'],
    emits: ['update:model-value'],
    template: `
      <div class="student-card" @click="$emit('update:model-value', true)">
        <span v-if="studentData">{{ studentData.name }}</span>
        <span v-if="type">{{ type }}</span>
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
    stats: {
      suivi: number
      enDifficulte: number
      tauxReussite: string
      annotations: number
    }
  }
  filteredStudents: Array<{
    name: string
    enDifficulte: boolean
  }>
}

const createWrapper = async (): Promise<VueWrapper> => {
  const wrapper = mount(HeadTeacherGroupsView, {
    global: {
      plugins: [createPinia()],
      stubs: { Transition: false },
    },
  })
  await flushPromises()
  return wrapper
}

describe('HeadTeacherGroupsView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    difficultyFilterRef.value = 'all'
    vi.clearAllMocks()
  })

  it('renders quick info cards', async () => {
    const wrapper = await createWrapper()

    const cards = wrapper.findAll('.quick-card')
    expect(cards.length).toBe(4)

    expect(wrapper.text()).toContain('Étudiants suivis')
    expect(wrapper.text()).toContain('Étudiants en difficulté')
    expect(wrapper.text()).toContain('Taux de réussite')
    expect(wrapper.text()).toContain('Annotations')
  })

  it('renders group title', async () => {
    const wrapper = await createWrapper()

    expect(wrapper.text()).toContain('Groupe 3')
  })

  it('renders filter buttons', async () => {
    const wrapper = await createWrapper()

    expect(wrapper.text()).toContain('Tous')
    expect(wrapper.text()).toContain('En difficulté')
    expect(wrapper.text()).toContain('Normaux')
  })

  it('renders students of the default group', async () => {
    const wrapper = await createWrapper()

    expect(wrapper.text()).toContain('Alice Ambert')
    expect(wrapper.text()).toContain('Jean Dupont')
  })

  it('changes active card when setActiveCard is called', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    vm.setActiveCard(1)

    expect(vm.activeCard).toBe(1)
    expect(vm.selectedCard).toBe(1)
  })

  it('changes selected group when active card changes to index 1', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    vm.setActiveCard(1)

    expect(vm.selectedGroup.label).toBe('Groupe 1')
  })

  it('changes selected group when active card changes to index 2', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    vm.setActiveCard(2)

    expect(vm.selectedGroup.label).toBe('Groupe 2')
  })

  it('opens student panel when mobile button is clicked', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    expect(vm.studentPanelOpen).toBe(false)

    const button = wrapper.find('button')
    await button.trigger('click')

    expect(vm.studentPanelOpen).toBe(true)
  })

  it('default selected group (index 0 = Groupe 3) has correct vm stats', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    expect(vm.selectedGroup.stats.suivi).toBe(2)
    expect(vm.selectedGroup.stats.enDifficulte).toBe(2)
    expect(vm.selectedGroup.stats.tauxReussite).toBe('0%')
  })

  it('filters students in difficulty', async () => {
    difficultyFilterRef.value = 'enDifficulte'
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    expect(vm.filteredStudents.length).toBe(2)
    expect(vm.filteredStudents.every((s) => s.enDifficulte)).toBe(true)
  })

  it('filters normal students', async () => {
    difficultyFilterRef.value = 'normal'
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    expect(vm.filteredStudents.length).toBe(0)
  })

  it('shows all students with all filter', async () => {
    difficultyFilterRef.value = 'all'
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    expect(vm.filteredStudents.length).toBe(2)
  })

  it('renders mobile filter button', async () => {
    const wrapper = await createWrapper()

    expect(wrapper.text()).toContain('Filtrer par matière')
  })

  it('renders multiple student cards', async () => {
    const wrapper = await createWrapper()

    const cards = wrapper.findAll('.student-card')
    expect(cards.length).toBeGreaterThan(2)
  })

  it('displays Groupe 1 after selecting index 1', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    vm.setActiveCard(1)

    expect(vm.selectedGroup.label).toBe('Groupe 1')
  })

  it('displays Groupe 2 after selecting index 2', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    vm.setActiveCard(2)

    expect(vm.selectedGroup.label).toBe('Groupe 2')
  })

  it('contains panel component', async () => {
    const wrapper = await createWrapper()

    expect(wrapper.find('.student-panel').exists()).toBe(true)
  })

  it('Groupe 1 (index 1) has correct stats: 2 suivis, 0 en difficulté, 100% réussite', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    vm.setActiveCard(1)

    expect(vm.selectedGroup.stats.suivi).toBe(2)
    expect(vm.selectedGroup.stats.enDifficulte).toBe(0)
    expect(vm.selectedGroup.stats.tauxReussite).toBe('100%')
  })

  it('Groupe 2 (index 2) has correct stats: 1 suivi, 1 en difficulté, 0% réussite', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    vm.setActiveCard(2)

    expect(vm.selectedGroup.stats.suivi).toBe(1)
    expect(vm.selectedGroup.stats.enDifficulte).toBe(1)
    expect(vm.selectedGroup.stats.tauxReussite).toBe('0%')
  })

  it('annotations count comes from api response', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    expect(vm.selectedGroup.stats.annotations).toBe(3)
  })
})
