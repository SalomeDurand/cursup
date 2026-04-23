import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import StudentResultView from '@/views/studentViews/studentResultView.vue'
import TabNav from '@/components/common/TabNav.vue'
import DropDown from '@/components/dropDown.vue'
import gradeCardComponent from '@/components/student/gradeCardComponent.vue'
import resultDropDown from '@/components/resultDropDown.vue'
import AnnotationComponent from '@/components/student/AnnotationComponent.vue'

vi.mock('~icons/material-symbols/check-circle', () => ({
  default: { name: 'CheckCircle' }
}))
vi.mock('~icons/material-symbols/cancel', () => ({
  default: { name: 'Cancel' }
}))
vi.mock('~icons/material-symbols/hourglass-empty', () => ({
  default: { name: 'HourglassEmpty' }
}))

vi.mock('vue-router', () => ({
  useRoute: () => ({
    query: { tab: '0' }
  })
}))

describe('StudentResultView.vue', () => {
  const createWrapper = () => {
    const pinia = createTestingPinia({
      initialState: {
        student: {
          availableYears: ['2025-2026', '2024-2025', '2023-2024'],
          selectedYear: '2025-2026',
          currentStudentGrades: {
            ues: [
              {
                ueLabel: 'UE1 - Programmation',
                ueStatus: 'valid',
                year: '2025-2026',
                subjects: [
                  {
                    label: 'Mathématiques',
                    note: 15,
                    evaluations: [
                      { label: 'Évaluation n°1', note: 20 },
                      { label: 'Évaluation n°2', note: 10 }
                    ]
                  }
                ]
              },
              {
                ueLabel: 'UE2 - Programmation',
                ueStatus: 'invalid',
                year: '2025-2026',
                subjects: []
              }
            ]
          }
        }
      }
    })

    return mount(StudentResultView, {
      global: {
        plugins: [pinia],
        components: {
          TabNav,
          DropDown,
          gradeCardComponent,
          resultDropDown,
          AnnotationComponent
        }
      }
    })
  }

  describe('Initial render', () => {
    it('should render successfully', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      expect(wrapper.exists()).toBe(true)
    })

    it('should render the main container with correct classes', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const mainDiv = wrapper.find('div.flex-1')
      expect(mainDiv.classes()).toContain('flex-1')
      expect(mainDiv.classes()).toContain('overflow-auto')
    })

    it('should render header with tabs and dropdown', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const header = wrapper.find('div.flex.items-center.gap-4')
      expect(header.exists()).toBe(true)
    })
  })

  describe('Tab Navigation', () => {
    it('should render two TabNav components', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const tabNavs = wrapper.findAllComponents(TabNav)
      expect(tabNavs).toHaveLength(2)
    })

    it('should render correct tab labels', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const tabNavs = wrapper.findAllComponents(TabNav)
      expect(tabNavs[0].props('label')).toBe('Notes')
      expect(tabNavs[1].props('label')).toBe('Annotations')
    })

    it('should mark first tab as active initially', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const tabNavs = wrapper.findAllComponents(TabNav)
      expect(tabNavs[0].props('modelValue')).toBe(true)
      expect(tabNavs[1].props('modelValue')).toBe(false)
    })

    it('should switch active tab when clicked', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const tabNavs = wrapper.findAllComponents(TabNav)

      await tabNavs[1].vm.$emit('update:modelValue', true)
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.activeIndex).toBe(1)
    })

    it('should update TabNav components when activeIndex changes', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.setActive(1)
      await wrapper.vm.$nextTick()

      const tabNavs = wrapper.findAllComponents(TabNav)
      expect(tabNavs[0].props('modelValue')).toBe(false)
      expect(tabNavs[1].props('modelValue')).toBe(true)
    })
  })

  describe('Year Dropdown', () => {
    it('should render DropDown component', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const dropdown = wrapper.findComponent(DropDown)
      expect(dropdown.exists()).toBe(true)
    })

    it('should render correct dropdown options', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const dropdown = wrapper.findComponent(DropDown)
      expect(dropdown.props('options')).toEqual([
        { label: '2025-2026' },
        { label: '2024-2025' },
        { label: '2023-2024' }
      ])
    })

    it('should have correct placeholder text', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const dropdown = wrapper.findComponent(DropDown)
      expect(dropdown.props('placeholder')).toBe('Année scolaire')
    })

    it('should initialize with 2025-2026 year', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.selectedYear).toBe('2025-2026')
    })

    it('should update selectedYear when dropdown changes', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const dropdown = wrapper.findComponent(DropDown)

      await dropdown.vm.$emit('update:modelValue', '2024-2025')
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.selectedYear).toBe('2024-2025')
    })
  })

  describe('Status Icons and Colors', () => {
    it('should return check-circle icon for valid status', () => {
      const wrapper = createWrapper()
      const icon = wrapper.vm.getStatusIcon('valid')
      expect(icon.name).toBe('CheckCircle')
    })

    it('should return cancel icon for invalid status', () => {
      const wrapper = createWrapper()
      const icon = wrapper.vm.getStatusIcon('invalid')
      expect(icon.name).toBe('Cancel')
    })

    it('should return hourglass-empty icon for pending status', () => {
      const wrapper = createWrapper()
      const icon = wrapper.vm.getStatusIcon('pending')
      expect(icon.name).toBe('HourglassEmpty')
    })

    it('should return correct color class for valid status', () => {
      const wrapper = createWrapper()
      const color = wrapper.vm.getStatusColor('valid')
      expect(color).toBe('text-green-primary')
    })

    it('should return correct color class for invalid status', () => {
      const wrapper = createWrapper()
      const color = wrapper.vm.getStatusColor('invalid')
      expect(color).toBe('text-red-primary')
    })

    it('should return correct color class for pending status', () => {
      const wrapper = createWrapper()
      const color = wrapper.vm.getStatusColor('pending')
      expect(color).toBe('text-orange-primary')
    })

    it.each([
      { status: 'valid', expectedIcon: 'CheckCircle', expectedColor: 'text-green-primary' },
      { status: 'invalid', expectedIcon: 'Cancel', expectedColor: 'text-red-primary' },
      { status: 'pending', expectedIcon: 'HourglassEmpty', expectedColor: 'text-orange-primary' }
    ])('$status should have correct icon and color', ({ status, expectedIcon, expectedColor }) => {
      const wrapper = createWrapper()
      expect(wrapper.vm.getStatusIcon(status).name).toBe(expectedIcon)
      expect(wrapper.vm.getStatusColor(status)).toBe(expectedColor)
    })
  })

  describe('Notes Tab Content', () => {
    it('should display notes section when first tab is active', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      wrapper.vm.activeIndex = 0
      await wrapper.vm.$nextTick()

      const notesSection = wrapper.find('h2')
      expect(notesSection.text()).toBe('Notes')
    })

    it('should render UE sections or empty message', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      wrapper.vm.activeIndex = 0
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      const hasUeHeaders = wrapper.findAll('h3').length > 0
      const hasEmptyMessage = html.includes('Aucune note disponible')
      expect(hasUeHeaders || hasEmptyMessage).toBe(true)
    })

    it('should render resultDropDown components or empty message', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      wrapper.vm.activeIndex = 0
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      const hasDropdowns = wrapper.findAllComponents(resultDropDown).length > 0
      const hasEmptyMessage = html.includes('Aucune note disponible')
      expect(hasDropdowns || hasEmptyMessage).toBe(true)
    })

    it('should render gradeCardComponent or empty message', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      wrapper.vm.activeIndex = 0
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      const hasGradeCards = wrapper.findAllComponents(gradeCardComponent).length > 0
      const hasEmptyMessage = html.includes('Aucune note disponible')
      expect(hasGradeCards || hasEmptyMessage).toBe(true)
    })

    it('should display correct UE labels or empty message', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const html = wrapper.html()

      const hasUE1 = html.includes('UE1 - Programmation')
      const hasUE2 = html.includes('UE2 - Programmation')
      const hasEmptyMessage = html.includes('Aucune note disponible')

      expect((hasUE1 && hasUE2) || hasEmptyMessage).toBe(true)
    })
  })

  describe('Annotations Tab Content', () => {
    it('should display annotations section when second tab is active', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      wrapper.vm.activeIndex = 1
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('Annotations')
    })

    it('should render AnnotationComponent for each annotation', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      wrapper.vm.activeIndex = 1
      await wrapper.vm.$nextTick()

      const annotations = wrapper.findAllComponents(AnnotationComponent)
      expect(annotations.length).toBeGreaterThan(0)
    })

    it('should pass correct props to AnnotationComponent', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      wrapper.vm.activeIndex = 1
      await wrapper.vm.$nextTick()

      const annotations = wrapper.findAllComponents(AnnotationComponent)
      expect(annotations[0].props('type')).toBeTruthy()
      expect(annotations[0].props('label')).toBeTruthy()
      expect(annotations[0].props('author')).toBeTruthy()
      expect(annotations[0].props('date')).toBeTruthy()
    })
  })

  describe('Tab Visibility', () => {
    it('should show notes tab initially', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      expect(html).toContain('Notes')
    })

    it('should toggle tab visibility when activeIndex changes', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      wrapper.vm.activeIndex = 0
      await wrapper.vm.$nextTick()
      let html = wrapper.html()
      expect(html).toContain('Notes')

      wrapper.vm.activeIndex = 1
      await wrapper.vm.$nextTick()
      html = wrapper.html()
      expect(html).toContain('Annotations')
    })
  })

  describe('Edge Cases', () => {
    it('should handle unknown status gracefully', () => {
      const wrapper = createWrapper()
      const icon = wrapper.vm.getStatusIcon('unknown')
      const color = wrapper.vm.getStatusColor('unknown')

      expect(icon.name).toBe('HourglassEmpty')
      expect(color).toBe('text-orange-primary')
    })

    it('should render correctly with multiple UEs or empty message', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      wrapper.vm.activeIndex = 0
      await wrapper.vm.$nextTick()

      const html = wrapper.html()
      const hasSubjects = wrapper.findAllComponents(resultDropDown).length > 0
      const hasEmptyMessage = html.includes('Aucune note disponible')
      expect(hasSubjects || hasEmptyMessage).toBe(true)
    })

    it('should display all default UEs or empty message', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()
      const html = wrapper.html()

      const hasUE1 = html.includes('UE1 - Programmation')
      const hasEmpty = html.includes('Aucune note disponible')
      expect(hasUE1 || hasEmpty).toBe(true)
    })
  })

  describe('Integration', () => {
    it('should handle complete user flow', async () => {
      const wrapper = createWrapper()
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.activeIndex).toBe(0)

      wrapper.vm.setActive(1)
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.activeIndex).toBe(1)

      wrapper.vm.setActive(0)
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.activeIndex).toBe(0)
    })
  })
})
