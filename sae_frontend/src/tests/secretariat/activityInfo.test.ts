import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ActivityInfo from '@/components/secretariat/ActivityInfo.vue'

const MockIcon = {
  template: '<svg data-test="icon" />',
}

describe('secretariat/ActivityInfo.vue', () => {

  it('renders title and description', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'Test Title', description: 'Test Description', icon: MockIcon },
    })
    expect(wrapper.text()).toContain('Test Title')
    expect(wrapper.text()).toContain('Test Description')
  })

  it('renders the icon component', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'Title', description: 'Desc', icon: MockIcon },
    })
    expect(wrapper.find('[data-test="icon"]').exists()).toBe(true)
  })

  it('wraps content in a rounded white card', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'Title', description: 'Desc', icon: MockIcon },
    })
    const root = wrapper.find('div')
    expect(root.classes()).toContain('bg-white')
    expect(root.classes()).toContain('rounded-[24px]')
  })


  it('applies iconClass to the icon', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'Title', description: 'Desc', icon: MockIcon, iconClass: 'text-red-500' },
    })
    expect(wrapper.find('[data-test="icon"]').attributes('class')).toContain('text-red-500')
  })

  it('always keeps base icon size classes alongside iconClass', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'Title', description: 'Desc', icon: MockIcon, iconClass: 'text-blue-300' },
    })
    const cls = wrapper.find('[data-test="icon"]').attributes('class') ?? ''
    expect(cls).toContain('w-7')
    expect(cls).toContain('h-7')
    expect(cls).toContain('text-blue-300')
  })

  it('applies bgClass to the icon wrapper', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'Title', description: 'Desc', icon: MockIcon, bgClass: 'bg-blue-500' },
    })
    expect(wrapper.find('div.flex-shrink-0').classes()).toContain('bg-blue-500')
  })

  it('falls back to bg-gray-100 when bgClass is omitted', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'Title', description: 'Desc', icon: MockIcon },
    })
    expect(wrapper.find('div.flex-shrink-0').classes()).toContain('bg-gray-100')
  })

  it('does NOT apply bg-gray-100 when bgClass is provided', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'Title', description: 'Desc', icon: MockIcon, bgClass: 'bg-green-200' },
    })
    expect(wrapper.find('div.flex-shrink-0').classes()).not.toContain('bg-gray-100')
  })


  it('renders an empty title without crashing', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: '', description: 'Desc', icon: MockIcon },
    })
    expect(wrapper.find('h3').text()).toBe('')
  })

  it('renders an empty description without crashing', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'Title', description: '', icon: MockIcon },
    })
    expect(wrapper.find('p').text()).toBe('')
  })

  it('renders a long title without layout breakage', () => {
    const long = 'A'.repeat(120)
    const wrapper = mount(ActivityInfo, {
      props: { title: long, description: 'Desc', icon: MockIcon },
    })
    expect(wrapper.find('h3').text()).toBe(long)
  })

  it('renders special characters in title and description', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: '<b>Bold</b> & "quotes"', description: "L'apostrophe & <em>tag</em>", icon: MockIcon },
    })
    expect(wrapper.find('h3').text()).toContain('Bold')
    expect(wrapper.find('p').text()).toContain("L'apostrophe")
  })

  it('icon wrapper has fixed size classes', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'Title', description: 'Desc', icon: MockIcon },
    })
    const iconWrapper = wrapper.find('div.flex-shrink-0')
    expect(iconWrapper.classes()).toContain('w-14')
    expect(iconWrapper.classes()).toContain('h-14')
    expect(iconWrapper.classes()).toContain('rounded-full')
  })

  it('title uses h3 tag with correct font classes', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'My Title', description: 'Desc', icon: MockIcon },
    })
    const h3 = wrapper.find('h3')
    expect(h3.exists()).toBe(true)
    expect(h3.classes()).toContain('font-bold')
  })

  it('description uses p tag', () => {
    const wrapper = mount(ActivityInfo, {
      props: { title: 'Title', description: 'My Desc', icon: MockIcon },
    })
    expect(wrapper.find('p').text()).toBe('My Desc')
  })
})
