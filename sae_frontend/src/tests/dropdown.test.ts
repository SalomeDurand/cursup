import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import Dropdown from '@/components/dropDown.vue'
import type { ComponentPublicInstance } from 'vue'

interface DropdownInstance extends ComponentPublicInstance {
  isOpen: boolean
  selectedOption: { label: string } | null
  toggleDropdown: () => void
  selectOption: (option: { label: string }) => void
}

describe('Dropdown.vue', () => {
  const defaultOptions = [
    { label: 'Option 1' },
    { label: 'Option 2' },
    { label: 'Option 3' },
  ]

  describe('Initial render', () => {
    it('display the placeholder by default', () => {
      const wrapper = mount(Dropdown)

      expect(wrapper.text()).toContain('Sélectionner')
    })

    it('display the placeholder personalized', () => {
      const wrapper = mount(Dropdown, {
        props: {
          placeholder: 'Choisir une option',
        },
      })

      expect(wrapper.text()).toContain('Choisir une option')
    })

    it('is closed by default', () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      const dropdown = wrapper.find('.absolute.right-0')
      expect(dropdown.exists()).toBe(false)
    })

    it("display the icon arrow", () => {
      const wrapper = mount(Dropdown)

      const chevron = wrapper.find('svg')
      expect(chevron.exists()).toBe(true)
    })
  })

  describe('open and close', () => {
    it('open the dropdown on the click', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      const button = wrapper.find('button')
      await button.trigger('click')

      const dropdown = wrapper.find('.absolute.right-0')
      expect(dropdown.exists()).toBe(true)
    })

    it('close the dropdown at the second click', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      const button = wrapper.find('button')

      await button.trigger('click')
      expect(wrapper.find('.absolute.right-0').exists()).toBe(true)

      await button.trigger('click')
      expect(wrapper.find('.absolute.right-0').exists()).toBe(false)
    })

    it("turn around the icon when open", async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      const button = wrapper.find('button')
      const chevron = wrapper.find('svg')

      // Fermé - pas de rotation
      expect(chevron.classes()).not.toContain('rotate-90')

      // Ouvert - rotation
      await button.trigger('click')
      expect(chevron.classes()).toContain('rotate-90')
    })
  })

  describe('display the options', () => {
    it('display all the options when open', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      const button = wrapper.find('button')
      await button.trigger('click')

      expect(wrapper.text()).toContain('Option 1')
      expect(wrapper.text()).toContain('Option 2')
      expect(wrapper.text()).toContain('Option 3')
    })

    it('display the right nbr of buttons for the options', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      await wrapper.find('button').trigger('click')

      const optionButtons = wrapper.findAll('.py-1 button')
      expect(optionButtons).toHaveLength(3)
    })

    it('handle an empty table of options', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: [],
        },
      })

      await wrapper.find('button').trigger('click')

      const optionButtons = wrapper.findAll('.py-1 button')
      expect(optionButtons).toHaveLength(0)
    })
  })

  describe('Select options', () => {
    it('select an option on the click', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      await wrapper.find('button').trigger('click')

      const optionButtons = wrapper.findAll('.py-1 button')
      await optionButtons[1].trigger('click')

      expect(wrapper.text()).toContain('Option 2')
    })

    it('close the dropdown after selection', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      await wrapper.find('button').trigger('click')

      const optionButtons = wrapper.findAll('.py-1 button')
      await optionButtons[0].trigger('click')

      const dropdown = wrapper.find('.absolute.right-0')
      expect(dropdown.exists()).toBe(false)
    })

    it('highlight the option selected', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      await wrapper.find('button').trigger('click')
      const optionButtons = wrapper.findAll('.py-1 button')
      await optionButtons[1].trigger('click')

      await wrapper.find('button').trigger('click')

      const selectedButton = wrapper.findAll('.py-1 button')[1]
      expect(selectedButton.classes()).toContain('bg-blue-secondary')
      expect(selectedButton.classes()).toContain('text-blue-primary')
    })

    it('change selection when click on another option', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      await wrapper.find('button').trigger('click')
      let optionButtons = wrapper.findAll('.py-1 button')
      await optionButtons[0].trigger('click')
      expect(wrapper.text()).toContain('Option 1')

      await wrapper.find('button').trigger('click')
      optionButtons = wrapper.findAll('.py-1 button')
      await optionButtons[2].trigger('click')
      expect(wrapper.text()).toContain('Option 3')
    })
  })

  describe('Intern functions', () => {
    it('toggleDropdown change to isOpen', () => {
      const wrapper = mount(Dropdown)
      const vm = wrapper.vm as DropdownInstance

      expect(vm.isOpen).toBe(false)

      vm.toggleDropdown()
      expect(vm.isOpen).toBe(true)

      vm.toggleDropdown()
      expect(vm.isOpen).toBe(false)
    })

    it('selectOption define the option selected and close the dropdown', () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })
      const vm = wrapper.vm as DropdownInstance

      vm.isOpen = true
      vm.selectOption(defaultOptions[1])

      expect(vm.selectedOption).toEqual({ label: 'Option 2' })
      expect(vm.isOpen).toBe(false)
    })
  })

  describe('Styles', () => {
    it('hover on main button', () => {
      const wrapper = mount(Dropdown)

      const button = wrapper.find('button')
      expect(button.classes()).toContain('hover:bg-gray-light-bg')
    })

    it('hover on options', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      await wrapper.find('button').trigger('click')

      const optionButton = wrapper.findAll('.py-1 button')[0]
      expect(optionButton.classes()).toContain('hover:bg-gray-light-bg')
    })

    it('right position for the dropdown (absolute right-0)', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      await wrapper.find('button').trigger('click')

      const dropdown = wrapper.find('.absolute.right-0')
      expect(dropdown.exists()).toBe(true)
      expect(dropdown.classes()).toContain('z-10')
      expect(dropdown.classes()).toContain('mt-2')
    })
  })

  describe('Accessibility', () => {
    it('use all the buttons to click', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      await wrapper.find('button').trigger('click')

      const allButtons = wrapper.findAll('button')
      expect(allButtons.length).toBeGreaterThan(0)
    })

    it('display the text of the selected option', async () => {
      const wrapper = mount(Dropdown, {
        props: {
          options: defaultOptions,
        },
      })

      await wrapper.find('button').trigger('click')
      const optionButtons = wrapper.findAll('.py-1 button')
      await optionButtons[0].trigger('click')

      const mainButton = wrapper.find('button')
      expect(mainButton.text()).toContain('Option 1')
    })
  })
})
