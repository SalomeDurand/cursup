import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StudentFileComponent from '@/components/secretariat/StudentFileComponent.vue'
import {nextTick} from "vue";
interface StudentFileExposed {
  selectedStudentId: number | null;
  startEdit: (section: string) => void;
}
const mockProps = {
  personalInfo: [
    { label: 'Nom', value: 'Dupont' },
    { label: 'Prénom', value: 'Jean' }
  ],
  academicInfo: {
    generalData: [
      { label: 'Niveau', value: 'L3' },
      { label: 'Filière', value: 'Informatique' }
    ],
    previousExperience: [
      {
        id: 1,
        title: 'Lycée Victor Hugo',
        details: [
          { label: 'Année', value: '2020-2021' },
          { label: 'Diplôme', value: 'BAC S' }
        ]
      },
      {
        id: 2,
        title: 'Université Paris',
        details: [
          { label: 'Année', value: '2021-2023' },
          { label: 'Diplôme', value: 'DUT Info' }
        ]
      }
    ]
  }
}

describe('StudentFileComponent', () => {

  describe('Student selection', () => {
    it('should initialize with no student selected', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      expect(wrapper.vm.selectedStudentId).toBeNull()
    })

    it('should select a student when studentModel is used', async () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      const model = wrapper.vm.studentModel(5)
      model.value = true

      expect(wrapper.vm.selectedStudentId).toBe(5)
    })

    it('should return true when checking if student is selected', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.selectedStudentId = 3
      const model = wrapper.vm.studentModel(3)

      expect(model.value).toBe(true)
    })

    it('should return false when checking if student is not selected', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.selectedStudentId = 3
      const model = wrapper.vm.studentModel(5)

      expect(model.value).toBe(false)
    })
  })

  describe('Edit mode management', () => {
    it('should not be in edit mode initially', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      expect(wrapper.vm.editingSection).toBeNull()
    })

    it('should enter edit mode for personal section', async () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.startEdit('personal')

      expect(wrapper.vm.editingSection).toBe('personal')
    })

    it('should enter edit mode for general section', async () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.startEdit('general')

      expect(wrapper.vm.editingSection).toBe('general')
    })

    it('should enter edit mode for experience section', async () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.startEdit('experience')

      expect(wrapper.vm.editingSection).toBe('experience')
    })

    it('should exit edit mode when canceling', async () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.startEdit('personal')
      expect(wrapper.vm.editingSection).toBe('personal')

      wrapper.vm.cancelEdit()
      expect(wrapper.vm.editingSection).toBeNull()
    })

    it('should exit edit mode when saving', async () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.startEdit('general')
      expect(wrapper.vm.editingSection).toBe('general')

      wrapper.vm.saveEdit()
      expect(wrapper.vm.editingSection).toBeNull()
    })
  })

  describe('Accordion toggles', () => {
    it('should initialize with general info section visible', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      expect(wrapper.vm.showGeneral).toBe(true)
    })

    it('should toggle general info section visibility', async () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.showGeneral = false
      expect(wrapper.vm.showGeneral).toBe(false)

      wrapper.vm.showGeneral = true
      expect(wrapper.vm.showGeneral).toBe(true)
    })

    it('should initialize with no experience expanded', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      expect(wrapper.vm.openExperienceId).toBeNull()
    })

    it('should open an experience when toggled', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.toggleExperience(1)

      expect(wrapper.vm.openExperienceId).toBe(1)
    })

    it('should close an open experience when toggled again', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.toggleExperience(1)
      expect(wrapper.vm.openExperienceId).toBe(1)

      wrapper.vm.toggleExperience(1)
      expect(wrapper.vm.openExperienceId).toBeNull()
    })

    it('should switch from one experience to another', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.toggleExperience(1)
      expect(wrapper.vm.openExperienceId).toBe(1)

      wrapper.vm.toggleExperience(2)
      expect(wrapper.vm.openExperienceId).toBe(2)
    })
  })

  describe('UI rendering based on state', () => {
    it('should show edit button when not editing personal section', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })
      expect(wrapper.vm.editingSection).toBeNull()

      const cancelButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('Annuler')
      )

      expect(cancelButton).toBeUndefined()
    })

    it('should show input fields when editing personal section', async () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps });
      const vm = (wrapper.vm as unknown as StudentFileExposed);
      vm.selectedStudentId = 1;
      await nextTick();
      vm.startEdit('personal');
      await nextTick();
      const inputs = wrapper.findAll('input[type="text"]');
      expect(inputs.length).toBeGreaterThanOrEqual(mockProps.personalInfo.length);
    });

    it('should show cancel and save buttons when in edit mode', async () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      wrapper.vm.startEdit('personal')
      await wrapper.vm.$nextTick()

      const cancelButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('Annuler')
      )
      const saveButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('Valider')
      )

      expect(cancelButton).toBeTruthy()
      expect(saveButton).toBeTruthy()
    })

    it('should not show cancel/save buttons when not in edit mode', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      const cancelButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('Annuler')
      )

      expect(cancelButton).toBeFalsy()
    })
  })

  describe('Props rendering', () => {
    it('should render previous experience titles', async () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps });
      const vm = (wrapper.vm as unknown as StudentFileExposed);
      vm.selectedStudentId = 1;
      await nextTick();
      expect(wrapper.text()).toContain('Lycée Victor Hugo');
      expect(wrapper.text()).toContain('Université Paris');
    });
    it('should render academic general data', async () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps });
      (wrapper.vm as StudentFileExposed).selectedStudentId = 1;
      await nextTick();
      expect(wrapper.text()).toContain('Niveau');
      expect(wrapper.text()).toContain('L3');
    });

    it('should render previous experience titles', () => {
      const wrapper = mount(StudentFileComponent, { props: mockProps })

      expect(wrapper.text()).toContain('Lycée Victor Hugo')
      expect(wrapper.text()).toContain('Université Paris')
    })
  })
})
