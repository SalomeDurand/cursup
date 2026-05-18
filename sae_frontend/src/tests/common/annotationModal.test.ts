import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AnnotationModal from '@/components/secretariat/AnnotationModal.vue'

describe('AnnotationModal', () => {
  const createWrapper = () =>
    mount(AnnotationModal, {
      props: {
        open: true,
      },
    })

  it('renders component', () => {
    expect(createWrapper().exists()).toBe(true)
  })

  it('renders annotation modal content', () => {
    const wrapper = createWrapper()
    expect(wrapper.html()).toBeTruthy()
  })

  it('matches snapshot', () => {
    expect(createWrapper().html()).toMatchSnapshot()
  })
})
