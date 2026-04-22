import { mount } from '@vue/test-utils'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import { createRouter, createMemoryHistory } from 'vue-router'
import { markRaw, nextTick } from 'vue'
import flushPromises from 'flush-promises'

const DummyIcon = markRaw({ template: '<svg />' })

describe('ElementSidebar.vue', () => {
  let router: ReturnType<typeof createRouter>

  beforeEach(async () => {
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<div />' } },
        { path: '/dashboard', component: { template: '<div />' } },
      ],
    })

    router.push('/')
    await router.isReady()
  })

  it('sets isActive and calls router.push when clicked', async () => {
    const wrapper = mount(ElementSidebar, {
      props: {
        label: 'Dashboard',
        href: '/dashboard',
        icon: DummyIcon,
      },
      global: {
        plugins: [router],
      },
    })

    await wrapper.find('a').trigger('click')

    await flushPromises()
    await nextTick()

    expect(router.currentRoute.value.path).toBe('/dashboard')

    const vm = wrapper.vm as unknown as { isActive: boolean }
    expect(vm.isActive).toBe(true)
  })
})
