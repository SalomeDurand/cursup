import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StudentFileComponent from '@/components/secretariat/StudentFileComponent.vue'

describe('StudentFileComponent', () => {

  describe('Student selection', () => {
    it('should initialize with no student selected', () => {
      const wrapper = mount(StudentFileComponent)
      expect(wrapper.vm.selectedStudentId).toBeNull()
    })

    it('should select a student when studentModel is used', () => {
      const wrapper = mount(StudentFileComponent)
      const model = wrapper.vm.studentModel(1)
      model.value = true
      expect(wrapper.vm.selectedStudentId).toBe(1)
    })

    it('should return true when checking if student is selected', () => {
      const wrapper = mount(StudentFileComponent)
      wrapper.vm.selectedStudentId = 2
      const model = wrapper.vm.studentModel(2)
      expect(model.value).toBe(true)
    })

    it('should return false when checking if student is not selected', () => {
      const wrapper = mount(StudentFileComponent)
      wrapper.vm.selectedStudentId = 2
      const model = wrapper.vm.studentModel(3)
      expect(model.value).toBe(false)
    })
  })

  describe('Edit mode management', () => {
    it('should not be in edit mode initially', () => {
      const wrapper = mount(StudentFileComponent)
      expect(wrapper.vm.editingSection).toBeNull()
    })

    it('should enter and exit edit mode correctly', () => {
      const wrapper = mount(StudentFileComponent)

      wrapper.vm.startEdit('personal')
      expect(wrapper.vm.editingSection).toBe('personal')

      wrapper.vm.cancelEdit()
      expect(wrapper.vm.editingSection).toBeNull()

      wrapper.vm.startEdit('general')
      expect(wrapper.vm.editingSection).toBe('general')

      wrapper.vm.saveEdit()
      expect(wrapper.vm.editingSection).toBeNull()
    })
  })

  describe('Accordion toggles', () => {
    it('should toggle general info visibility', () => {
      const wrapper = mount(StudentFileComponent)
      expect(wrapper.vm.showGeneral).toBe(true)
      wrapper.vm.showGeneral = false
      expect(wrapper.vm.showGeneral).toBe(false)
      wrapper.vm.showGeneral = true
      expect(wrapper.vm.showGeneral).toBe(true)
    })

    it('should open and close experience sections', () => {
      const wrapper = mount(StudentFileComponent)
      expect(wrapper.vm.openExperienceId).toBeNull()

      wrapper.vm.toggleExperience(0)
      expect(wrapper.vm.openExperienceId).toBe(0)

      wrapper.vm.toggleExperience(0)
      expect(wrapper.vm.openExperienceId).toBeNull()
    })
  })

  describe('Computed values', () => {
    it('should compute personal info for selected student', () => {
      const wrapper = mount(StudentFileComponent)
      wrapper.vm.selectedStudentId = 0
      const info = wrapper.vm.personalInfoComputed
      expect(info.find(f => f.label === 'Prénom')?.value).toBe('Jean')
      expect(info.find(f => f.label === 'Nom')?.value).toBe('Dupond')
    })

    it('should compute academic info for selected student', () => {
      const wrapper = mount(StudentFileComponent)
      wrapper.vm.selectedStudentId = 0
      const info = wrapper.vm.academicInfoComputed
      expect(info.find(f => f.label === 'Niveau')?.value).toBe('BUT 2')
      expect(info.find(f => f.label === 'Moyenne')?.value).toBe('13.7')
    })
  })
})
