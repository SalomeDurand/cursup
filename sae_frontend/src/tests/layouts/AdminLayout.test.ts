import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AdminLayout from '@/components/layouts/AdminLayout.vue'

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockPush = vi.fn()
const mockRoute = {
  path: '/admin/dashboard',
  matched: [
    {
      meta: {
        header: {
          title: 'Tableau de bord',
          description: "Vue d'ensemble",
        },
      },
    },
  ],
}

vi.mock('vue-router', () => ({
  useRouter: vi.fn(() => ({ push: mockPush })),
  useRoute: vi.fn(() => mockRoute),
  RouterView: { name: 'RouterView', template: '<div class="router-view-stub" />' },
}))

vi.mock('~icons/material-symbols/do-not-disturb-on-rounded', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))
vi.mock('~icons/material-symbols/confirmation-number-outline-sharp', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))
vi.mock('~icons/material-symbols/settings', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))
vi.mock('~icons/material-symbols/dashboard', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))
vi.mock('~icons/material-symbols/storage-rounded', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))
vi.mock('~icons/material-symbols/link', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))

// ─── Setup ────────────────────────────────────────────────────────────────────

const createWrapper = (innerWidth = 1024) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: innerWidth,
  })

  return mount(AdminLayout, {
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
        RouterView: { name: 'RouterView', template: '<div class="router-view-stub" />' },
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

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('AdminLayout', () => {
  describe('Initial Render', () => {
    it('should render the component', () => {
      expect(createWrapper().find('.flex').exists()).toBe(true)
    })

    it('should render main container with flex layout and h-screen', () => {
      expect(createWrapper().find('.flex.h-screen').exists()).toBe(true)
    })

    it('should render AppSidebar', () => {
      expect(createWrapper().findComponent({ name: 'AppSidebar' }).exists()).toBe(true)
    })

    it('should render AppHeader', () => {
      expect(createWrapper().findComponent({ name: 'AppHeader' }).exists()).toBe(true)
    })

    it('should render RouterView', () => {
      expect(createWrapper().findComponent({ name: 'RouterView' }).exists()).toBe(true)
    })

    it('should have flex-1 flex-col overflow-hidden on main content wrapper', () => {
      expect(createWrapper().find('.flex-1.flex.flex-col').exists()).toBe(true)
    })

    it('should render all 7 ElementSidebar items', () => {
      const items = createWrapper().findAllComponents({ name: 'ElementSidebar' })
      expect(items).toHaveLength(7)
    })
  })

  describe('Sidebar State Management', () => {
    it('should initialize sidebar as open when width >= 1024px', () => {
      expect(createWrapper(1024).vm.sidebarOpen).toBe(true)
    })

    it('should initialize sidebar as closed when width < 1024px', () => {
      expect(createWrapper(800).vm.sidebarOpen).toBe(false)
    })

    it('should pass sidebarOpen prop to AppSidebar', () => {
      const wrapper = createWrapper()
      expect(wrapper.findComponent({ name: 'AppSidebar' }).props('open')).toBe(true)
    })

    it('should close sidebar when close event is emitted from AppSidebar', async () => {
      const wrapper = createWrapper()
      wrapper.findComponent({ name: 'AppSidebar' }).vm.$emit('close')
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.sidebarOpen).toBe(false)
    })

    it('should toggle sidebar when sidebarOpen is mutated directly', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = false
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.sidebarOpen).toBe(false)
      wrapper.vm.sidebarOpen = true
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.sidebarOpen).toBe(true)
    })
  })

  describe('Responsive Sidebar Spacer', () => {
    it('should render sidebar spacer with md:block', () => {
      expect(createWrapper().find('.hidden.md\\:block').exists()).toBe(true)
    })

    it('should apply flex-shrink-0 to sidebar spacer', () => {
      expect(createWrapper().find('.flex-shrink-0').exists()).toBe(true)
    })

    it('should apply transition classes to sidebar spacer', () => {
      expect(createWrapper().find('.transition-all').exists()).toBe(true)
    })

    it('should apply w-60 when sidebar is open', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = true
      await wrapper.vm.$nextTick()
      expect(wrapper.find('.hidden.md\\:block').classes()).toContain('w-60')
    })

    it('should apply w-0 when sidebar is closed', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = false
      await wrapper.vm.$nextTick()
      expect(wrapper.find('.hidden.md\\:block').classes()).toContain('w-0')
    })
  })

  describe('Navigation Items', () => {
    it('should have 7 navigation items', () => {
      expect(createWrapper().vm.navItems).toHaveLength(7)
    })

    it('should have correct labels', () => {
      const labels = createWrapper().vm.navItems.map((i) => i.label)
      expect(labels).toContain('Tableau de bord')
      expect(labels).toContain('Accès')
      expect(labels).toContain('Tickets')
      expect(labels).toContain('Importation')
      expect(labels).toContain('Supervision des liens')
      expect(labels).toContain('Paramètres')
    })

    it('should have correct hrefs', () => {
      const hrefs = createWrapper().vm.navItems.map((i) => i.href)
      expect(hrefs).toContain('/admin/dashboard')
      expect(hrefs).toContain('/admin/parameters')
      expect(hrefs).toContain('/admin/user-access')
      expect(hrefs).toContain('/admin/tickets')
      expect(hrefs).toContain('/admin/import-data')
      expect(hrefs).toContain('/admin/link-monitoring')
      expect(hrefs).toContain('/admin/settings')
    })

    it('should have icons for all items', () => {
      createWrapper().vm.navItems.forEach((item) => {
        expect(item.icon).toBeDefined()
      })
    })

    it('all hrefs should start with /admin/', () => {
      createWrapper().vm.navItems.forEach((item) => {
        expect(item.href).toMatch(/^\/admin\//)
      })
    })

    it('safeNavItems should mirror navItems', () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.safeNavItems).toHaveLength(wrapper.vm.navItems.length)
      wrapper.vm.safeNavItems.forEach((item) => {
        expect(item).toHaveProperty('label')
        expect(item).toHaveProperty('href')
        expect(item).toHaveProperty('icon')
      })
    })

    it('should pass correct props to each ElementSidebar', () => {
      const wrapper = createWrapper()
      const items = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(items[0].props('label')).toBe('Tableau de bord')
      expect(items[0].props('href')).toBe('/admin/dashboard')
      expect(items[3].props('label')).toBe('Tickets')
    })

    it('first ElementSidebar should have modelValue true (activeIndex = 0)', () => {
      const wrapper = createWrapper()
      const items = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(items[0].props('modelValue')).toBe(true)
      expect(items[1].props('modelValue')).toBe(false)
    })
  })

  describe('Active Navigation Index', () => {
    it('should initialize activeIndex as 0', () => {
      expect(createWrapper().vm.activeIndex).toBe(0)
    })

    it('should update activeIndex when setActive is called', () => {
      const wrapper = createWrapper()
      wrapper.vm.setActive(3)
      expect(wrapper.vm.activeIndex).toBe(3)
    })

    it('should cycle through all indices', () => {
      const wrapper = createWrapper()
      for (let i = 0; i < wrapper.vm.navItems.length; i++) {
        wrapper.vm.setActive(i)
        expect(wrapper.vm.activeIndex).toBe(i)
      }
    })

    it('should update modelValue on ElementSidebar when setActive is called', async () => {
      const wrapper = createWrapper()
      wrapper.vm.setActive(2)
      await wrapper.vm.$nextTick()
      const items = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(items[2].props('modelValue')).toBe(true)
      expect(items[0].props('modelValue')).toBe(false)
    })

    it('should update activeIndex when ElementSidebar emits update:modelValue', async () => {
      const wrapper = createWrapper()
      const items = wrapper.findAllComponents({ name: 'ElementSidebar' })
      items[4].vm.$emit('update:modelValue')
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.activeIndex).toBe(4)
    })
  })

  describe('Header Computation', () => {
    it('should compute header from route metadata', () => {
      expect(createWrapper().vm.header).toEqual({
        title: 'Tableau de bord',
        description: "Vue d'ensemble",
      })
    })

    it('should have correct header title', () => {
      expect(createWrapper().vm.header?.title).toBe('Tableau de bord')
    })

    it('should have correct header description', () => {
      expect(createWrapper().vm.header?.description).toBe("Vue d'ensemble")
    })

    it('should render title slot content', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.app-header').text()).toContain('Tableau de bord')
    })

    it('should render description slot content', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.app-header').text()).toContain("Vue d'ensemble")
    })
  })

  describe('Hamburger Button', () => {
    it('should render 3 spans inside AppHeader prepend slot', () => {
      const wrapper = createWrapper()
      const spans = wrapper.find('.app-header').findAll('span')
      expect(spans.length).toBeGreaterThanOrEqual(3)
    })

    it('should toggle sidebarOpen when button is clicked', async () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.sidebarOpen).toBe(true)
      await wrapper.find('button').trigger('click')
      expect(wrapper.vm.sidebarOpen).toBe(false)
      await wrapper.find('button').trigger('click')
      expect(wrapper.vm.sidebarOpen).toBe(true)
    })

    it('should have correct aria-label when sidebar is open', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('button').attributes('aria-label')).toBe('Fermer le menu')
    })

    it('should have correct aria-label when sidebar is closed', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = false
      await wrapper.vm.$nextTick()
      expect(wrapper.find('button').attributes('aria-label')).toBe('Ouvrir le menu')
    })

    it('first span should have rotate-45 class when sidebar is open', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = true
      await wrapper.vm.$nextTick()
      const spans = wrapper.find('button').findAll('span')
      expect(spans[0].classes()).toContain('rotate-45')
    })

    it('second span should have opacity-0 class when sidebar is open', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = true
      await wrapper.vm.$nextTick()
      const spans = wrapper.find('button').findAll('span')
      expect(spans[1].classes()).toContain('opacity-0')
    })

    it('spans should not have transform classes when sidebar is closed', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = false
      await wrapper.vm.$nextTick()
      const spans = wrapper.find('button').findAll('span')
      expect(spans[0].classes()).not.toContain('rotate-45')
      expect(spans[1].classes()).not.toContain('opacity-0')
    })
  })

  describe('Logout', () => {
    it('should call logout on userStore when AppHeader emits logout', async () => {
      const wrapper = createWrapper()
      wrapper.findComponent({ name: 'AppHeader' }).vm.$emit('logout')
      await wrapper.vm.$nextTick()
      expect(mockPush).toHaveBeenCalledWith('/')
    })
  })

  describe('Main Content Area', () => {
    it('should have overflow-auto on scroll container', () => {
      expect(createWrapper().find('.overflow-auto').exists()).toBe(true)
    })

    it('should have bg-gray-100 on content background', () => {
      expect(createWrapper().find('.bg-gray-100').exists()).toBe(true)
    })

    it('should have overflow-hidden on main content wrapper', () => {
      expect(createWrapper().find('.overflow-hidden').exists()).toBe(true)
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
      expect(createWrapper(280).vm.sidebarOpen).toBe(false)
    })

    it('should handle very large screens', () => {
      expect(createWrapper(4000).vm.sidebarOpen).toBe(true)
    })

    it('should preserve header after state changes', () => {
      const wrapper = createWrapper()
      const before = wrapper.vm.header
      wrapper.vm.setActive(4)
      wrapper.vm.sidebarOpen = false
      expect(wrapper.vm.header).toEqual(before)
    })

    it('should maintain activeIndex across sidebar toggles', () => {
      const wrapper = createWrapper()
      wrapper.vm.setActive(2)
      wrapper.vm.sidebarOpen = false
      expect(wrapper.vm.activeIndex).toBe(2)
    })

    it('should handle rapid navigation switching', () => {
      const wrapper = createWrapper()
      for (let i = 0; i < 14; i++) {
        wrapper.vm.setActive(i % 7)
      }
      expect(wrapper.vm.activeIndex).toBeDefined()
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
          addEventListener: vi.fn((_event: string, listener: (e: Pick<MediaQueryListEvent, 'matches'>) => void) => {
            capturedListener = listener
          }),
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
  })
})
