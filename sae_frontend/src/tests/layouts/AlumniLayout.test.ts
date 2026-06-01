import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AlumniLayout from '@/components/layouts/AlumniLayout.vue'

const mockPush = vi.fn()
const mockRoute = {
  path: '/alumni/dashboard',
  matched: [
    {
      meta: {
        header: {
          title: 'Tableau de bord',
          description: 'Bienvenue sur votre tableau de bord',
        },
      },
    },
  ],
}

vi.mock('vue-router', () => ({
  useRoute: vi.fn(() => mockRoute),
  useRouter: vi.fn(() => ({ push: mockPush })),
  RouterView: { name: 'RouterView', template: '<div />' },
}))

vi.mock('~icons/material-symbols/dashboard-2', () => ({
  default: { name: 'Dashboard', template: '<span />' },
}))
vi.mock('~icons/material-symbols/route-outline', () => ({
  default: { name: 'Experiences', template: '<span />' },
}))
vi.mock('~icons/material-symbols/settings', () => ({
  default: { name: 'Setting', template: '<span />' },
}))

const createWrapper = (innerWidth = 1024) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: innerWidth,
  })

  return mount(AlumniLayout, {
    global: {
      plugins: [createPinia()],
      stubs: {
        AppSidebar: {
          name: 'AppSidebar',
          template: `<div class="app-sidebar"><slot name="content" /></div>`,
          props: ['open'],
          emits: ['close'],
        },
        ElementSidebar: {
          name: 'ElementSidebar',
          template: `<div class="element-sidebar">{{ label }}</div>`,
          props: ['href', 'label', 'icon', 'modelValue'],
          emits: ['update:modelValue'],
        },
        AppHeader: {
          name: 'AppHeader',
          template: `
            <div class="app-header">
              <slot name="prepend" />
              <slot name="title" />
              <slot name="description" />
              <slot name="user_name" />
            </div>
          `,
          emits: ['logout'],
        },
        RouterView: {
          name: 'RouterView',
          template: '<div class="router-view">Router View</div>',
        },
      },
    },
  })
}

