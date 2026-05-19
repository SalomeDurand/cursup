import { describe, it, expect, vi } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import StudentFile from '@/views/secretariat/StudentFile.vue'

vi.mock('@/components/secretariat/StudentFileComponent.vue', () => ({
  default: {
    name: 'StudentFileComponent',
    template: `
      <div class="student-file-component">
        Student File Component Mock
      </div>
    `,
  },
}))

const createWrapper = (): VueWrapper => {
  return mount(StudentFile)
}

describe('StudentFile', () => {
  it('renders successfully', () => {
    const wrapper = createWrapper()

    expect(wrapper.exists()).toBe(true)
  })

  it('renders StudentFileComponent', () => {
    const wrapper = createWrapper()

    const component = wrapper.find('.student-file-component')

    expect(component.exists()).toBe(true)
  })

  it('contains mocked component text', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain(
      'Student File Component Mock'
    )
  })

  it('renders only one StudentFileComponent', () => {
    const wrapper = createWrapper()

    const components = wrapper.findAll(
      '.student-file-component'
    )

    expect(components.length).toBe(1)
  })

  it('matches component name', () => {
    const wrapper = createWrapper()

    expect(wrapper.findComponent({ name: 'StudentFileComponent' }).exists())
      .toBe(true)
  })

  it('does not render unexpected content', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).not.toContain('Erreur')
    expect(wrapper.text()).not.toContain('404')
  })
})
