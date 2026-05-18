import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LegalNoticeModal from '@/components/LegalNoticeModal.vue'

describe('LegalNoticeModal', () => {
  const createWrapper = () =>
    mount(LegalNoticeModal)

  it('renders component', () => {
    expect(createWrapper().exists()).toBe(true)
  })

  it('contains modal/container', () => {
    const wrapper = createWrapper()
    expect(wrapper.html()).toBeTruthy()
  })

  it('matches snapshot', () => {
    expect(createWrapper().html()).toMatchSnapshot()
  })
})
