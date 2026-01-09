import { mount } from '@vue/test-utils'
import ImportData from '@/components/admin/ImportData.vue'

describe('FileUpload.vue', () => {
  it('renders the component', () => {
    const wrapper = mount(ImportData, {
      props: { format: 'CSV, XLSX' }
    })

    expect(wrapper.find('.border-dashed').exists()).toBe(true)
    expect(wrapper.text()).toContain('Importez vos données')
  })

  it('displays the accepted format', () => {
    const wrapper = mount(ImportData, {
      props: { format: 'CSV, XLSX, JSON' }
    })

    expect(wrapper.text()).toContain('Formats acceptés : CSV, XLSX, JSON')
  })

  it('has a hidden file input', () => {
    const wrapper = mount(ImportData, {
      props: { format: 'CSV' }
    })

    const fileInput = wrapper.find('input[type="file"]')
    expect(fileInput.exists()).toBe(true)
    expect(fileInput.classes()).toContain('hidden')
  })

  it('triggers file input click when clicking on the drop zone', async () => {
    const wrapper = mount(ImportData, {
      props: { format: 'CSV' }
    })

    const fileInput = wrapper.find('input[type="file"]')
    const clickSpy = vi.spyOn(fileInput.element as HTMLInputElement, 'click')

    // Click sur la zone de drop
    await wrapper.find('.border-dashed').trigger('click')

    expect(clickSpy).toHaveBeenCalled()
  })

  it('triggers file input click when clicking the button', async () => {
    const wrapper = mount(ImportData, {
      props: { format: 'CSV' }
    })

    const fileInput = wrapper.find('input[type="file"]')
    const clickSpy = vi.spyOn(fileInput.element as HTMLInputElement, 'click')

    await wrapper.find('button').trigger('click')

    expect(clickSpy).toHaveBeenCalled()
  })
})
