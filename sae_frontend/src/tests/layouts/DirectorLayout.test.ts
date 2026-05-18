import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import DirectorLayout from '@/components/layouts/DirectorLayout.vue'

vi.mock('vue-router', () => {
  const mockRoute = {
    path: '/director/dashboard',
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

  return {
    useRouter: vi.fn(() => ({ push: vi.fn() })),
    useRoute: vi.fn(() => mockRoute),
    RouterView: {
      name: 'RouterView',
      template: '<div class="router-view-stub" />',
    },
  }
})

vi.mock('~icons/material-symbols/groups', () => ({ default: { name: 'MockIcon', template: '<span />' } }))
vi.mock('~icons/material-symbols/school', () => ({ default: { name: 'MockIcon', template: '<span />' } }))
vi.mock('~icons/material-symbols/settings', () => ({ default: { name: 'MockIcon', template: '<span />' } }))
vi.mock('~icons/material-symbols/dashboard-2', () => ({ default: { name: 'MockIcon', template: '<span />' } }))
vi.mock('~icons/material-symbols/how-to-vote-sharp', () => ({ default: { name: 'MockIcon', template: '<span />' } }))

describe('DirectorLayout', () => {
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

    return mount(DirectorLayout, {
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

    it('should render AppSidebar', () => {
      const wrapper = createWrapper()
      expect(wrapper.findComponent({ name: 'AppSidebar' }).exists()).toBe(true)
    })

    it('should render AppHeader', () => {
      const wrapper = createWrapper()
      expect(wrapper.findComponent({ name: 'AppHeader' }).exists()).toBe(true)
    })

    it('should render RouterView', () => {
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

    it('should toggle sidebarOpen when close event is emitted from AppSidebar', async () => {
      const wrapper = createWrapper()
      const sidebar = wrapper.findComponent({ name: 'AppSidebar' })
      sidebar.vm.$emit('close')
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.sidebarOpen).toBe(false)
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

  describe('Navigation Items', () => {
    it('should have 5 navigation items', () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.navItems).toHaveLength(5)
    })

    it('should have correct labels', () => {
      const wrapper = createWrapper()
      const labels = wrapper.vm.navItems.map((i) => i.label)
      expect(labels).toContain('Tableau de bord')
      expect(labels).toContain('Mes étudiants')
      expect(labels).toContain('Cohortes')
      expect(labels).toContain('Campagnes')
      expect(labels).toContain('Paramètres')
    })

    it('should have correct hrefs', () => {
      const wrapper = createWrapper()
      const hrefs = wrapper.vm.navItems.map((i) => i.href)
      expect(hrefs).toContain('/director/dashboard')
      expect(hrefs).toContain('/director/students')
      expect(hrefs).toContain('/director/cohorts')
      expect(hrefs).toContain('/director/surveys')
      expect(hrefs).toContain('/director/settings')
    })

    it('should have icons for all navigation items', () => {
      const wrapper = createWrapper()
      wrapper.vm.navItems.forEach((item) => {
        expect(item.icon).toBeDefined()
      })
    })

    it('all hrefs should start with /director/', () => {
      const wrapper = createWrapper()
      wrapper.vm.navItems.forEach((item) => {
        expect(item.href).toContain('/director/')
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
  })

  describe('Header Computation', () => {
    it('should compute header from route metadata', () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.header).toEqual({
        title: 'Tableau de bord',
        description: 'Bienvenue sur votre tableau de bord',
      })
    })

    it('should have header title', () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.header?.title).toBe('Tableau de bord')
    })

    it('should have header description', () => {
      const wrapper = createWrapper()
      expect(wrapper.vm.header?.description).toBe('Bienvenue sur votre tableau de bord')
    })
  })

  describe('Responsive Behavior', () => {
    it('should render sidebar spacer with md:block', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.hidden.md\\:block').exists()).toBe(true)
    })

    it('should apply flex-shrink-0 to sidebar spacer', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.flex-shrink-0').exists()).toBe(true)
    })

    it('should apply transition classes to sidebar spacer', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.transition-all').exists()).toBe(true)
    })

    it('should handle exact 1024px threshold', () => {
      const wrapper = createWrapper(1024)
      expect(wrapper.vm.sidebarOpen).toBe(true)
    })

    it('should handle width just below threshold', () => {
      const wrapper = createWrapper(1023)
      expect(wrapper.vm.sidebarOpen).toBe(false)
    })

    it('should handle very small screens', () => {
      const wrapper = createWrapper(320)
      expect(wrapper.vm.sidebarOpen).toBe(false)
    })

    it('should handle very large screens', () => {
      const wrapper = createWrapper(4000)
      expect(wrapper.vm.sidebarOpen).toBe(true)
    })
  })

  describe('Layout Structure', () => {
    it('should have complete layout structure', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.flex.h-screen').exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'AppSidebar' }).exists()).toBe(true)
      expect(wrapper.find('.flex-1.flex.flex-col').exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'AppHeader' }).exists()).toBe(true)
      expect(wrapper.findComponent({ name: 'RouterView' }).exists()).toBe(true)
    })

    it('should have bg-gray-100 on content background', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.bg-gray-100').exists()).toBe(true)
    })

    it('should have overflow-hidden on main content area', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.overflow-hidden').exists()).toBe(true)
    })
  })

  describe('State Persistence', () => {
    it('should maintain activeIndex across sidebar toggles', () => {
      const wrapper = createWrapper()
      wrapper.vm.setActive(2)
      wrapper.vm.sidebarOpen = false
      expect(wrapper.vm.activeIndex).toBe(2)
      wrapper.vm.sidebarOpen = true
      expect(wrapper.vm.activeIndex).toBe(2)
    })

    it('should preserve header info after state changes', () => {
      const wrapper = createWrapper()
      const headerBefore = wrapper.vm.header
      wrapper.vm.sidebarOpen = false
      wrapper.vm.setActive(1)
      expect(wrapper.vm.header).toEqual(headerBefore)
    })
  })

  describe('Edge Cases', () => {
    it('should handle rapid group switching', () => {
      const wrapper = createWrapper()
      for (let i = 0; i < 10; i++) {
        wrapper.vm.setActive(i % 5)
      }
      expect(wrapper.vm.activeIndex).toBeDefined()
    })

    it('should persist sidebar state across multiple toggles', () => {
      const wrapper = createWrapper()
      const initial = wrapper.vm.sidebarOpen
      wrapper.vm.sidebarOpen = !initial
      wrapper.vm.sidebarOpen = initial
      expect(wrapper.vm.sidebarOpen).toBe(initial)
    })
  })
})
