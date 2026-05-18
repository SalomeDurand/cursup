import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import StudentFollow from '@/views/secretariat/StudentFollow.vue'

vi.mock('@/services/apiService.ts', () => ({
  default: {
    getStudentList: vi.fn().mockResolvedValue([
      { lastName: 'Durandal', firstName: 'Hervé' },
      { lastName: 'Dupont', firstName: 'Marie' },
    ]),
    getCompanyResources: vi.fn().mockResolvedValue([
      {
        student_last_name: 'Durandal',
        student_first_name: 'Hervé',
        status: 'Validé',
        company_name: 'Requea',
        tutors: 'Alice Martin',
        start_date: 'Janvier',
        end_date: 'Juin 2024',
      },
      {
        student_last_name: 'Dupont',
        student_first_name: 'Marie',
        status: 'En cours',
        company_name: 'Sopra Steria',
        tutors: 'Jean Dupont',
        start_date: 'Septembre 2023',
        end_date: 'Août 2024',
      },
    ]),
  },
}))

vi.mock('~icons/material-symbols/expand-more-rounded', () => ({
  default: { name: 'ExpandMore', template: '<span />' },
}))
vi.mock('~icons/material-symbols/man', () => ({
  default: { name: 'BaseUser', template: '<span />' },
}))

vi.mock('@/components/student/AnnotationComponent.vue', () => ({
  default: {
    name: 'AnnotationComponent',
    template: '<div class="annotation">{{ label }}</div>',
    props: ['type', 'label'],
  },
}))

vi.mock('@/components/secretariat/AnnotationModal.vue', () => ({
  default: {
    name: 'AnnotationModal',
    template: `
      <div v-if="isOpen" class="annotation-modal">
        <button @click="$emit('close')">Close</button>
        <button @click="$emit('save', { type: 'positive', label: 'Test annotation' })">Save</button>
      </div>
    `,
    props: ['isOpen'],
    emits: ['close', 'save'],
  },
}))

vi.mock('vue-router', () => ({
  useRoute: () => ({ query: {} }),
}))

const mountComponent = async () => {
  const wrapper = mount(StudentFollow)
  await flushPromises()
  return wrapper
}

