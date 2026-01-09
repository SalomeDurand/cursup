import { mount } from '@vue/test-utils'
import TabNav from '@/components/common/TabNav.vue'

describe('TabComponent.vue', () => {
  it('renders the label correctly', () => {
    const wrapper = mount(TabNav, {
      props: { label: 'Mon Onglet' }
    })

    expect(wrapper.text()).toBe('Mon Onglet')
  })

  it('applies default href when not provided', () => {
    const wrapper = mount(TabNav, {
      props: { label: 'Test' }
    })

    const link = wrapper.find('a')
    expect(link.attributes('href')).toBe('#')
  })

  it('applies custom href when provided', () => {
    const wrapper = mount(TabNav, {
      props: { label: 'Test', href: '/custom-url' }
    })

    const link = wrapper.find('a')
    expect(link.attributes('href')).toBe('/custom-url')
  })

  it('applies active classes when isActive is true', () => {
    const wrapper = mount(TabNav, {
      props: {
        label: 'Test',
        modelValue: true
      }
    })

    const link = wrapper.find('a')
    expect(link.classes()).toContain('border-blue-primary')
    expect(link.classes()).toContain('text-blue-primary')
    expect(link.classes()).not.toContain('border-transparent')
  })

  it('applies inactive classes when isActive is false', () => {
    const wrapper = mount(TabNav, {
      props: {
        label: 'Test',
        modelValue: false
      }
    })

    const link = wrapper.find('a')
    expect(link.classes()).toContain('border-transparent')
    expect(link.classes()).toContain('text-gray-secondary-text')
    expect(link.classes()).not.toContain('border-blue-primary')
  })

  it('sets isActive to true on click and prevents default', async () => {
    const wrapper = mount(TabNav, {
      props: {
        label: 'Test',
        modelValue: false
      }
    })

    const link = wrapper.find('a')
    await link.trigger('click')

    // Vérifier que le v-model a émis une mise à jour
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')![0]).toEqual([true])
  })

  it('prevents default navigation on click', async () => {
    const wrapper = mount(TabNav, {
      props: {
        label: 'Test',
        href: 'https://example.com'
      }
    })

    const link = wrapper.find('a')
    const event = new Event('click')
    const preventDefaultSpy = vi.spyOn(event, 'preventDefault')

    link.element.dispatchEvent(event)

    expect(preventDefaultSpy).toHaveBeenCalled()
  })
})
