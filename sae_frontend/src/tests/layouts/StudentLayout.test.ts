import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, flushPromises, VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import StudentLayout from '@/components/layouts/StudentLayout.vue'

const mockPush = vi.fn()

const mockRoute = {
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
}

vi.mock('vue-router', () => ({
  useRouter: vi.fn(() => ({ push: mockPush })),
  useRoute: vi.fn(() => mockRoute),
  RouterView: {
    name: 'RouterView',
    template: '<div class="router-view-stub" />',
  },
}))

vi.mock('~icons/material-symbols/settings', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))
vi.mock('~icons/material-symbols/dashboard-2', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))
vi.mock('~icons/material-symbols/monitoring-rounded', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))
vi.mock('~icons/material-symbols/how-to-vote-sharp', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))

const createWrapper = (innerWidth = 1024) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: innerWidth,
  })

  return mount(StudentLayout, {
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
          template: '<div class="router-view-stub" />',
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

describe('StudentLayout', () => {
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
      expect(createWrapper().find('.flex-1.flex.flex-col.overflow-hidden').exists()).toBe(true)
    })

    it('should render all 6 ElementSidebar items', () => {
      expect(createWrapper().findAllComponents({ name: 'ElementSidebar' })).toHaveLength(6)
    })
  })

  describe('Sidebar State Management', () => {
    it('should initialize sidebar as open when width >= 1024px', () => {
      expect(createWrapper(1024).vm.sidebarOpen).toBe(true)
    })

    it('should initialize sidebar as closed when width < 1024px', () => {
      expect(createWrapper(800).vm.sidebarOpen).toBe(false)
    })

    it('should pass open prop to AppSidebar', () => {
      expect(
        createWrapper(1024).findComponent({ name: 'AppSidebar' }).props('open'),
      ).toBe(true)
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

  describe('Responsive Sidebar Spacer', () => {
    it('should render sidebar spacer with md:block', () => {
      expect(createWrapper().find('.hidden.md\\:block').exists()).toBe(true)
    })

    it('should apply flex-shrink-0 to sidebar spacer', () => {
      expect(createWrapper().find('.flex-shrink-0').exists()).toBe(true)
    })

    it('should apply transition-all to sidebar spacer', () => {
      expect(createWrapper().find('.transition-all').exists()).toBe(true)
    })

    it('should apply duration-300 to sidebar spacer', () => {
      expect(createWrapper().find('.duration-300').exists()).toBe(true)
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

    it('should have icons for all items', () => {
      createWrapper().vm.navItems.forEach((item) => {
        expect(item.icon).toBeDefined()
      })
    })

    it('all hrefs should start with /student/', () => {
      createWrapper().vm.navItems.forEach((item) => {
        expect(item.href).toMatch(/^\/student\//)
      })
    })

    it('should pass correct props to each ElementSidebar', () => {
      const items = createWrapper().findAllComponents({
        name: 'ElementSidebar',
      })

      expect(items[0].props('label')).toBe('Tableau de bord')
      expect(items[0].props('href')).toBe('/student/dashboard')

      expect(items[1].props('label')).toBe('Résultats')

      expect(items[5].props('label')).toBe('Paramètres')
    })

    it('first item should have modelValue true by default', () => {
      const items = createWrapper().findAllComponents({
        name: 'ElementSidebar',
      })

      expect(items[0].props('modelValue')).toBe(true)
      expect(items[1].props('modelValue')).toBe(false)
    })

    it('all items should have modelValue as boolean', () => {
      const items = createWrapper().findAllComponents({
        name: 'ElementSidebar',
      })

      items.forEach((item: VueWrapper<Record<string, unknown>>) => {
        expect(
          typeof (item.props() as Record<string, unknown>)['modelValue'],
        ).toBe('boolean')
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

    it('should update modelValue on correct ElementSidebar', async () => {
      const wrapper = createWrapper()

      wrapper.vm.setActive(4)

      await wrapper.vm.$nextTick()

      const items = wrapper.findAllComponents({
        name: 'ElementSidebar',
      })

      expect(items[4].props('modelValue')).toBe(true)
      expect(items[0].props('modelValue')).toBe(false)
    })

    it('should update activeIndex when ElementSidebar emits update:modelValue', async () => {
      const wrapper = createWrapper()

      wrapper
        .findAllComponents({ name: 'ElementSidebar' })[3]
        .vm.$emit('update:modelValue')

      await wrapper.vm.$nextTick()

      expect(wrapper.vm.activeIndex).toBe(3)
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
      expect(createWrapper().vm.header?.description).toBe(
        'Bienvenue sur votre tableau de bord',
      )
    })

    it('should render title in AppHeader slot', () => {
      expect(createWrapper().find('.app-header').text()).toContain(
        'Tableau de bord',
      )
    })

    it('should render description in AppHeader slot', () => {
      expect(createWrapper().find('.app-header').text()).toContain(
        'Bienvenue sur votre tableau de bord',
      )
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

    it('should have aria-label "Fermer le menu" when sidebar is open', () => {
      expect(createWrapper().find('button').attributes('aria-label')).toBe(
        'Fermer le menu',
      )
    })

    it('should have aria-label "Ouvrir le menu" when sidebar is closed', async () => {
      const wrapper = createWrapper()

      wrapper.vm.sidebarOpen = false

      await wrapper.vm.$nextTick()

      expect(wrapper.find('button').attributes('aria-label')).toBe(
        'Ouvrir le menu',
      )
    })

    it('first span should have rotate-45 when sidebar is open', async () => {
      const wrapper = createWrapper()

      wrapper.vm.sidebarOpen = true

      await wrapper.vm.$nextTick()

      expect(wrapper.find('button').findAll('span')[0].classes()).toContain(
        'rotate-45',
      )
    })

    it('second span should have opacity-0 when sidebar is open', async () => {
      const wrapper = createWrapper()

      wrapper.vm.sidebarOpen = true

      await wrapper.vm.$nextTick()

      expect(wrapper.find('button').findAll('span')[1].classes()).toContain(
        'opacity-0',
      )
    })

    it('third span should have -rotate-45 when sidebar is open', async () => {
      const wrapper = createWrapper()

      wrapper.vm.sidebarOpen = true

      await wrapper.vm.$nextTick()

      expect(wrapper.find('button').findAll('span')[2].classes()).toContain(
        '-rotate-45',
      )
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

  describe('Student Specific Navigation', () => {
    it('should include results navigation item', () => {
      expect(
        createWrapper().vm.navItems.some((i) => i.label === 'Résultats'),
      ).toBe(true)
    })

    it('should include parcours navigation item', () => {
      expect(
        createWrapper().vm.navItems.some((i) => i.label === 'Parcours'),
      ).toBe(true)
    })

    it('should include projects navigation item', () => {
      expect(
        createWrapper().vm.navItems.some((i) => i.label === 'Mes projets'),
      ).toBe(true)
    })

    it('should include surveys navigation item', () => {
      expect(
        createWrapper().vm.navItems.some((i) => i.label === 'Campagnes'),
      ).toBe(true)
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

  describe('Layout Structure', () => {
    it('should have complete layout structure', () => {
      const wrapper = createWrapper()

      expect(wrapper.find('.flex.h-screen').exists()).toBe(true)
      expect(
        wrapper.findComponent({ name: 'AppSidebar' }).exists(),
      ).toBe(true)

      expect(wrapper.find('.flex-1.flex.flex-col').exists()).toBe(true)

      expect(
        wrapper.findComponent({ name: 'AppHeader' }).exists(),
      ).toBe(true)

      expect(
        wrapper.findComponent({ name: 'RouterView' }).exists(),
      ).toBe(true)
    })

    it('should have bg-gray-100 on content background', () => {
      expect(createWrapper().find('.bg-gray-100').exists()).toBe(true)
    })

    it('should have overflow-hidden on main content area', () => {
      expect(createWrapper().find('.overflow-hidden').exists()).toBe(true)
    })

    it('should have overflow-auto on scroll container', () => {
      expect(createWrapper().find('.overflow-auto').exists()).toBe(true)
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

    it('should preserve header after state changes', () => {
      const wrapper = createWrapper()

      const before = wrapper.vm.header

      wrapper.vm.sidebarOpen = false
      wrapper.vm.setActive(1)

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

      for (let i = 0; i < 12; i++) {
        wrapper.vm.setActive(i % 6)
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

    it('should render without errors after flushPromises', async () => {
      await flushPromises()

      expect(createWrapper().exists()).toBe(true)
    })
  })

  describe('onMounted media query listener', () => {
    it('should open sidebar when matchMedia fires with matches=true', async () => {
      let capturedListener:
        | ((e: Pick<MediaQueryListEvent, 'matches'>) => void)
        | undefined

      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          matches: false,
          media: query,
          onchange: null,

          addEventListener: vi.fn(
            (
              _event: string,
              listener: (e: Pick<MediaQueryListEvent, 'matches'>) => void,
            ) => {
              capturedListener = listener
            },
          ),

          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      })

      const wrapper = createWrapper(800)

      expect(wrapper.vm.sidebarOpen).toBe(false)

      capturedListener?.({ matches: true })

      await wrapper.vm.$nextTick()

      expect(wrapper.vm.sidebarOpen).toBe(true)
    })

    it('should not open sidebar when matchMedia fires with matches=false', async () => {
      let capturedListener:
        | ((e: Pick<MediaQueryListEvent, 'matches'>) => void)
        | undefined

      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          matches: false,
          media: query,
          onchange: null,

          addEventListener: vi.fn(
            (
              _event: string,
              listener: (e: Pick<MediaQueryListEvent, 'matches'>) => void,
            ) => {
              capturedListener = listener
            },
          ),

          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      })

      const wrapper = createWrapper(800)

      capturedListener?.({ matches: false })

      await wrapper.vm.$nextTick()

      expect(wrapper.vm.sidebarOpen).toBe(false)
    })
  })
})
