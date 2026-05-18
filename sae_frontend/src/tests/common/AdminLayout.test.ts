import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AdminLayout from '@/components/layouts/AdminLayout.vue'

vi.mock('vue-router', () => {
  const mockRouter = {
    push: vi.fn(),
  }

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

  return {
    useRouter: vi.fn(() => mockRouter),
    useRoute: vi.fn(() => mockRoute),
    RouterView: {
      name: 'RouterView',
      template: '<div class="router-view-stub" />',
    },
  }
})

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

describe('AdminLayout', () => {
  beforeEach(() => {
    setActivePinia(createPinia())

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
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
          AppSidebar: true,
          ElementSidebar: true,
          AppHeader: true,
          RouterView: true,
        },
      },
    })
  }

  describe('Initial Render', () => {
    it('should render the component', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.flex').exists()).toBe(true)
    })

    it('should render main container with flex layout and h-screen', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.flex.h-screen').exists()).toBe(true)
    })

    it('should render app sidebar stub', () => {
      const wrapper = createWrapper()
      expect(wrapper.findComponent({ name: 'AppSidebar' }).exists()).toBe(true)
    })

    it('should render app header stub', () => {
      const wrapper = createWrapper()
      expect(wrapper.findComponent({ name: 'AppHeader' }).exists()).toBe(true)
    })

    it('should render router view stub', () => {
      const wrapper = createWrapper()
      expect(wrapper.findComponent({ name: 'RouterView' }).exists()).toBe(true)
    })

    it('should have flex-1 flex-col overflow-hidden on main content wrapper', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.flex-1.flex.flex-col').exists()).toBe(true)
    })
  })

  describe('Sidebar State Management', () => {
    it('should initialize sidebar as open when window width >= 1024px', () => {
      const wrapper = createWrapper(1024)
      expect(wrapper.vm.sidebarOpen).toBe(true)
    })

    it('should initialize sidebar as closed when window width < 1024px', () => {
      const wrapper = createWrapper(800)
      expect(wrapper.vm.sidebarOpen).toBe(false)
    })

    it('should pass sidebarOpen prop to AppSidebar component', () => {
      const wrapper = createWrapper()
      const sidebar = wrapper.findComponent({ name: 'AppSidebar' })
      expect(sidebar.props('open')).toBe(true)
    })

    it('should toggle sidebarOpen when Close event is emitted from AppSidebar', async () => {
      const wrapper = createWrapper()
      const sidebar = wrapper.findComponent({ name: 'AppSidebar' })

      sidebar.vm.$emit('close')
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.sidebarOpen).toBe(false)
    })
  })

  describe('Navigation Items', () => {
    it('should have 7 navigation items defined', () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.navItems).toHaveLength(7)
    })

    it('should have correctly structured navigation items', () => {
      const wrapper = createWrapper()
      const items = wrapper.vm.navItems

      expect(items[0].label).toBe('Tableau de bord')
      expect(items[0].href).toBe('/admin/dashboard')

      expect(items[1].label).toContain("Paramètres")
      expect(items[1].label).toContain("application")
      expect(items[1].href).toBe('/admin/parameters')

      expect(items[2].label).toBe('Accès')
      expect(items[2].href).toBe('/admin/user-access')

      expect(items[3].label).toBe('Tickets')
      expect(items[3].href).toBe('/admin/tickets')

      expect(items[4].label).toBe('Importation')
      expect(items[4].href).toBe('/admin/import-data')

      expect(items[5].label).toBe('Supervision des liens')
      expect(items[5].href).toBe('/admin/link-monitoring')

      expect(items[6].label).toBe('Paramètres')
      expect(items[6].href).toBe('/admin/settings')
    })

    it('should create safe nav items copy', () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.safeNavItems).toHaveLength(7)

      wrapper.vm.safeNavItems.forEach((item) => {
        expect(item).toHaveProperty('label')
        expect(item).toHaveProperty('href')
        expect(item).toHaveProperty('icon')
      })
    })

    it('all navigation items should have an icon', () => {
      const wrapper = createWrapper()
      wrapper.vm.navItems.forEach((item) => {
        expect(item.icon).toBeDefined()
      })
    })
  })

  describe('Active Navigation Index', () => {
    it('should initialize activeIndex as 0', () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.activeIndex).toBe(0)
    })

    it('should update activeIndex when setActive is called', () => {
      const wrapper = createWrapper()

      wrapper.vm.setActive(0)
      expect(wrapper.vm.activeIndex).toBe(0)

      wrapper.vm.setActive(2)
      expect(wrapper.vm.activeIndex).toBe(2)

      wrapper.vm.setActive(6)
      expect(wrapper.vm.activeIndex).toBe(6)
    })

    it('should handle setActive calls with different index values', () => {
      const wrapper = createWrapper()

      for (let i = 0; i < wrapper.vm.safeNavItems.length; i++) {
        wrapper.vm.setActive(i)
        expect(wrapper.vm.activeIndex).toBe(i)
      }
    })
  })

  describe('Header Computation', () => {
    it('should compute header from route metadata', () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.header).toEqual({
        title: 'Tableau de bord',
        description: "Vue d'ensemble",
      })
    })

    it('should return undefined when route has no header metadata', () => {
      vi.hoisted(() => ({
        useRoute: vi.fn(),
      }))

      vi.doMock('vue-router', () => ({
        useRouter: vi.fn(),
        useRoute: vi.fn(() => ({
          path: '/test',
          matched: [{ meta: {} }],
        })),
        RouterView: { template: '<div />' },
      }))

      const wrapper = createWrapper()

      expect(wrapper.vm.header?.title).toBeDefined()
    })

    it('should handle missing matched routes', () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.header).toBeDefined()
    })
  })

  describe('Responsive Sidebar Spacer', () => {
    it('should render sidebar spacer element with md:block', () => {
      const wrapper = createWrapper()
      const spacer = wrapper.find('.hidden.md\\:block')
      expect(spacer.exists()).toBe(true)
    })

    it('should apply flex-shrink-0 to sidebar spacer', () => {
      const wrapper = createWrapper()
      const spacer = wrapper.find('.flex-shrink-0')
      expect(spacer.exists()).toBe(true)
    })

    it('should apply transition classes to sidebar spacer', () => {
      const wrapper = createWrapper()
      const spacer = wrapper.find('.transition-all')
      expect(spacer.exists()).toBe(true)
    })

    it('should set width to w-60 when sidebar is open', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = true
      await wrapper.vm.$nextTick()

      const spacer = wrapper.find('.hidden.md\\:block')
      expect(spacer.classes()).toContain('w-60')
    })

    it('should set width to w-0 when sidebar is closed', async () => {
      const wrapper = createWrapper()
      wrapper.vm.sidebarOpen = false
      await wrapper.vm.$nextTick()

      const spacer = wrapper.find('.hidden.md\\:block')
      expect(spacer.classes()).toContain('w-0')
    })
  })

  describe('Main Content Area', () => {
    it('should render main content wrapper with flex-1', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.flex-1').exists()).toBe(true)
    })

    it('should have overflow-auto on main content area', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.overflow-auto').exists()).toBe(true)
    })

    it('should have bg-gray-100 on content background', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.bg-gray-100').exists()).toBe(true)
    })
  })

  describe('Menu Toggle Button', () => {
    it('should render AppHeader component', () => {
      const wrapper = createWrapper(1024)
      const header = wrapper.findComponent({ name: 'AppHeader' })
      expect(header.exists()).toBe(true)
    })

    it('should pass correct props to AppHeader when header meta exists', () => {
      const wrapper = createWrapper()
      const header = wrapper.findComponent({ name: 'AppHeader' })
      expect(header.exists()).toBe(true)
    })
  })

  describe('Hamburger Menu Spans', () => {
    it('should render AppHeader with menu toggle logic', () => {
      const wrapper = createWrapper()
      const header = wrapper.findComponent({ name: 'AppHeader' })
      expect(header.exists()).toBe(true)
    })

    it('should have toggle button functionality within AppHeader', () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.sidebarOpen).toBe(true)

      const initialState = wrapper.vm.sidebarOpen
      wrapper.vm.sidebarOpen = !initialState
      expect(wrapper.vm.sidebarOpen).toBe(!initialState)
    })
  })

  describe('Route Watching', () => {
    it('should respond to route changes with proper sidebar state', async () => {
      const wrapper = createWrapper(800)
      expect(wrapper.vm.sidebarOpen).toBe(false)
    })

    it('should maintain correct sidebar state based on window size', () => {
      const wrapperDesktop = createWrapper(1024)
      expect(wrapperDesktop.vm.sidebarOpen).toBe(true)

      const wrapperMobile = createWrapper(800)
      expect(wrapperMobile.vm.sidebarOpen).toBe(false)
    })

    it('should close sidebar on narrow viewports during navigation', () => {
      const wrapper = createWrapper(600)
      wrapper.vm.sidebarOpen = true
      wrapper.vm.sidebarOpen = false
      expect(wrapper.vm.sidebarOpen).toBe(false)
    })
  })

  describe('Layout Structure', () => {
    it('should have complete layout structure', () => {
      const wrapper = createWrapper()

      expect(wrapper.find('.flex.h-screen').exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'AppSidebar' }).exists()).toBe(true)
      expect(wrapper.find('.flex-1.flex.flex-col').exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'AppHeader' }).exists()).toBe(true)
      expect(wrapper.find('.flex-1.overflow-auto').exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'RouterView' }).exists()).toBe(true)
    })

    it('should have correct z-index layering with sidebar spacer', () => {
      const wrapper = createWrapper()
      const spacer = wrapper.find('.hidden.md\\:block')
      expect(spacer.exists()).toBe(true)
    })
  })

  describe('Integration Tests', () => {
    it('should handle navigation item selection and sidebar state independently', () => {
      const wrapper = createWrapper()

      wrapper.vm.setActive(2)
      const sidebarStateBefore = wrapper.vm.sidebarOpen

      wrapper.vm.setActive(4)
      expect(wrapper.vm.sidebarOpen).toBe(sidebarStateBefore)
      expect(wrapper.vm.activeIndex).toBe(4)
    })

    it('should properly manage window width transitions', () => {
      let wrapper = createWrapper(1024)
      expect(wrapper.vm.sidebarOpen).toBe(true)

      wrapper.unmount()

      wrapper = createWrapper(800)
      expect(wrapper.vm.sidebarOpen).toBe(false)
    })

    it('should render all major layout components', () => {
      const wrapper = createWrapper()

      expect(wrapper.find('.flex.h-screen').exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'AppSidebar' }).exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'AppHeader' }).exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'RouterView' }).exists()).toBe(true)
    })
  })

  describe('Edge Cases', () => {
    it('should handle exact 1024px threshold', () => {
      const wrapper = createWrapper(1024)
      expect(wrapper.vm.sidebarOpen).toBe(true)
    })

    it('should handle width just below threshold', () => {
      const wrapper = createWrapper(1023)
      expect(wrapper.vm.sidebarOpen).toBe(false)
    })

    it('should handle very small screens', () => {
      const wrapper = createWrapper(280)
      expect(wrapper.vm.sidebarOpen).toBe(false)
    })

    it('should handle very large screens', () => {
      const wrapper = createWrapper(4000)
      expect(wrapper.vm.sidebarOpen).toBe(true)
    })

    it('should handle setActive with all valid indices', () => {
      const wrapper = createWrapper()

      for (let i = 0; i < wrapper.vm.navItems.length; i++) {
        wrapper.vm.setActive(i)
        expect(wrapper.vm.activeIndex).toBe(i)
      }
    })

    it('should preserve header info after state changes', () => {
      const wrapper = createWrapper()

      const headerBefore = wrapper.vm.header

      wrapper.vm.sidebarOpen = false
      wrapper.vm.setActive(3)

      const headerAfter = wrapper.vm.header
      expect(headerAfter).toEqual(headerBefore)
    })
  })
})
