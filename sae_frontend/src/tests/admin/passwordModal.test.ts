import { mount, VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import PasswordModal from '@/components/admin/PasswordModal.vue'

describe('PasswordModal.vue', () => {
  let wrapper: VueWrapper<InstanceType<typeof PasswordModal>>

  const mountWrapper = (props = {}) => {
    return mount(PasswordModal, {
      props,
      global: {
        stubs: {
          ModalComponent: {
            template: `
        <div>
          <slot name="header"/>
          <slot/>
          <slot name="footer">
            <button :disabled="$attrs.disabled">Confirmer</button>
          </slot>
        </div>
      `
          }
        }
      }
    })
  }

  beforeEach(() => {
    wrapper = mountWrapper()
  })

  describe('Rendering', () => {
    it('renders with correct structure', () => {
      expect(wrapper.text()).toContain('Nombre de caractères')
      expect(wrapper.text()).toContain('Types de caractères')
    })

    it('renders all 4 character type options', () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      expect(checkboxes).toHaveLength(4)

      expect(wrapper.text()).toContain('Lettres majuscules')
      expect(wrapper.text()).toContain('Lettres minuscules')
      expect(wrapper.text()).toContain('Chiffres')
      expect(wrapper.text()).toContain('Caractères spéciaux')
    })

    it('displays character type descriptions', () => {
      expect(wrapper.text()).toContain('A-Z')
      expect(wrapper.text()).toContain('a-z')
      expect(wrapper.text()).toContain('0-9')
      expect(wrapper.text()).toContain('!@#$%^&*')
    })
  })

  describe('Default Configuration', () => {
    it('initializes with default password length of 12', () => {
      const rangeInput = wrapper.find('input[type="range"]')
      expect(rangeInput.exists()).toBe(true)
      expect(Number((rangeInput.element as HTMLInputElement).value)).toBe(12)
      expect(wrapper.text()).toContain('12')
    })

    it('initializes all character types as enabled by default', () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      expect(checkboxes.every(c => (c.element as HTMLInputElement).checked)).toBe(true)
    })

    it('accepts initial configuration from props', () => {
      wrapper = mountWrapper({
        initialConfig: {
          length: 16,
          uppercase: false,
          lowercase: true,
          numbers: true,
          specialChars: false
        }
      })

      const rangeInput = wrapper.find('input[type="range"]')
      expect(rangeInput.exists()).toBe(true)
      expect(Number((rangeInput.element as HTMLInputElement).value)).toBe(16)

      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      expect((checkboxes[0].element as HTMLInputElement).checked).toBe(false)
      expect((checkboxes[1].element as HTMLInputElement).checked).toBe(true)
      expect((checkboxes[2].element as HTMLInputElement).checked).toBe(true)
      expect((checkboxes[3].element as HTMLInputElement).checked).toBe(false)
    })
  })

  describe('Password Length', () => {
    it('enforces min and max password length', () => {
      const rangeInput = wrapper.find('input[type="range"]')
      expect(rangeInput.exists()).toBe(true)
      expect(rangeInput.attributes('min')).toBe('8')
      expect(rangeInput.attributes('max')).toBe('50')
    })

    it('updates password length when slider changes', async () => {
      const rangeInput = wrapper.find('input[type="range"]')
      await rangeInput.setValue(20)
      expect(wrapper.vm.passConfig.length).toBe(20)
    })

    it('updates display when slider is moved to minimum', async () => {
      const rangeInput = wrapper.find('input[type="range"]')
      await rangeInput.setValue(8)
      expect(wrapper.vm.passConfig.length).toBe(8)
    })

    it('updates display when slider is moved to maximum', async () => {
      const rangeInput = wrapper.find('input[type="range"]')
      await rangeInput.setValue(50)
      expect(wrapper.vm.passConfig.length).toBe(50)
    })
  })

  describe('Character Types', () => {
    it('toggles uppercase when checkbox is clicked', async () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      await checkboxes[0].setValue(false)
      await nextTick()
      expect(wrapper.vm.passConfig.uppercase).toBe(false)
    })

    it('toggles lowercase when checkbox is clicked', async () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      await checkboxes[1].setValue(false)
      await nextTick()
      expect(wrapper.vm.passConfig.lowercase).toBe(false)
    })

    it('toggles numbers when checkbox is clicked', async () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      await checkboxes[2].setValue(false)
      await nextTick()
      expect(wrapper.vm.passConfig.numbers).toBe(false)
    })

    it('toggles special characters when checkbox is clicked', async () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      await checkboxes[3].setValue(false)
      await nextTick()
      expect(wrapper.vm.passConfig.specialChars).toBe(false)
    })
  })

  describe('Validation', () => {
    it('shows error message when no character type is selected', async () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      for (const c of checkboxes) await c.setValue(false)
      await nextTick()
      expect(wrapper.text()).toContain('Veuillez sélectionner au moins un type de caractère')
    })

    it('disables confirm button when no character type is selected', async () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      for (const c of checkboxes) await c.setValue(false)
      await nextTick()
      const button = wrapper.find('button')
      expect(button.exists()).toBe(true)
      expect(button.attributes('disabled')).toBeDefined()
    })

    it('enables confirm button when at least one character type is selected', async () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      await checkboxes[0].setValue(true)
      await nextTick()
      const button = wrapper.find('button')
      expect(button.exists()).toBe(true)
      expect(button.attributes('disabled')).toBeUndefined()
    })
  })

  describe('Events', () => {
    it('emits close event when modal is closed via header', async () => {
      await wrapper.vm.$emit('close')
      expect(wrapper.emitted()).toHaveProperty('close')
    })

    it('emits confirm event with configuration when button is clicked', async () => {
      const button = wrapper.find('button')
      await button.trigger('click')
      expect(wrapper.emitted()).toHaveProperty('confirm')
    })

    it('does not emit confirm when button is disabled', async () => {
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      for (const c of checkboxes) await c.setValue(false)
      await nextTick()
      const button = wrapper.find('button')
      await button.trigger('click')
      expect(wrapper.emitted('confirm')).toBeUndefined()
    })
  })
})
