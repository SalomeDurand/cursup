import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('@/views/alumniViews/AlumniDashboardView.vue', () => ({
  default: {
    name: 'AlumniDashboardView',
    template: '<div data-test="alumni-dashboard" />',
  },
}))

import StudentBackgroundView from '@/views/studentViews/studentBackgroundView.vue'

describe('StudentBackgroundView.vue', () => {
  it('renders AlumniDashboardView', () => {
    const wrapper = mount(StudentBackgroundView)

    expect(wrapper.find('[data-test="alumni-dashboard"]').exists()).toBe(true)
  })
})
