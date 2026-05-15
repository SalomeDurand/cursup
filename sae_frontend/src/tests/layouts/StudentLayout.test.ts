import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import StudentLayout from '@/components/layouts/StudentLayout.vue'

vi.mock('vue-router', () => ({
  useRouter: vi.fn(() => ({ push: vi.fn() })),
  useRoute: vi.fn(() => ({
    path: '/student/dashboard',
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
  })),
  RouterView: { name: 'RouterView', template: '<div />' },
}))

vi.mock('~icons/material-symbols/settings', () => ({ default: { name: 'MockIcon', template: '<span />' } }))
vi.mock('~icons/material-symbols/dashboard-2', () => ({ default: { name: 'MockIcon', template: '<span />' } }))
vi.mock('~icons/material-symbols/monitoring-rounded', () => ({ default: { name: 'MockIcon', template: '<span />' } }))
vi.mock('~icons/material-symbols/how-to-vote-sharp', () => ({ default: { name: 'MockIcon', template: '<span />' } }))

describe('StudentLayout', () => {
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
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 })
  })

  const createWrapper = (innerWidth = 1024) => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: innerWidth })
    return mount(StudentLayout, {
      global: {
        plugins: [createPinia()],
        stubs: { AppSidebar: true, ElementSidebar: true, AppHeader: true, RouterView: true },
      },
    })
  }

  describe('Initial Render', () => {
    it('should render the component', () => {
      expect(createWrapper().find('.flex').exists()).toBe(true)
    })

    it('should render main container with h-screen', () => {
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
  })

  describe('Sidebar State Management', () => {
    it('should initialize sidebar as open when width >= 1024px', () => {
      expect(createWrapper(1024).vm.sidebarOpen).toBe(true)
    })

    it('should initialize sidebar as closed when width < 1024px', () => {
      expect(createWrapper(800).vm.sidebarOpen).toBe(false)
    })

    it('should close sidebar when close event is emitted', async () => {
      const wrapper = createWrapper()
      wrapper.findComponent({ name: 'AppSidebar' }).vm.$emit('close')
      await wrapper.vm.$nextTick()
      expect(wrapper.vm.sidebarOpen).toBe(false)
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
    it('should have 6 navigation items', () => {
      expect(createWrapper().vm.navItems).toHaveLength(6)
    })

    it('should have correct labels', () => {
      const labels = createWrapper().vm.navItems.map((i) => i.label)
      expect(labels).toContain('Tableau de bord')
      expect(labels).toContain('Résultats')
      expect(labels).toContain('Parcours')
      expect(labels).toContain('Campagnes')
      expect(labels).toContain('Mes projets')
      expect(labels).toContain('Paramètres')
    })

    it('should have correct hrefs', () => {
      const hrefs = createWrapper().vm.navItems.map((i) => i.href)
      expect(hrefs).toContain('/student/dashboard')
      expect(hrefs).toContain('/student/results')
      expect(hrefs).toContain('/student/background')
      expect(hrefs).toContain('/student/surveys')
      expect(hrefs).toContain('/student/projects')
      expect(hrefs).toContain('/student/settings')
    })

    it('should have icons for all navigation items', () => {
      createWrapper().vm.navItems.forEach((item) => {
        expect(item.icon).toBeDefined()
      })
    })

    it('all hrefs should start with /student/', () => {
      createWrapper().vm.navItems.forEach((item) => {
        expect(item.href).toContain('/student/')
      })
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
  })

  describe('Responsive Behavior', () => {
    it('should render sidebar spacer with md:block', () => {
      expect(createWrapper().find('.hidden.md\\:block').exists()).toBe(true)
    })

    it('should apply transition classes', () => {
      expect(createWrapper().find('.transition-all').exists()).toBe(true)
    })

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
  })

  describe('Layout Structure', () => {
    it('should have bg-gray-100 on content background', () => {
      expect(createWrapper().find('.bg-gray-100').exists()).toBe(true)
    })

    it('should have overflow-hidden on main content area', () => {
      expect(createWrapper().find('.overflow-hidden').exists()).toBe(true)
    })

    it('should have flex-shrink-0 on sidebar spacer', () => {
      expect(createWrapper().find('.flex-shrink-0').exists()).toBe(true)
    })
  })

  describe('Student-Specific Behavior', () => {
    it('should include results navigation item', () => {
      expect(createWrapper().vm.navItems.some((i) => i.label === 'Résultats')).toBe(true)
    })

    it('should include parcours navigation item', () => {
      expect(createWrapper().vm.navItems.some((i) => i.label === 'Parcours')).toBe(true)
    })

    it('should include projects navigation item', () => {
      expect(createWrapper().vm.navItems.some((i) => i.label === 'Mes projets')).toBe(true)
    })

    it('should include surveys navigation item', () => {
      expect(createWrapper().vm.navItems.some((i) => i.label === 'Campagnes')).toBe(true)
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
      wrapper.vm.setActive(4)
      wrapper.vm.sidebarOpen = false
      expect(wrapper.vm.header).toEqual(before)
    })
  })

  describe('Edge Cases', () => {
    it('should handle rapid navigation switching', () => {
      const wrapper = createWrapper()
      for (let i = 0; i < 12; i++) wrapper.vm.setActive(i % 6)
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