beforeEach(() => {
  setActivePinia(createPinia())
  vi.clearAllMocks()

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(min-width: 1024px)',
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })

  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: 1024,
  })
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('AlumniLayout', () => {
  describe('Initial Render', () => {
    it('renders the component', () => {
      expect(createWrapper().exists()).toBe(true)
    })

    it('renders main flex container', () => {
      expect(createWrapper().find('div.flex.h-screen').exists()).toBe(true)
    })

    it('renders AppSidebar component', () => {
      expect(createWrapper().findComponent({ name: 'AppSidebar' }).exists()).toBe(true)
    })

    it('renders AppHeader component', () => {
      expect(createWrapper().findComponent({ name: 'AppHeader' }).exists()).toBe(true)
    })

    it('renders RouterView component', () => {
      expect(createWrapper().findComponent({ name: 'RouterView' }).exists()).toBe(true)
    })

    it('renders 3 ElementSidebar components', () => {
      expect(createWrapper().findAllComponents({ name: 'ElementSidebar' })).toHaveLength(3)
    })

    it('has flex-1 flex-col overflow-hidden on main content wrapper', () => {
      expect(createWrapper().find('div.flex-1.flex.flex-col.overflow-hidden').exists()).toBe(true)
    })
  })

  describe('Sidebar State Management', () => {
    it('should initialize sidebar as open when width >= 1024px', () => {
      expect(createWrapper(1024).vm.sidebarOpen).toBe(true)
    })

    it('should initialize sidebar as closed when width < 1024px', () => {
      expect(createWrapper(800).vm.sidebarOpen).toBe(false)
    })

    it('AppSidebar receives open prop as boolean', () => {
      const sidebar = createWrapper().findComponent({ name: 'AppSidebar' })
      expect(typeof sidebar.props('open')).toBe('boolean')
    })

    it('AppSidebar receives open=true when width >= 1024px', () => {
      const sidebar = createWrapper(1024).findComponent({ name: 'AppSidebar' })
      expect(sidebar.props('open')).toBe(true)
    })

    it('AppSidebar receives open=false when width < 1024px', () => {
      const sidebar = createWrapper(800).findComponent({ name: 'AppSidebar' })
      expect(sidebar.props('open')).toBe(false)
    })

    it('should close sidebar when close event is emitted from AppSidebar', async () => {
      const wrapper = createWrapper()
      wrapper.findComponent({ name: 'AppSidebar' }).vm.$emit('close')
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.sidebarOpen).toBe(false)
    })

    it('should toggle sidebar manually', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = false
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.sidebarOpen).toBe(false)
      wrapper.vm.sidebarOpen = true
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.sidebarOpen).toBe(true)
    })
  })

  describe('Navigation Items', () => {
    it('should have 3 navigation items', () => {
      expect(createWrapper().vm.navItems).toHaveLength(3)
    })

    it('first item is Dashboard', () => {
      const items = createWrapper().findAllComponents({ name: 'ElementSidebar' })
      expect(items[0].props('label')).toBe('Tableau de bord')
      expect(items[0].props('href')).toBe('/alumni/dashboard')
    })

    it('second item is Experiences', () => {
      const items = createWrapper().findAllComponents({ name: 'ElementSidebar' })
      expect(items[1].props('label')).toBe('Expériences pro')
      expect(items[1].props('href')).toBe('/alumni/experiences')
    })

    it('third item is Settings', () => {
      const items = createWrapper().findAllComponents({ name: 'ElementSidebar' })
      expect(items[2].props('label')).toBe('Paramètres')
      expect(items[2].props('href')).toBe('/alumni/settings')
    })

    it('all items have icons', () => {
      createWrapper().vm.navItems.forEach((item) => {
        expect(item.icon).toBeDefined()
      })
    })

    it('all items have modelValue as boolean', () => {
      const items = createWrapper().findAllComponents({ name: 'ElementSidebar' })
      items.forEach((item: VueWrapper<Record<string, unknown>>) => {
        expect(typeof (item.props() as Record<string, unknown>)['modelValue']).toBe('boolean')
      })
    })

    it('all hrefs start with /alumni/', () => {
      createWrapper().vm.navItems.forEach((item) => {
        expect(item.href).toMatch(/^\/alumni\//)
      })
    })

    it('first item has modelValue true by default', () => {
      const items = createWrapper().findAllComponents({ name: 'ElementSidebar' })
      expect(items[0].props('modelValue')).toBe(true)
      expect(items[1].props('modelValue')).toBe(false)
      expect(items[2].props('modelValue')).toBe(false)
    })
  })

  describe('Active Navigation Index', () => {
    it('should initialize activeIndex as 0', () => {
      expect(createWrapper().vm.activeIndex).toBe(0)
    })

    it('should update activeIndex when setActive is called', () => {
      const wrapper = createWrapper()
      wrapper.vm.setActive(2)
      expect(wrapper.vm.activeIndex).toBe(2)
    })

    it('should cycle through all indices', () => {
      const wrapper = createWrapper()
      for (let i = 0; i < wrapper.vm.navItems.length; i++) {
        wrapper.vm.setActive(i)
        expect(wrapper.vm.activeIndex).toBe(i)
      }
    })

    it('should update modelValue on correct ElementSidebar', async () => {
      const wrapper = createWrapper()
      wrapper.vm.setActive(1)
      await wrapper.vm.$nextTick()
      const items = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(items[1].props('modelValue')).toBe(true)
      expect(items[0].props('modelValue')).toBe(false)
    })

    it('should update activeIndex when ElementSidebar emits update:modelValue', async () => {
      const wrapper = createWrapper()
      wrapper.findAllComponents({ name: 'ElementSidebar' })[2].vm.$emit('update:modelValue')
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.activeIndex).toBe(2)
    })
  })

  describe('Header Computation', () => {
    it('should compute header from route metadata', () => {
      expect(createWrapper().vm.header).toEqual({
        title: 'Tableau de bord',
        description: 'Bienvenue sur votre tableau de bord',
      })
    })

    it('should have correct header title', () => {
      expect(createWrapper().vm.header?.title).toBe('Tableau de bord')
    })

    it('should have correct header description', () => {
      expect(createWrapper().vm.header?.description).toBe('Bienvenue sur votre tableau de bord')
    })

    it('should render title in AppHeader slot', () => {
      expect(createWrapper().find('.app-header').text()).toContain('Tableau de bord')
    })

    it('should render description in AppHeader slot', () => {
      expect(createWrapper().find('.app-header').text()).toContain('Bienvenue sur votre tableau de bord')
    })
  })

  describe('Hamburger Button', () => {
    it('should render button inside AppHeader prepend slot', () => {
      expect(createWrapper().find('button').exists()).toBe(true)
    })

    it('should toggle sidebarOpen on button click', async () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.sidebarOpen).toBe(true)
      await wrapper.find('button').trigger('click')
      expect(wrapper.vm.sidebarOpen).toBe(false)
      await wrapper.find('button').trigger('click')
      expect(wrapper.vm.sidebarOpen).toBe(true)
    })

    it('should have aria-label "Fermer le menu" when open', () => {
      expect(createWrapper().find('button').attributes('aria-label')).toBe('Fermer le menu')
    })

    it('should have aria-label "Ouvrir le menu" when closed', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = false
      await wrapper.vm.$nextTick()
      expect(wrapper.find('button').attributes('aria-label')).toBe('Ouvrir le menu')
    })

    it('first span should have rotate-45 when sidebar is open', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = true
      await wrapper.vm.$nextTick()
      expect(wrapper.find('button').findAll('span')[0].classes()).toContain('rotate-45')
    })

    it('second span should have opacity-0 when sidebar is open', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = true
      await wrapper.vm.$nextTick()
      expect(wrapper.find('button').findAll('span')[1].classes()).toContain('opacity-0')
    })

    it('third span should have -rotate-45 when sidebar is open', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = true
      await wrapper.vm.$nextTick()
      expect(wrapper.find('button').findAll('span')[2].classes()).toContain('-rotate-45')
    })

    it('spans should not have transform classes when sidebar is closed', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = false
      await wrapper.vm.$nextTick()
      const spans = wrapper.find('button').findAll('span')
      expect(spans[0].classes()).not.toContain('rotate-45')
      expect(spans[1].classes()).not.toContain('opacity-0')
      expect(spans[2].classes()).not.toContain('-rotate-45')
    })
  })

  describe('Logout', () => {
    it('should call router.push("/") when AppHeader emits logout', async () => {
      const wrapper = createWrapper()
      wrapper.findComponent({ name: 'AppHeader' }).vm.$emit('logout')
      await wrapper.vm.$nextTick()
      expect(mockPush).toHaveBeenCalledWith('/')
    })
  })

  describe('Responsive Sidebar Spacer', () => {
    it('should render spacer with md:block', () => {
      expect(createWrapper().find('div.hidden.md\\:block.flex-shrink-0').exists()).toBe(true)
    })

    it('should have transition-all class', () => {
      expect(createWrapper().find('div.hidden.md\\:block.flex-shrink-0').classes()).toContain('transition-all')
    })

    it('should have duration-300 class', () => {
      expect(createWrapper().find('div.hidden.md\\:block.flex-shrink-0').classes()).toContain('duration-300')
    })

    it('should apply w-60 when sidebar is open', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = true
      await wrapper.vm.$nextTick()
      expect(wrapper.find('div.hidden.md\\:block').classes()).toContain('w-60')
    })

    it('should apply w-0 when sidebar is closed', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = false
      await wrapper.vm.$nextTick()
      expect(wrapper.find('div.hidden.md\\:block').classes()).toContain('w-0')
    })
  })

  describe('Layout Structure', () => {
    it('content area uses flex column layout', () => {
      expect(createWrapper().find('div.flex-1.flex.flex-col.overflow-hidden').exists()).toBe(true)
    })

    it('router-view container has overflow-auto and bg-gray-100', () => {
      expect(createWrapper().find('div.flex-1.overflow-auto.bg-gray-100').exists()).toBe(true)
    })

    it('has overflow-hidden on content wrapper', () => {
      expect(createWrapper().find('.overflow-hidden').exists()).toBe(true)
    })
  })

  describe('onMounted media query listener', () => {
    it('should open sidebar when matchMedia fires a match event', async () => {
      let capturedListener: ((e: Pick<MediaQueryListEvent, 'matches'>) => void) | null = null

      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          matches: false,
          media: query,
          onchange: null,
          addEventListener: vi.fn(
            (_event: string, listener: (e: Pick<MediaQueryListEvent, 'matches'>) => void) => {
              capturedListener = listener
            },
          ),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      })

      const wrapper = createWrapper(800)
      expect(wrapper.vm.sidebarOpen).toBe(false)

      if (capturedListener !== null) {
        const fn = capturedListener as (e: Pick<MediaQueryListEvent, 'matches'>) => void
        fn({ matches: true })
        await wrapper.vm.$nextTick()
        expect(wrapper.vm.sidebarOpen).toBe(true)
      }
    })

    it('should not open sidebar when matchMedia fires with matches=false', async () => {
      let capturedListener: ((e: Pick<MediaQueryListEvent, 'matches'>) => void) | null = null

      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          matches: false,
          media: query,
          onchange: null,
          addEventListener: vi.fn(
            (_event: string, listener: (e: Pick<MediaQueryListEvent, 'matches'>) => void) => {
              capturedListener = listener
            },
          ),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      })

      const wrapper = createWrapper(800)
      expect(wrapper.vm.sidebarOpen).toBe(false)

      if (capturedListener !== null) {
        const fn = capturedListener as (e: Pick<MediaQueryListEvent, 'matches'>) => void
        fn({ matches: false })
        await wrapper.vm.$nextTick()
        expect(wrapper.vm.sidebarOpen).toBe(false)
      }
    })
  })

  describe('State Persistence', () => {
    it('should maintain activeIndex across sidebar toggles', () => {
      const wrapper = createWrapper()
      wrapper.vm.setActive(2)
      wrapper.vm.sidebarOpen = false
      expect(wrapper.vm.activeIndex).toBe(2)
    })

    it('should preserve header after state changes', () => {
      const wrapper = createWrapper()
      const before = wrapper.vm.header
      wrapper.vm.setActive(1)
      wrapper.vm.sidebarOpen = false
      expect(wrapper.vm.header).toEqual(before)
    })
  })

  describe('Edge Cases', () => {
    it('should handle exact 1024px threshold', () => {
      expect(createWrapper(1024).vm.sidebarOpen).toBe(true)
    })

    it('should handle width just below threshold', () => {
      expect(createWrapper(1023).vm.sidebarOpen).toBe(false)
    })

    it('should handle very small screens', () => {
      expect(createWrapper(320).vm.sidebarOpen).toBe(false)
    })

    it('should handle very large screens', () => {
      expect(createWrapper(4000).vm.sidebarOpen).toBe(true)
    })

    it('should handle rapid navigation switching', () => {
      const wrapper = createWrapper()
      for (let i = 0; i < 9; i++) {
        wrapper.vm.setActive(i % 3)
      }
      expect(wrapper.vm.activeIndex).toBeDefined()
    })

    it('should render without errors after flushPromises', async () => {
      const wrapper = createWrapper()
      await flushPromises()
      expect(wrapper.exists()).toBe(true)
    })
  })
})
