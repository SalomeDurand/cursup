import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StudentPanelComponent from '@/components/student/sutdentPanelComponent.vue'

describe('StudentPanelComponent.vue', () => {
  it('renders slot title and content', () => {
    const wrapper = mount(StudentPanelComponent, {
      slots: {
        title: '<h1 data-test="title">Titre</h1>',
        content: '<p data-test="content">Contenu</p>',
      },
    })

    expect(wrapper.find('[data-test="title"]').exists()).toBe(true)
    expect(wrapper.find('[data-test="content"]').exists()).toBe(true)
  })

  it('renders container element', () => {
    const wrapper = mount(StudentPanelComponent, {
      slots: {
        title: '<div>Title</div>',
        content: '<div>Content</div>',
      },
    })

    expect(wrapper.classes()).toContain('flex')
    expect(wrapper.classes()).toContain('flex-col')
    expect(wrapper.classes()).toContain('bg-white')
  })
})
