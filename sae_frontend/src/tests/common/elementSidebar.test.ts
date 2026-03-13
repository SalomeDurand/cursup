import { mount } from '@vue/test-utils'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import { vi } from 'vitest'
import { createRouter, createMemoryHistory } from 'vue-router'
import { markRaw } from 'vue'

const mockRouterPush = vi.fn()
const router = createRouter({
  history: createMemoryHistory(),
  routes: [],
})
router.push = mockRouterPush

const DummyIcon = markRaw({ template: '<svg />' })

describe('ElementSidebar.vue', () => {
  let wrapper: ReturnType<typeof mount>

  beforeEach(() => {
    wrapper = mount(ElementSidebar, {
      props: {
        label: 'Dashboard',
        href: '/dashboard',
        icon: DummyIcon,
      },
      global: {
        plugins: [router],
        stubs: {
          RouterLink: {
            template: '<a><slot /></a>',
          },
        },
      },
    })
  })

  it('sets isActive and calls router.push when clicked', async () => {
    const link = wrapper.find('a')
    const event = { preventDefault: vi.fn() } as unknown as Event
    await link.trigger('click', event)

    const vm = wrapper.vm as unknown as { isActive: boolean }
    expect(vm.isActive).toBe(true)

    expect(mockRouterPush).toHaveBeenCalledWith('/dashboard')
    expect(event.preventDefault).toHaveBeenCalled()
  })
})
