import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StudentSurveyView from '@/views/studentViews/studentSurveyView.vue'

describe('StudentSurveyView.vue', () => {
  it('renders router-view', () => {
    const wrapper = mount(StudentSurveyView, {
      global: {
        stubs: {
          'router-view': {
            template: '<div data-test="router-view-stub" />',
          },
        },
      },
    })

    expect(wrapper.find('[data-test="router-view-stub"]').exists()).toBe(true)
  })
})
