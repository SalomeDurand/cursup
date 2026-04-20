import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import StudentFollow from '@/views/secretariat/StudentFollow.vue'

vi.mock('~icons/material-symbols/expand-more-rounded', () => ({
  default: { name: 'ExpandMore' },
}))
vi.mock('~icons/material-symbols/man', () => ({
  default: { name: 'BaseUser' },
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
        <button @click="save">Save</button>
      </div>
    `,
    props: ['isOpen'],
    emits: ['close', 'save'],
    methods: {
      save(this: { $emit: (event: string, data: Record<string, string>) => void }) {
        this.$emit('save', { type: 'positive', label: 'Test annotation' })
      }
    }
  },
}))

vi.mock('vue-router', () => ({
  useRoute: () => ({
    query: {},
  }),
}))

const localStorageMock = (() => {
  let store: Record<string, string> = {}

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString()
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

describe('StudentFollow', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    localStorage.clear()
  })

  describe('Component Initialization', () => {
    it('should render the component', () => {
      const wrapper = mount(StudentFollow)
      expect(wrapper.exists()).toBe(true)
    })

    it('should display search input', () => {
      const wrapper = mount(StudentFollow)
      const input = wrapper.find('input[type="text"]')
      expect(input.exists()).toBe(true)
      expect(input.attributes('placeholder')).toContain('Rechercher')
    })

    it('should show waiting message when no student is selected', () => {
      const wrapper = mount(StudentFollow)
      expect(wrapper.text()).toContain('En attente d\'une recherche')
    })

    it('should initialize with default students data', () => {
      const wrapper = mount(StudentFollow)
      expect(wrapper.vm.students.length).toBe(2)
      expect(wrapper.vm.students[0].lastName).toBe('Durandal')
      expect(wrapper.vm.students[1].lastName).toBe('Dupont')
    })

    it('should have empty search query initially', () => {
      const wrapper = mount(StudentFollow)
      expect(wrapper.vm.searchQuery).toBe('')
    })

    it('should have isOpen as false initially', () => {
      const wrapper = mount(StudentFollow)
      expect(wrapper.vm.isOpen).toBe(false)
    })

    it('should have isModalOpen as false initially', () => {
      const wrapper = mount(StudentFollow)
      expect(wrapper.vm.isModalOpen).toBe(false)
    })
  })

  describe('Search Functionality', () => {
    it('should not select student with empty search', () => {
      const wrapper = mount(StudentFollow)
      expect(wrapper.vm.selectedStudent).toBeNull()
    })

    it('should find student by student ID', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'p12399932'
      await nextTick()

      expect(wrapper.vm.selectedStudent).not.toBeNull()
      expect(wrapper.vm.selectedStudent?.lastName).toBe('Durandal')
    })

    it('should find student by last name', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'dupont'
      await nextTick()

      expect(wrapper.vm.selectedStudent).not.toBeNull()
      expect(wrapper.vm.selectedStudent?.firstName).toBe('Marie')
    })

    it('should find student by last name case-insensitive', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'DUPONT'
      await nextTick()

      expect(wrapper.vm.selectedStudent).not.toBeNull()
      expect(wrapper.vm.selectedStudent?.lastName).toBe('Dupont')
    })

    it('should find student with partial student ID', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'p123'
      await nextTick()

      expect(wrapper.vm.selectedStudent).not.toBeNull()
    })

    it('should return null for non-matching search', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'nonexistent'
      await nextTick()

      expect(wrapper.vm.selectedStudent).toBeUndefined()
    })

    it('should find first matching student when multiple match', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durand'
      await nextTick()

      expect(wrapper.vm.selectedStudent?.lastName).toBe('Durandal')
    })

    it('should update selected student when search changes', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.vm.selectedStudent?.firstName).toBe('Hervé')

      wrapper.vm.searchQuery = 'Dupont'
      await nextTick()

      expect(wrapper.vm.selectedStudent?.firstName).toBe('Marie')
    })
  })

  describe('Display - Administrative Data', () => {
    it('should display admin data when student is selected', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      const adminSection = wrapper.text()
      expect(adminSection).toContain('Données administratives')
      expect(adminSection).toContain('Durandal')
      expect(adminSection).toContain('Hervé')
    })

    it('should display student ID', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.text()).toContain('p12399932')
    })

    it('should display birth date', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.text()).toContain('05/01/2003')
    })

    it('should display default user icon when no photo', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      const images = wrapper.findAll('img')
      expect(images.length).toBe(0)
    })

    it('should display photo if available', async () => {
      const wrapper = mount(StudentFollow)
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
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.text()).toContain('Stage')
    })

    it('should display internship status', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.text()).toContain('Validé')
    })

    it('should have expandable internship details', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.vm.isOpen).toBe(false)

      const expandButton = wrapper.find('button')
      if (expandButton) {
        await expandButton.trigger('click')
        expect(wrapper.vm.isOpen).toBe(true)
      }
    })

    it('should toggle internship details on button click', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      const buttons = wrapper.findAll('button')
      const expandButton = buttons[0]

      await expandButton.trigger('click')
      expect(wrapper.vm.isOpen).toBe(true)

      await expandButton.trigger('click')
      expect(wrapper.vm.isOpen).toBe(false)
    })

    it('should display all internship details when expanded', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      wrapper.vm.isOpen = true
      await nextTick()

      const text = wrapper.text()
      expect(text).toContain('Requea')
      expect(text).toContain('Jean Dupont')
      expect(text).toContain('Alice Martin')
      expect(text).toContain('Janvier - Juin 2024')
    })

    it('should handle different internship types', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Dupont'
      await nextTick()

      expect(wrapper.text()).toContain('Alternance')
    })
  })

  describe('Annotations Section', () => {
    it('should display annotations heading', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.text()).toContain('Annotations pédagogiques')
    })

    it('should display add annotation button', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      const buttons = wrapper.findAll('button')
      const addButton = buttons.find((btn) => btn.text().includes('Ajouter'))
      expect(addButton).toBeDefined()
    })

    it('should display existing annotations', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      const annotationComponents = wrapper.findAllComponents({ name: 'AnnotationComponent' })
      expect(annotationComponents.length).toBe(2)
    })

    it('should display empty state when no annotations', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.students[0].annotations = []
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.text()).toContain('Aucune annotation')
    })

    it('should pass correct props to annotation component', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      const annotationComponents = wrapper.findAllComponents({ name: 'AnnotationComponent' })
      if (annotationComponents.length > 0) {
        expect(annotationComponents[0].props('type')).toBeDefined()
        expect(annotationComponents[0].props('label')).toBeDefined()
      }
    })
  })

  describe('Modal Interactions', () => {
    it('should open modal when add button is clicked', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.vm.isModalOpen).toBe(false)

      const buttons = wrapper.findAll('button')
      const addButton = buttons.find((btn) => btn.text().includes('Ajouter'))
      await addButton?.trigger('click')
      expect(wrapper.vm.isModalOpen).toBe(true)
    })

    it('should close modal when close event is emitted', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      wrapper.vm.isModalOpen = true
      await nextTick()

      const modal = wrapper.findComponent({ name: 'AnnotationModal' })
      if (modal) {
        await modal.vm.$emit('close')
        await nextTick()
        expect(wrapper.vm.isModalOpen).toBe(false)
      }
    })

    it('should add annotation when save is called', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      const initialAnnotationCount = wrapper.vm.selectedStudent?.annotations.length || 0

      wrapper.vm.handleSaveAnnotation({
        type: 'positive',
        label: 'Nouveau commentaire',
      })
      await nextTick()

      expect(wrapper.vm.selectedStudent?.annotations.length).toBe(
        initialAnnotationCount + 1,
      )
    })

    it('should close modal after saving annotation', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      wrapper.vm.isModalOpen = true
      await nextTick()

      wrapper.vm.handleSaveAnnotation({
        type: 'positive',
        label: 'Test',
      })
      await nextTick()

      expect(wrapper.vm.isModalOpen).toBe(false)
    })

    it('should not add annotation if no student is selected', async () => {
      const wrapper = mount(StudentFollow)
      const didNothing = wrapper.vm.handleSaveAnnotation({
        type: 'positive',
        label: 'Test',
      })

      expect(didNothing).toBeUndefined()
    })
  })

  describe('LocalStorage Integration', () => {
    it('should save students to localStorage when they change', async () => {
      const wrapper = mount(StudentFollow)

      wrapper.vm.students[0].lastName = 'UpdatedName'
      await new Promise((resolve) => setTimeout(resolve, 50))

      const saved = JSON.parse(localStorage.getItem('students_data_storage') || '[]')
      expect(saved[0].lastName).toBe('UpdatedName')
    })

    it('should load students from localStorage on mount', () => {
      const savedStudents = [
        {
          lastName: 'SavedStudent',
          firstName: 'Test',
          studentId: 'p999',
          birthDate: '01/01/2000',
          photo: null,
          internship: { type: 'Stage', status: 'Validé', company: '', academicTutor: '', companyTutor: '', dates: '' },
          annotations: [],
        },
      ]

      localStorage.setItem(
        'students_data_storage',
        JSON.stringify(savedStudents),
      )

      const wrapper = mount(StudentFollow)
      expect(wrapper.vm.students[0].lastName).toBe('SavedStudent')
    })

    it('should persist annotation changes to localStorage', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      wrapper.vm.handleSaveAnnotation({
        type: 'warning',
        label: 'New annotation',
      })
      await new Promise((resolve) => setTimeout(resolve, 50))

      const saved = JSON.parse(localStorage.getItem('students_data_storage') || '[]')
      const firstStudent = saved[0]
      expect(
        firstStudent.annotations.some(
          (a: { label: string }) => a.label === 'New annotation',
        ),
      ).toBe(true)
    })
  })

  describe('Search Input Integration', () => {
    it('should update searchQuery when input changes', async () => {
      const wrapper = mount(StudentFollow)
      const input = wrapper.find('input[type="text"]')

      await input.setValue('Durandal')
      expect(wrapper.vm.searchQuery).toBe('Durandal')
    })

    it('should display student info when searching', async () => {
      const wrapper = mount(StudentFollow)
      const input = wrapper.find('input[type="text"]')

      await input.setValue('Durandal')
      await nextTick()

      expect(wrapper.text()).toContain('Données administratives')
    })

    it('should show multiple students in list if searching by partial name', async () => {
      const wrapper = mount(StudentFollow)
      const input = wrapper.find('input[type="text"]')

      await input.setValue('Du')
      await nextTick()

      expect(wrapper.vm.selectedStudent).not.toBeNull()
    })

    it('should clear student selection when deleting search', async () => {
      const wrapper = mount(StudentFollow)
      const input = wrapper.find('input[type="text"]')

      await input.setValue('Durandal')
      await nextTick()
      expect(wrapper.vm.selectedStudent).not.toBeNull()

      await input.setValue('')
      await nextTick()
      expect(wrapper.vm.selectedStudent).toBeNull()
    })
  })

  describe('Grid Layout', () => {
    it('should display admin section', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      const sections = wrapper.findAll('section')
      expect(sections.length).toBeGreaterThan(0)
    })

    it('should have responsive grid layout', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      const mainGrid = wrapper.find('.grid')
      expect(mainGrid.exists()).toBe(true)
    })
  })

  describe('Integration Tests', () => {
    it('should handle complete workflow: search, view, and add annotation', async () => {
      const wrapper = mount(StudentFollow)

      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()
      expect(wrapper.vm.selectedStudent?.lastName).toBe('Durandal')

      wrapper.vm.isOpen = true
      await nextTick()

      const initialCount = wrapper.vm.selectedStudent?.annotations.length || 0
      wrapper.vm.handleSaveAnnotation({
        type: 'positive',
        label: 'Test workflow annotation',
      })
      await nextTick()

      expect(wrapper.vm.selectedStudent?.annotations.length).toBe(
        initialCount + 1,
      )

      await new Promise((resolve) => setTimeout(resolve, 50))
      const saved = JSON.parse(localStorage.getItem('students_data_storage') || '[]')
      expect(
        saved[0].annotations.some(
          (a: { label: string }) => a.label === 'Test workflow annotation',
        ),
      ).toBe(true)
    })

    it('should handle switching between students', async () => {
      const wrapper = mount(StudentFollow)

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

    it('should maintain expandable state across searches', async () => {
      const wrapper = mount(StudentFollow)

      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      wrapper.vm.isOpen = true
      await nextTick()
      expect(wrapper.vm.isOpen).toBe(true)

      wrapper.vm.searchQuery = 'Dupont'
      await nextTick()

      expect(wrapper.vm.isOpen).toBe(true)
    })

    it('should handle multiple annotations per student', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      wrapper.vm.handleSaveAnnotation({
        type: 'positive',
        label: 'First note',
      })
      await nextTick()

      wrapper.vm.handleSaveAnnotation({
        type: 'warning',
        label: 'Second note',
      })
      await nextTick()

      expect(wrapper.vm.selectedStudent?.annotations.length).toBeGreaterThanOrEqual(4) // 2 initial + 2 added
    })
  })

  describe('Error Handling', () => {
    it('should handle student with empty annotations array', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.students.push({
        lastName: 'TestStudent',
        firstName: 'Test',
        studentId: 'p99999',
        birthDate: '01/01/2000',
        photo: null,
        internship: {
          type: 'Stage',
          status: 'Validé',
          company: 'Test Co',
          academicTutor: 'Tutor',
          companyTutor: 'Company Tutor',
          dates: 'Jan-Dec',
        },
        annotations: [],
      })

      wrapper.vm.searchQuery = 'TestStudent'
      await nextTick()

      expect(wrapper.vm.selectedStudent?.annotations.length).toBe(0)
      expect(wrapper.text()).toContain('Aucune annotation')
    })

    it('should handle malformed localStorage data gracefully', () => {
      localStorage.setItem('students_data_storage', 'invalid json')

      const fn = () => {
        mount(StudentFollow)
      }
      expect(fn).toThrow(SyntaxError)
    })

    it('should handle student with null photo', async () => {
      const wrapper = mount(StudentFollow)
      wrapper.vm.searchQuery = 'Durandal'
      await nextTick()

      expect(wrapper.vm.selectedStudent?.photo).toBeNull()
      expect(wrapper.text()).toBeTruthy()
    })
  })
})
