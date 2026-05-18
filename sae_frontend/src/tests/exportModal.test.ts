import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ExportModal from '@/components/secretariat/ExportModal.vue'

describe('ExportModal', () => {
  const createWrapper = () =>
    mount(ExportModal, {
      props: {
        open: true,
      },
    })

  it('renders component', () => {
    expect(createWrapper().exists()).toBe(true)
  })

  it('renders export content', () => {
    const wrapper = createWrapper()
    expect(wrapper.html()).toBeTruthy()
  })

  it('matches snapshot', () => {
    expect(createWrapper().html()).toMatchSnapshot()
  })
})
