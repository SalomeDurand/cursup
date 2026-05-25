import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { mount, flushPromises, VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import HeadTeacherLayout from '@/components/layouts/HeadTeacherLayout.vue'

const mockPush = vi.fn()
const mockLogout = vi.fn()

const mockRoute = {
  path: '/headteacher/dashboard',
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

vi.mock('@/stores/userStore', () => ({
  useUserStore: () => ({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@doe.com',
    logout: mockLogout,
  }),
}))

vi.mock('~icons/material-symbols/groups', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))

vi.mock('~icons/material-symbols/school', () => ({
  default: { name: 'MockIcon', template: '<span />' },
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

vi.mock('~icons/material-symbols/warning-rounded', () => ({
  default: { name: 'MockIcon', template: '<span />' },
}))

const createWrapper = (innerWidth = 1024) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: innerWidth,
  })

  return mount(HeadTeacherLayout, {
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

describe('HeadTeacherLayout', () => {
  describe('Initial Render', () => {
    it('should render component', () => {
      expect(createWrapper().exists()).toBe(true)
    })

    it('should render flex container', () => {
      expect(createWrapper().find('.flex').exists()).toBe(true)
    })

    it('should render h-screen layout', () => {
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

    it('should render all ElementSidebar items', () => {
      expect(createWrapper().findAllComponents({ name: 'ElementSidebar' })).toHaveLength(7)
    })

    it('should render main content wrapper', () => {
      expect(createWrapper().find('.flex-1.flex.flex-col.overflow-hidden').exists()).toBe(true)
    })
  })

  describe('Sidebar State Management', () => {
    it('should initialize sidebar open on desktop', () => {
      expect(createWrapper(1024).vm.sidebarOpen).toBe(true)
    })

    it('should initialize sidebar closed on mobile', () => {
      expect(createWrapper(800).vm.sidebarOpen).toBe(false)
    })

    it('should pass open prop to AppSidebar', () => {
      expect(
        createWrapper().findComponent({ name: 'AppSidebar' }).props('open'),
      ).toBe(true)
    })

    it('should close sidebar when AppSidebar emits close', async () => {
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
    it('should render spacer', () => {
      expect(createWrapper().find('.hidden.md\\:block').exists()).toBe(true)
    })

    it('should apply flex-shrink-0', () => {
      expect(createWrapper().find('.flex-shrink-0').exists()).toBe(true)
    })

    it('should apply transition-all', () => {
      expect(createWrapper().find('.transition-all').exists()).toBe(true)
    })

    it('should apply duration-300', () => {
      expect(createWrapper().find('.duration-300').exists()).toBe(true)
    })

    it('should apply w-60 when open', async () => {
      const wrapper = createWrapper()

      wrapper.vm.sidebarOpen = true

      await wrapper.vm.$nextTick()

      expect(wrapper.find('.hidden.md\\:block').classes()).toContain('w-60')
    })

    it('should apply w-0 when closed', async () => {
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
      expect(labels).toContain('Mes étudiants')
      expect(labels).toContain('Cohortes')
      expect(labels).toContain('Statistiques')
      expect(labels).toContain('Campagnes')
      expect(labels).toContain('Alertes')
      expect(labels).toContain('Paramètres')
    })

    it('should have correct hrefs', () => {
      const hrefs = createWrapper().vm.navItems.map((i) => i.href)

      expect(hrefs).toContain('/headteacher/dashboard')
      expect(hrefs).toContain('/headteacher/students')
      expect(hrefs).toContain('/headteacher/groups')
      expect(hrefs).toContain('/headteacher/stats')
      expect(hrefs).toContain('/headteacher/surveys')
      expect(hrefs).toContain('/headteacher/alerts')
      expect(hrefs).toContain('/headteacher/settings')
    })

    it('should have icons for all items', () => {
      createWrapper().vm.navItems.forEach((item) => {
        expect(item.icon).toBeDefined()
      })
    })

    it('all hrefs should start with /headteacher/', () => {
      createWrapper().vm.navItems.forEach((item) => {
        expect(item.href).toMatch(/^\/headteacher\//)
      })
    })

    it('should pass correct props to ElementSidebar', () => {
      const items = createWrapper().findAllComponents({
        name: 'ElementSidebar',
      })

      expect(items[0].props('label')).toBe('Tableau de bord')
      expect(items[0].props('href')).toBe('/headteacher/dashboard')

      expect(items[3].props('label')).toBe('Statistiques')

      expect(items[6].props('label')).toBe('Paramètres')
    })

    it('first item should have modelValue true by default', () => {
      const items = createWrapper().findAllComponents({
        name: 'ElementSidebar',
      })

      expect(items[0].props('modelValue')).toBe(true)
      expect(items[1].props('modelValue')).toBe(false)
    })

    it('all items should have boolean modelValue', () => {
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

    it('should update activeIndex with setActive', () => {
      const wrapper = createWrapper()

      wrapper.vm.setActive(4)

      expect(wrapper.vm.activeIndex).toBe(4)
    })

    it('should cycle through all indices', () => {
      const wrapper = createWrapper()

      for (let i = 0; i < wrapper.vm.navItems.length; i++) {
        wrapper.vm.setActive(i)
        expect(wrapper.vm.activeIndex).toBe(i)
      }
    })

    it('should update correct modelValue', async () => {
      const wrapper = createWrapper()

      wrapper.vm.setActive(5)

      await wrapper.vm.$nextTick()

      const items = wrapper.findAllComponents({
        name: 'ElementSidebar',
      })

      expect(items[5].props('modelValue')).toBe(true)
      expect(items[0].props('modelValue')).toBe(false)
    })

    it('should update activeIndex when ElementSidebar emits update:modelValue', async () => {
      const wrapper = createWrapper()

      wrapper.findAllComponents({
        name: 'ElementSidebar',
      })[3].vm.$emit('update:modelValue')

      await wrapper.vm.$nextTick()

      expect(wrapper.vm.activeIndex).toBe(3)
    })
  })

  describe('Header Computation', () => {
    it('should compute header from route', () => {
      expect(createWrapper().vm.header).toEqual({
        title: 'Tableau de bord',
        description: 'Bienvenue sur votre tableau de bord',
      })
    })

    it('should render title in slot', () => {
      expect(createWrapper().find('.app-header').text()).toContain(
        'Tableau de bord',
      )
    })

    it('should render description in slot', () => {
      expect(createWrapper().find('.app-header').text()).toContain(
        'Bienvenue sur votre tableau de bord',
      )
    })

    it('should render user full name', () => {
      expect(createWrapper().find('.app-header').text()).toContain(
        'John Doe',
      )
    })
  })

  describe('Hamburger Button', () => {
    it('should render button', () => {
      expect(createWrapper().find('button').exists()).toBe(true)
    })

    it('should toggle sidebar on click', async () => {
      const wrapper = createWrapper()

      expect(wrapper.vm.sidebarOpen).toBe(true)

      await wrapper.find('button').trigger('click')

      expect(wrapper.vm.sidebarOpen).toBe(false)

      await wrapper.find('button').trigger('click')

      expect(wrapper.vm.sidebarOpen).toBe(true)
    })

    it('should have open aria-label', () => {
      expect(createWrapper().find('button').attributes('aria-label')).toBe(
        'Fermer le menu',
      )
    })

    it('should have closed aria-label', async () => {
      const wrapper = createWrapper()

      wrapper.vm.sidebarOpen = false

      await wrapper.vm.$nextTick()

      expect(wrapper.find('button').attributes('aria-label')).toBe(
        'Ouvrir le menu',
      )
    })

    it('should apply rotate-45 class on first span', async () => {
      const wrapper = createWrapper()

      wrapper.vm.sidebarOpen = true

      await wrapper.vm.$nextTick()

      expect(wrapper.findAll('span')[0].classes()).toContain('rotate-45')
    })

    it('should apply opacity-0 class on second span', async () => {
      const wrapper = createWrapper()

      wrapper.vm.sidebarOpen = true

      await wrapper.vm.$nextTick()

      expect(wrapper.findAll('span')[1].classes()).toContain('opacity-0')
    })

    it('should apply -rotate-45 class on third span', async () => {
      const wrapper = createWrapper()

      wrapper.vm.sidebarOpen = true

      await wrapper.vm.$nextTick()

      expect(wrapper.findAll('span')[2].classes()).toContain('-rotate-45')
    })

    it('should remove animation classes when closed', async () => {
      const wrapper = createWrapper()

      wrapper.vm.sidebarOpen = false

      await wrapper.vm.$nextTick()

      const spans = wrapper.findAll('span')

      expect(spans[0].classes()).not.toContain('rotate-45')
      expect(spans[1].classes()).not.toContain('opacity-0')
      expect(spans[2].classes()).not.toContain('-rotate-45')
    })
  })

  describe('Logout', () => {
    it('should logout and redirect', async () => {
      const removeItemSpy = vi.spyOn(Storage.prototype, 'removeItem')

      const wrapper = createWrapper()

      wrapper.findComponent({ name: 'AppHeader' }).vm.$emit('logout')

      await wrapper.vm.$nextTick()

      expect(mockLogout).toHaveBeenCalled()

      expect(removeItemSpy).toHaveBeenCalledWith('token')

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

    it('should have bg-gray-100', () => {
      expect(createWrapper().find('.bg-gray-100').exists()).toBe(true)
    })

    it('should have overflow-hidden', () => {
      expect(createWrapper().find('.overflow-hidden').exists()).toBe(true)
    })

    it('should have overflow-auto', () => {
      expect(createWrapper().find('.overflow-auto').exists()).toBe(true)
    })
  })

  describe('HeadTeacher Specific Behavior', () => {
    it('should contain alerts item', () => {
      expect(
        createWrapper().vm.navItems.some((i) => i.label === 'Alertes'),
      ).toBe(true)
    })

    it('should contain statistics item', () => {
      expect(
        createWrapper().vm.navItems.some(
          (i) => i.label === 'Statistiques',
        ),
      ).toBe(true)
    })

    it('should contain cohorts item', () => {
      expect(
        createWrapper().vm.navItems.some((i) => i.label === 'Cohortes'),
      ).toBe(true)
    })
  })

  describe('State Persistence', () => {
    it('should maintain activeIndex across sidebar toggles', () => {
      const wrapper = createWrapper()

      wrapper.vm.setActive(5)

      wrapper.vm.sidebarOpen = false

      expect(wrapper.vm.activeIndex).toBe(5)

      wrapper.vm.sidebarOpen = true

      expect(wrapper.vm.activeIndex).toBe(5)
    })

    it('should preserve header after state changes', () => {
      const wrapper = createWrapper()

      const before = wrapper.vm.header

      wrapper.vm.sidebarOpen = false

      wrapper.vm.setActive(2)

      expect(wrapper.vm.header).toEqual(before)
    })
  })

  describe('Edge Cases', () => {
    it('should handle exact 1024 threshold', () => {
      expect(createWrapper(1024).vm.sidebarOpen).toBe(true)
    })

    it('should handle width below threshold', () => {
      expect(createWrapper(1023).vm.sidebarOpen).toBe(false)
    })

    it('should handle small screens', () => {
      expect(createWrapper(320).vm.sidebarOpen).toBe(false)
    })

    it('should handle very large screens', () => {
      expect(createWrapper(4000).vm.sidebarOpen).toBe(true)
    })

    it('should handle rapid navigation switching', () => {
      const wrapper = createWrapper()

      for (let i = 0; i < 20; i++) {
        wrapper.vm.setActive(i % 7)
      }

      expect(wrapper.vm.activeIndex).toBeDefined()
    })

    it('should persist sidebar state across toggles', () => {
      const wrapper = createWrapper()

      const initial = wrapper.vm.sidebarOpen

      wrapper.vm.sidebarOpen = !initial
      wrapper.vm.sidebarOpen = initial

      expect(wrapper.vm.sidebarOpen).toBe(initial)
    })

    it('should render after flushPromises', async () => {
      await flushPromises()

      expect(createWrapper().exists()).toBe(true)
    })
  })

  describe('Media Query Listener', () => {
    it('should open sidebar when matches=true', async () => {
      let capturedListener:
        | ((e: Pick<MediaQueryListEvent, 'matches'>) => void)
        | null = null

      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation(() => ({
          matches: false,
          media: '(min-width: 1024px)',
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

      if (capturedListener !== null) {
        const fn = capturedListener as (
          e: Pick<MediaQueryListEvent, 'matches'>
        ) => void

        fn({ matches: true })

        await wrapper.vm.$nextTick()

        expect(wrapper.vm.sidebarOpen).toBe(true)
      }
    })

    it('should stay closed when matches=false', async () => {
      let capturedListener:
        | ((e: Pick<MediaQueryListEvent, 'matches'>) => void)
        | null = null

      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation(() => ({
          matches: false,
          media: '(min-width: 1024px)',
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

      if (capturedListener !== null) {
        const fn = capturedListener as (
          e: Pick<MediaQueryListEvent, 'matches'>
        ) => void

        fn({ matches: false })

        await wrapper.vm.$nextTick()

        expect(wrapper.vm.sidebarOpen).toBe(false)
      }
    })
  })
})
