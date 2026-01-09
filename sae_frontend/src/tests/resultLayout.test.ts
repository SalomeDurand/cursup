import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ResultLayout from '@/components/layouts/ResultLayout.vue'
import TabNav from '@/components/common/TabNav.vue'

describe('TabLayout', () => {
  describe('Computed properties', () => {
    it('should use default tabs when tabsOrder is not provided', () => {
      const wrapper = mount(ResultLayout)

      expect(wrapper.vm.tabs).toEqual(['notes', 'annotations'])
    })

    it('should use provided tabsOrder when given', () => {
      const wrapper = mount(ResultLayout, {
        props: {
          tabsOrder: ['custom1', 'custom2', 'custom3']
        }
      })

      expect(wrapper.vm.tabs).toEqual(['custom1', 'custom2', 'custom3'])
    })

    it('should create correct tabIndexMap from tabs', () => {
      const wrapper = mount(ResultLayout, {
        props: {
          tabsOrder: ['annotations', 'notes']
        }
      })

      expect(wrapper.vm.tabIndexMap).toEqual({
        annotations: 0,
        notes: 1
      })
    })
  })

  describe('Active tab management', () => {
    it('should start with activeIndex at 0 by default', () => {
      const wrapper = mount(ResultLayout)

      expect(wrapper.vm.activeIndex).toBe(0)
    })

    it('should accept custom initial activeIndex', () => {
      const wrapper = mount(ResultLayout, {
        props: {
          activeIndex: 1
        }
      })

      expect(wrapper.vm.activeIndex).toBe(1)
    })

    it('should update activeIndex when setActive is called', async () => {
      const wrapper = mount(ResultLayout)

      wrapper.vm.setActive(1)
      await wrapper.vm.$nextTick()

      expect(wrapper.vm.activeIndex).toBe(1)
    })

    it('should emit update:activeIndex when setActive is called', async () => {
      const wrapper = mount(ResultLayout)

      wrapper.vm.setActive(2)
      await wrapper.vm.$nextTick()

      expect(wrapper.emitted('update:activeIndex')).toBeTruthy()
      expect(wrapper.emitted('update:activeIndex')?.[0]).toEqual([2])
    })
  })

  describe('TabNav interaction', () => {
    it('should render correct number of TabNav components', () => {
      const wrapper = mount(ResultLayout)

      const tabNavs = wrapper.findAllComponents(TabNav)
      expect(tabNavs).toHaveLength(2) // Notes et Annotations
    })

    it('should pass correct props to TabNav components', () => {
      const wrapper = mount(ResultLayout)

      const tabNavs = wrapper.findAllComponents(TabNav)
      expect(tabNavs[0].props('label')).toBe('Notes')
      expect(tabNavs[1].props('label')).toBe('Annotations')
    })

    it('should mark first TabNav as active initially', () => {
      const wrapper = mount(ResultLayout)

      const tabNavs = wrapper.findAllComponents(TabNav)
      expect(tabNavs[0].props('modelValue')).toBe(true)
      expect(tabNavs[1].props('modelValue')).toBe(false)
    })

    it('should update active TabNav when activeIndex changes', async () => {
      const wrapper = mount(ResultLayout)

      wrapper.vm.setActive(1)
      await wrapper.vm.$nextTick()

      const tabNavs = wrapper.findAllComponents(TabNav)
      expect(tabNavs[0].props('modelValue')).toBe(false)
      expect(tabNavs[1].props('modelValue')).toBe(true)
    })

    it('should call setActive when TabNav emits update:modelValue', async () => {
      const wrapper = mount(ResultLayout)

      const tabNavs = wrapper.findAllComponents(TabNav)
      await tabNavs[1].vm.$emit('update:modelValue', true)

      expect(wrapper.vm.activeIndex).toBe(1)
    })
  })

  describe('Tab content visibility', () => {
    it('should show only the active tab content', () => {
      const wrapper = mount(ResultLayout, {
        slots: {
          'tab-notes': '<div class="notes-content">Notes content</div>',
          'tab-annotations': '<div class="annotations-content">Annotations content</div>'
        }
      })

      const notesTab = wrapper.find('.notes-content')
      const annotationsTab = wrapper.find('.annotations-content')

      expect(notesTab.isVisible()).toBe(true)
      expect(annotationsTab.isVisible()).toBe(false)
    })

    it('should switch visible tab when activeIndex changes', async () => {
      const wrapper = mount(ResultLayout, {
        slots: {
          'tab-notes': '<div class="notes-content">Notes content</div>',
          'tab-annotations': '<div class="annotations-content">Annotations content</div>'
        }
      })

      wrapper.vm.setActive(1)
      await wrapper.vm.$nextTick()

      const notesTab = wrapper.find('.notes-content')
      const annotationsTab = wrapper.find('.annotations-content')

      expect(notesTab.isVisible()).toBe(false)
      expect(annotationsTab.isVisible()).toBe(true)
    })

    it('should render correct number of tab containers based on tabsOrder', () => {
      const wrapper = mount(ResultLayout, {
        props: {
          tabsOrder: ['tab1', 'tab2', 'tab3']
        }
      })

      const tabContainers = wrapper.findAll('[class*="border-gray-border"]')
      expect(tabContainers).toHaveLength(3)
    })
  })

  describe('Slots', () => {
    it('should render sidebar slot content', () => {
      const wrapper = mount(ResultLayout, {
        slots: {
          sidebar: '<div class="custom-sidebar">Sidebar</div>'
        }
      })

      expect(wrapper.find('.custom-sidebar').exists()).toBe(true)
      expect(wrapper.find('.custom-sidebar').text()).toBe('Sidebar')
    })

    it('should render listComponent slot content', () => {
      const wrapper = mount(ResultLayout, {
        slots: {
          listComponent: '<div class="custom-list">List</div>'
        }
      })

      expect(wrapper.find('.custom-list').exists()).toBe(true)
      expect(wrapper.find('.custom-list').text()).toBe('List')
    })

    it('should render dynamic tab slots', () => {
      const wrapper = mount(ResultLayout, {
        props: {
          tabsOrder: ['custom']
        },
        slots: {
          'tab-custom': '<div class="custom-tab">Custom content</div>'
        }
      })

      expect(wrapper.find('.custom-tab').exists()).toBe(true)
    })
  })
})
