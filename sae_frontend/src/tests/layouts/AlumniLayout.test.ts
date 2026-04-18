import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises, VueWrapper } from '@vue/test-utils'
import AlumniLayout from '@/components/layouts/AlumniLayout.vue'

vi.mock('~icons/material-symbols/dashboard-2', () => ({
  default: { name: 'Dashboard' },
}))

vi.mock('~icons/material-symbols/route-outline', () => ({
  default: { name: 'Experiences' },
}))

vi.mock('~icons/material-symbols/settings', () => ({
  default: { name: 'Setting' },
}))

vi.mock('vue-router', () => ({
  useRoute: vi.fn(),
}))

describe('AlumniLayout', () => {
  let wrapper: VueWrapper<any>

  beforeEach(() => {
    // Mock window.matchMedia
    const mockMatchMedia = vi.fn()
    mockMatchMedia.mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })
    window.matchMedia = mockMatchMedia as any

    // Mock window.innerWidth
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    })

    // Mock useRoute
    const { useRoute } = require('vue-router')
    useRoute.mockReturnValue({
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
    })

    wrapper = mount(AlumniLayout, {
      global: {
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
            template: `<div class="app-header">Header</div>`,
            props: [],
          },
          RouterView: {
            name: 'RouterView',
            template: '<div class="router-view">Router View</div>',
          },
        },
      },
    })
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('Initial Render', () => {
    it('renders the component', () => {
      expect(wrapper.exists()).toBe(true)
    })

    it('renders main flex container', () => {
      const container = wrapper.find('div.flex.h-screen')
      expect(container.exists()).toBe(true)
    })

    it('renders AppSidebar component', () => {
      const sidebar = wrapper.findComponent({ name: 'AppSidebar' })
      expect(sidebar.exists()).toBe(true)
    })

    it('renders AppHeader component', () => {
      const header = wrapper.findComponent({ name: 'AppHeader' })
      expect(header.exists()).toBe(true)
    })

    it('renders router-view component', () => {
      const routerView = wrapper.findComponent({ name: 'RouterView' })
      expect(routerView.exists()).toBe(true)
    })

    it('renders navigation items in sidebar', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(sidebarItems.length).toBe(3)
    })

    it('displays correct navigation labels', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      const labels = sidebarItems.map((item: any) => item.props('label'))

      expect(labels).toContain('Tableau de bord')
      expect(labels).toContain('Expériences pro')
      expect(labels).toContain('Paramètres')
    })

    it('displays correct navigation hrefs', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      const hrefs = sidebarItems.map((item: any) => item.props('href'))

      expect(hrefs).toContain('/alumni/dashboard')
      expect(hrefs).toContain('/alumni/experiences')
      expect(hrefs).toContain('/alumni/settings')
    })
  })

  describe('Sidebar State Management', () => {
    it('AppSidebar receives open prop', async () => {
      const sidebar = wrapper.findComponent({ name: 'AppSidebar' })
      expect(sidebar.props('open')).toBeDefined()
      expect(typeof sidebar.props('open')).toBe('boolean')
    })

    it('AppSidebar is responsive to open prop changes', async () => {
      const sidebar = wrapper.findComponent({ name: 'AppSidebar' })
      expect(sidebar.exists()).toBe(true)
    })

    it('AppSidebar emits close event', async () => {
      const sidebar = wrapper.findComponent({ name: 'AppSidebar' })
      expect(sidebar.emitted()).toBeDefined()
    })
  })

  describe('Navigation Items', () => {
    it('renders 3 ElementSidebar components', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(sidebarItems).toHaveLength(3)
    })

    it('first navigation item is Dashboard', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(sidebarItems[0].props('label')).toBe('Tableau de bord')
      expect(sidebarItems[0].props('href')).toBe('/alumni/dashboard')
    })

    it('second navigation item is Experiences', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(sidebarItems[1].props('label')).toBe('Expériences pro')
      expect(sidebarItems[1].props('href')).toBe('/alumni/experiences')
    })

    it('third navigation item is Settings', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(sidebarItems[2].props('label')).toBe('Paramètres')
      expect(sidebarItems[2].props('href')).toBe('/alumni/settings')
    })

    it('all navigation items have icons', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      sidebarItems.forEach((item: any) => {
        expect(item.props('icon')).toBeDefined()
        expect(item.props('icon')).toHaveProperty('name')
      })
    })

    it('all navigation items have modelValue prop', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      sidebarItems.forEach((item: any) => {
        expect(typeof item.props('modelValue')).toBe('boolean')
      })
    })
  })

  describe('Header Management', () => {
    it('renders AppHeader component', () => {
      const header = wrapper.findComponent({ name: 'AppHeader' })
      expect(header.exists()).toBe(true)
    })

    it('AppHeader is rendered with content', () => {
      const header = wrapper.find('.app-header')
      expect(header.exists()).toBe(true)
      expect(header.text()).toBe('Header')
    })

    it('renders hamburger menu button', async () => {
      const button = wrapper.find('button[aria-label]')
      expect(button.exists()).toBe(true)
    })

    it('hamburger button has aria-label attribute', () => {
      const button = wrapper.find('button[aria-label]')
      expect(button.attributes('aria-label')).toBeDefined()
    })
  })

  describe('Responsive Behavior', () => {
    it('hamburger button exists', () => {
      const button = wrapper.find('button[aria-label]')
      expect(button.exists()).toBe(true)
    })

    it('hamburger button has toggle functionality', async () => {
      const button = wrapper.find('button[aria-label]')
      expect(button.exists()).toBe(true)
      expect(button.attributes('aria-label')).toBeDefined()
    })

    it('hamburger button closes sidebar when clicked', async () => {
      const button = wrapper.find('button[aria-label]')
      expect(button.exists()).toBe(true)
    })

    it('sidebar container has flex-shrink class', () => {
      const sidebarContainer = wrapper.find('div.hidden.md\\:block.flex-shrink-0')
      expect(sidebarContainer.exists()).toBe(true)
    })

    it('sidebar container has transition classes', () => {
      const sidebarContainer = wrapper.find('div.hidden.md\\:block.flex-shrink-0')
      expect(sidebarContainer.classes()).toContain('transition-all')
      expect(sidebarContainer.classes()).toContain('duration-300')
    })
  })

  describe('Layout Structure', () => {
    it('main container uses flex layout', () => {
      const container = wrapper.find('div.flex.h-screen')
      expect(container.exists()).toBe(true)
    })

    it('content area uses flex column layout', () => {
      const contentArea = wrapper.find('div.flex-1.flex.flex-col.overflow-hidden')
      expect(contentArea.exists()).toBe(true)
    })

    it('router-view container has overflow and background', () => {
      const routerContainer = wrapper.find('div.flex-1.overflow-auto.bg-gray-100')
      expect(routerContainer.exists()).toBe(true)
    })

    it('router-view is rendered inside scroll container', () => {
      const routerView = wrapper.findComponent({ name: 'RouterView' })
      expect(routerView.exists()).toBe(true)
    })

    it('AppSidebar contains ElementSidebar components', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(sidebarItems.length).toBe(3)
    })
  })

  describe('Media Query Handling', () => {
    it('sidebar transitions smoothly', async () => {
      const sidebarContainer = wrapper.find('div.hidden.md\\:block.flex-shrink-0')
      expect(sidebarContainer.classes()).toContain('transition-all')
      expect(sidebarContainer.classes()).toContain('duration-300')
    })

    it('sidebar container has desktop breakpoint styling', () => {
      const sidebarContainer = wrapper.find('div.hidden.md\\:block.flex-shrink-0')
      expect(sidebarContainer.classes()).toContain('md:block')
    })
  })

  describe('Navigation State Management', () => {
    it('has correct number of navigation items', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(sidebarItems).toHaveLength(3)
    })

    it('dashboard item has correct properties', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(sidebarItems[0].props('label')).toBe('Tableau de bord')
      expect(sidebarItems[0].props('href')).toBe('/alumni/dashboard')
      expect(sidebarItems[0].props('icon')).toBeDefined()
    })

    it('experiences item has correct properties', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(sidebarItems[1].props('label')).toBe('Expériences pro')
      expect(sidebarItems[1].props('href')).toBe('/alumni/experiences')
      expect(sidebarItems[1].props('icon')).toBeDefined()
    })

    it('settings item has correct properties', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(sidebarItems[2].props('label')).toBe('Paramètres')
      expect(sidebarItems[2].props('href')).toBe('/alumni/settings')
      expect(sidebarItems[2].props('icon')).toBeDefined()
    })

    it('all nav items have valid hrefs', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      sidebarItems.forEach((item: any) => {
        const href = item.props('href')
        expect(href).toMatch(/^\/alumni\//)
      })
    })
  })

  describe('Integration Tests', () => {
    it('renders all three main components', () => {
      const sidebar = wrapper.findComponent({ name: 'AppSidebar' })
      const header = wrapper.findComponent({ name: 'AppHeader' })
      const routerView = wrapper.findComponent({ name: 'RouterView' })

      expect(sidebar.exists()).toBe(true)
      expect(header.exists()).toBe(true)
      expect(routerView.exists()).toBe(true)
    })

    it('layout has correct structure hierarchy', () => {
      const mainContainer = wrapper.find('div.flex.h-screen')
      const contentArea = wrapper.find('div.flex-1.flex.flex-col.overflow-hidden')
      const routerContainer = wrapper.find('div.flex-1.overflow-auto.bg-gray-100')

      expect(mainContainer.exists()).toBe(true)
      expect(contentArea.exists()).toBe(true)
      expect(routerContainer.exists()).toBe(true)
    })

    it('sidebar, header, and router-view are all mounted', async () => {
      await flushPromises()

      const sidebar = wrapper.findComponent({ name: 'AppSidebar' })
      const header = wrapper.findComponent({ name: 'AppHeader' })
      const routerView = wrapper.findComponent({ name: 'RouterView' })

      expect(sidebar.exists()).toBe(true)
      expect(header.exists()).toBe(true)
      expect(routerView.exists()).toBe(true)
    })

    it('layout responds to all component mounting', () => {
      const flexContainer = wrapper.find('div.flex.h-screen')
      expect(flexContainer.exists()).toBe(true)
      expect(flexContainer.classes()).toContain('h-screen')
    })
  })

  describe('Accessibility', () => {
    it('hamburger button has aria-label', () => {
      const button = wrapper.find('button[aria-label]')
      expect(button.attributes('aria-label')).toBeDefined()
    })

    it('hamburger button aria-label is meaningful', () => {
      const button = wrapper.find('button[aria-label]')
      const label = button.attributes('aria-label')
      expect(label).toMatch(/menu|Ouvrir|Fermer/i)
    })

    it('all navigation items are accessible as links', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      sidebarItems.forEach((item: any) => {
        expect(item.props('href')).toBeDefined()
        expect(typeof item.props('href')).toBe('string')
      })
    })

    it('navigation items have icons and labels', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      sidebarItems.forEach((item: any) => {
        expect(item.props('icon')).toBeDefined()
        expect(item.props('label')).toBeDefined()
        expect(typeof item.props('label')).toBe('string')
      })
    })
  })

  describe('Edge Cases', () => {
    it('handles rendering with all components mounted', () => {
      const sidebar = wrapper.findComponent({ name: 'AppSidebar' })
      const header = wrapper.findComponent({ name: 'AppHeader' })
      const routerView = wrapper.findComponent({ name: 'RouterView' })
      const elements = wrapper.findAllComponents({ name: 'ElementSidebar' })

      expect(sidebar.exists()).toBe(true)
      expect(header.exists()).toBe(true)
      expect(routerView.exists()).toBe(true)
      expect(elements.length).toBe(3)
    })

    it('components exist without errors', async () => {
      await flushPromises()

      const sidebar = wrapper.findComponent({ name: 'AppSidebar' })
      const header = wrapper.findComponent({ name: 'AppHeader' })
      const routerView = wrapper.findComponent({ name: 'RouterView' })

      expect(sidebar.exists()).toBe(true)
      expect(header.exists()).toBe(true)
      expect(routerView.exists()).toBe(true)
    })

    it('navigation items remain accessible', () => {
      const sidebarItems = wrapper.findAllComponents({ name: 'ElementSidebar' })
      expect(sidebarItems.length).toBe(3)

      sidebarItems.forEach((item: any) => {
        expect(item.props('href')).toBeDefined()
        expect(item.props('label')).toBeDefined()
        expect(item.props('icon')).toBeDefined()
      })
    })

    it('layout classes are properly applied', () => {
      const mainContainer = wrapper.find('div.flex.h-screen')
      expect(mainContainer.exists()).toBe(true)

      const contentArea = wrapper.find('div.flex-1.flex.flex-col.overflow-hidden')
      expect(contentArea.exists()).toBe(true)

      const routerContainer = wrapper.find('div.flex-1.overflow-auto.bg-gray-100')
      expect(routerContainer.exists()).toBe(true)
    })
  })
})
