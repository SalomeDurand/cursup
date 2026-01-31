import { mount } from '@vue/test-utils'
import gradeCardComponent from '@/components/student/gradeCardComponent.vue'

describe('gradeCardComponent', () => {
  it.each([
    { note: 8, expectedClass: 'text-red-primary' },
    { note: 10, expectedClass: 'text-orange-primary' },
    { note: 15, expectedClass: 'text-green-primary' }
  ])('applies correct color for note $note', ({ note, expectedClass }) => {
    const wrapper = mount(gradeCardComponent, {
      props: {
        label: 'Maths',
        note
      }
    })

    expect(wrapper.find('.font-medium').classes()).toContain(expectedClass)
  })
})
