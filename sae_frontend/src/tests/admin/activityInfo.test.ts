import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ActivityInfo from '@/components/admin/ActivityInfo.vue'

const MockIcon = {
  template: '<svg data-test="icon" />',
}

describe('ActivityInfo.vue', () => {
  it('renders title and description correctly', () => {
    const wrapper = mount(ActivityInfo, {
      props: {
        title: 'Test Title',
        description: 'Test Description',
        icon: MockIcon,
      },
    })

    expect(wrapper.text()).toContain('Test Title')
    expect(wrapper.text()).toContain('Test Description')
  })

  it('renders icon component', () => {
    const wrapper = mount(ActivityInfo, {
      props: {
        title: 'Title',
        description: 'Desc',
        icon: MockIcon,
      },
    })

    expect(wrapper.find('[data-test="icon"]').exists()).toBe(true)
  })

  it('applies custom iconClass when provided', () => {
    const wrapper = mount(ActivityInfo, {
      props: {
        title: 'Title',
        description: 'Desc',
        icon: MockIcon,
        iconClass: 'text-red-500',
      },
    })

    const icon = wrapper.find('[data-test="icon"]')
    expect(icon.attributes('class')).toContain('text-red-500')
  })

  it('applies custom bgClass when provided', () => {
    const wrapper = mount(ActivityInfo, {
      props: {
        title: 'Title',
        description: 'Desc',
        icon: MockIcon,
        bgClass: 'bg-blue-500',
      },
    })

    const container = wrapper.find('div.flex-shrink-0')
    expect(container.classes()).toContain('bg-blue-500')
  })

  it('uses default background class when bgClass not provided', () => {
    const wrapper = mount(ActivityInfo, {
      props: {
        title: 'Title',
        description: 'Desc',
        icon: MockIcon,
      },
    })

    const container = wrapper.find('div.flex-shrink-0')
    expect(container.classes()).toContain('bg-gray-100')
  })
})
