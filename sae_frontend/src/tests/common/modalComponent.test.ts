import { mount, VueWrapper } from '@vue/test-utils'
import ModalComponent from '@/components/common/ModalComponent.vue'
import { nextTick } from 'vue'

describe('ModalComponent.vue', () => {
  let wrapper: VueWrapper<InstanceType<typeof ModalComponent>>

  afterEach(() => {
    wrapper?.unmount()
    document.body.innerHTML = ''
    document.body.style.overflow = ''
  })

  it('renders content when isOpen is true', async () => {
    wrapper = mount(ModalComponent, { props: { isOpen: true }, attachTo: document.body })
    await nextTick()
    expect(document.body.innerHTML).toContain('fixed inset-0')
  })

  it('does not render content when isOpen is false', async () => {
    wrapper = mount(ModalComponent, { props: { isOpen: false }, attachTo: document.body })
    await nextTick()
    expect(document.body.innerHTML).not.toContain('fixed inset-0')
  })

  it('emits close event on click', async () => {
    wrapper = mount(ModalComponent, {
      props: { isOpen: true },
      attachTo: document.body,
      slots: {
        header: '<h2>Test Header</h2>'
      }
    })
    await nextTick()

    const button = document.body.querySelector<HTMLButtonElement>('button[aria-label="Fermer"]')
    expect(button).toBeTruthy()
    button!.click()
    await nextTick()

    expect(wrapper.emitted('close')).toBeTruthy()
    expect(wrapper.emitted('close')!.length).toBe(1)
  })

  it('closes when clicking on backdrop if closeOnBackdrop=true', async () => {
    wrapper = mount(ModalComponent, { props: { isOpen: true, closeOnBackdrop: true }, attachTo: document.body })
    await nextTick()

    const backdrop = document.body.querySelector<HTMLElement>('.fixed.inset-0')
    expect(backdrop).toBeTruthy()
    backdrop!.click()
    await nextTick()

    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('does not close when clicking inside modal', async () => {
    wrapper = mount(ModalComponent, { props: { isOpen: true }, attachTo: document.body })
    await nextTick()

    const modal = document.body.querySelector<HTMLElement>('.bg-gray-light-bg')
    expect(modal).toBeTruthy()
    modal!.click()
    await nextTick()

    expect(wrapper.emitted('close')).toBeFalsy()
  })

  it('adds overflow:hidden to body when open and removes it when closed', async () => {
    wrapper = mount(ModalComponent, { props: { isOpen: false }, attachTo: document.body })
    await nextTick()

    expect(document.body.style.overflow).toBe('')

    await wrapper.setProps({ isOpen: true })
    await nextTick()
    await new Promise(resolve => setTimeout(resolve, 10))

    expect(document.body.style.overflow).toBe('hidden')

    await wrapper.setProps({ isOpen: false })
    await nextTick()
    await new Promise(resolve => setTimeout(resolve, 10))

    expect(document.body.style.overflow).toBe('')
  })

  it('closes on Escape key press', async () => {
    wrapper = mount(ModalComponent, { props: { isOpen: true }, attachTo: document.body })
    await nextTick()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()

    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('applies correct size class', async () => {
    wrapper = mount(ModalComponent, { props: { isOpen: true, size: 'xl' }, attachTo: document.body })
    await nextTick()

    const modalDiv = document.body.querySelector<HTMLElement>('.bg-gray-light-bg')
    expect(modalDiv?.classList.contains('max-w-xl')).toBe(true)
  })
})
