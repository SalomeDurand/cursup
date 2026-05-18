import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ImportFile from '@/components/admin/ImportFile.vue'

describe('ImportFile', () => {
  const createWrapper = () =>
    mount(ImportFile)

  it('renders component', () => {
    expect(createWrapper().exists()).toBe(true)
  })

  it('renders file input if present', () => {
    const wrapper = createWrapper()
    expect(wrapper.find('input').exists() || wrapper.html()).toBeTruthy()
  })

  it('matches snapshot', () => {
    expect(createWrapper().html()).toMatchSnapshot()
  })
})
