import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AccessModal from '@/components/admin/AccessModal.vue'

describe('AccessModal', () => {
  const createWrapper = () =>
    mount(AccessModal, {
      props: {
        open: true,
      },
    })

  it('renders component', () => {
    expect(createWrapper().exists()).toBe(true)
  })

  it('renders modal content', () => {
    const wrapper = createWrapper()
    expect(wrapper.html()).toBeTruthy()
  })

  it('matches snapshot', () => {
    expect(createWrapper().html()).toMatchSnapshot()
  })
})