describe('StudentFollow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Component Initialization', () => {
    it('should render the component', async () => {
      const wrapper = await mountComponent()
      expect(wrapper.exists()).toBe(true)
    })

    it('should display search input', async () => {
      const wrapper = await mountComponent()
      const input = wrapper.find('input[type="text"]')
      expect(input.exists()).toBe(true)
      expect(input.attributes('placeholder')).toContain('Rechercher')
    })

    it('should show waiting message when no student is selected', async () => {
      const wrapper = await mountComponent()
      expect(wrapper.text()).toContain('En attente d\'une recherche')
    })

    it('should load students from API on mount', async () => {
      const wrapper = await mountComponent()
      expect(wrapper.vm.students.length).toBe(2)
      expect(wrapper.vm.students[0].lastName).toBe('Durandal')
      expect(wrapper.vm.students[1].lastName).toBe('Dupont')
    })

    it('should have empty search query initially', async () => {
      const wrapper = await mountComponent()
      expect(wrapper.vm.searchQuery).toBe('')
    })

    it('should have isOpen as false initially', async () => {
      const wrapper = await mountComponent()
      expect(wrapper.vm.isOpen).toBe(false)
    })

    it('should have isModalOpen as false initially', async () => {
      const wrapper = await mountComponent()
      expect(wrapper.vm.isModalOpen).toBe(false)
    })
  })

  describe('Search Functionality', () => {
    it('should not select student with empty search', async () => {
      const wrapper = await mountComponent()
      expect(wrapper.vm.selectedStudent).toBeNull()
    })

    it('should find student by last name', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.vm.selectedStudent).not.toBeNull()
      expect(wrapper.vm.selectedStudent?.lastName).toBe('Durandal')
    })

    it('should find student by last name case-insensitive', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'DUPONT'
      await nextTick()
      expect(wrapper.vm.selectedStudent).not.toBeNull()
      expect(wrapper.vm.selectedStudent?.lastName).toBe('Dupont')
    })

    it('should find student by studentId', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal_Hervé'
      await nextTick()
      expect(wrapper.vm.selectedStudent?.lastName).toBe('Durandal')
    })

    it('should find first matching student with partial name', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durand'
      await nextTick()
      expect(wrapper.vm.selectedStudent?.lastName).toBe('Durandal')
    })

    it('should return undefined for non-matching search', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'nonexistent'
      await nextTick()
      expect(wrapper.vm.selectedStudent).toBeUndefined()
    })

    it('should update selected student when search changes', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.vm.selectedStudent?.firstName).toBe('Hervé')

      wrapper.vm.searchQuery = 'Dupont'
      await nextTick()
      expect(wrapper.vm.selectedStudent?.firstName).toBe('Marie')
    })

    it('should clear student selection when search is emptied', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.vm.selectedStudent).not.toBeNull()

      wrapper.vm.searchQuery = ''
      await nextTick()
      expect(wrapper.vm.selectedStudent).toBeNull()
    })
  })

  describe('Display - Administrative Data', () => {
    it('should display admin data when student is selected', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.text()).toContain('Données administratives')
      expect(wrapper.text()).toContain('Durandal')
      expect(wrapper.text()).toContain('Hervé')
    })

    it('should display student ID', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.text()).toContain('Durandal_Hervé')
    })

    it('should display birth date placeholder', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.text()).toContain('Non renseigné')
    })

    it('should display default user icon when no photo', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.findAll('img').length).toBe(0)
    })

    it('should display photo if available', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.students[0].photo = 'https://example.com/photo.jpg'
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      const img = wrapper.find('img[alt="Photo de l\'étudiant"]')
      expect(img.exists()).toBe(true)
      expect(img.attributes('src')).toBe('https://example.com/photo.jpg')
    })
  })

  describe('Display - Internship Section', () => {
    it('should display internship type', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.text()).toContain('Stage')
    })

    it('should display internship status', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.text()).toContain('Validé')
    })

    it('should toggle internship details on button click', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.vm.isOpen).toBe(false)
      const expandButton = wrapper.find('button')
      await expandButton.trigger('click')
      expect(wrapper.vm.isOpen).toBe(true)

      await expandButton.trigger('click')
      expect(wrapper.vm.isOpen).toBe(false)
    })

    it('should display internship details when expanded', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      wrapper.vm.isOpen = true
      await nextTick()

      expect(wrapper.text()).toContain('Requea')
      expect(wrapper.text()).toContain('Alice Martin')
    })

    it('should display "Aucun stage trouvé" when no internship', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.students[1].internship = null
      wrapper.vm.searchQuery = 'Dupont'
      await nextTick()
      expect(wrapper.text()).toContain('Aucun stage trouvé')
    })

    it('should handle different internship statuses', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Dupont'
      await nextTick()
      expect(wrapper.text()).toContain('En cours')
    })
  })

  describe('Annotations Section', () => {
    it('should display annotations heading', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.text()).toContain('Annotations pédagogiques')
    })

    it('should display add annotation button', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      const addButton = wrapper.findAll('button').find(b => b.text().includes('Ajouter'))
      expect(addButton).toBeDefined()
    })

    it('should display empty state when no annotations', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.text()).toContain('Aucune annotation')
    })

    it('should display existing annotations', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.students[0].annotations = [
        { type: 'positive', content: 'Très bon étudiant', author: '', date: '' },
        { type: 'warning', content: 'Peut mieux faire', author: '', date: ''  },
      ]
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      const annotationComponents = wrapper.findAllComponents({ name: 'AnnotationComponent' })
      expect(annotationComponents.length).toBe(2)
    })
  })

  describe('Modal Interactions', () => {
    it('should open modal when add button is clicked', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      const addButton = wrapper.findAll('button').find(b => b.text().includes('Ajouter'))
      await addButton?.trigger('click')
      expect(wrapper.vm.isModalOpen).toBe(true)
    })

    it('should close modal when close event is emitted', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      wrapper.vm.isModalOpen = true
      await nextTick()

      const closeBtn = wrapper.find('.annotation-modal button')
      await closeBtn.trigger('click')
      await nextTick()
      expect(wrapper.vm.isModalOpen).toBe(false)
    })

    it('should add annotation when handleSaveAnnotation is called', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      const initialCount = wrapper.vm.selectedStudent?.annotations.length ?? 0
      wrapper.vm.handleSaveAnnotation({ type: 'positive', content: 'Nouveau commentaire', author: '', date: ''  })
      await nextTick()

      expect(wrapper.vm.selectedStudent?.annotations.length).toBe(initialCount + 1)
    })

    it('should close modal after saving annotation', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      wrapper.vm.isModalOpen = true
      await nextTick()

      wrapper.vm.handleSaveAnnotation({ type: 'positive', content: 'Test', author: '', date: ''  })
      await nextTick()
      expect(wrapper.vm.isModalOpen).toBe(false)
    })

    it('should not add annotation if no student is selected', async () => {
      const wrapper = await mountComponent()
      const result = wrapper.vm.handleSaveAnnotation({ type: 'positive', content: 'Test', author: '', date: ''  })
      expect(result).toBeUndefined()
    })
  })

  describe('Search Input Integration', () => {
    it('should update searchQuery when input changes', async () => {
      const wrapper = await mountComponent()
      const input = wrapper.find('input[type="text"]')
      await input.setValue('Durandal')
      expect(wrapper.vm.searchQuery).toBe('Durandal')
    })

    it('should display student info when searching', async () => {
      const wrapper = await mountComponent()
      const input = wrapper.find('input[type="text"]')
      await input.setValue('Durandal')
      await nextTick()
      expect(wrapper.text()).toContain('Données administratives')
    })
  })

  describe('Grid Layout', () => {
    it('should display admin section when student selected', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      const sections = wrapper.findAll('section')
      expect(sections.length).toBeGreaterThan(0)
    })

    it('should have responsive grid layout when student selected', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      const mainGrid = wrapper.find('.grid')
      expect(mainGrid.exists()).toBe(true)
    })
  })

  describe('Integration Tests', () => {
    it('should handle complete workflow: search, view, and add annotation', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.vm.selectedStudent?.lastName).toBe('Durandal')

      const initialCount = wrapper.vm.selectedStudent?.annotations.length ?? 0
      wrapper.vm.handleSaveAnnotation({ type: 'positive', content: 'Test workflow', author: '', date: ''  })
      await nextTick()
      expect(wrapper.vm.selectedStudent?.annotations.length).toBe(initialCount + 1)
    })

    it('should handle switching between students', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.vm.selectedStudent?.firstName).toBe('Hervé')

      wrapper.vm.searchQuery = 'Dupont'
      await nextTick()
      expect(wrapper.vm.selectedStudent?.firstName).toBe('Marie')

      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.vm.selectedStudent?.firstName).toBe('Hervé')
    })

    it('should handle multiple annotations per student', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      wrapper.vm.handleSaveAnnotation({ type: 'positive', content: 'First note', author: '', date: ''  })
      wrapper.vm.handleSaveAnnotation({ type: 'warning', content: 'Second note', author: '', date: ''  })
      await nextTick()

      expect(wrapper.vm.selectedStudent?.annotations.length).toBe(2)
    })
  })

  describe('Error Handling', () => {
    it('should handle student with null photo', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.vm.selectedStudent?.photo).toBeNull()
    })

    it('should handle student with empty annotations array', async () => {
      const wrapper = await mountComponent()
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.vm.selectedStudent?.annotations.length).toBe(0)
      expect(wrapper.text()).toContain('Aucune annotation')
    })
  })
})
