import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import StudentSearchBar from '@/components/student/StudentSearchBar.vue'

const students = [
  {
    id: 1,
    name: 'Alice Martin',
    studentNumber: 'S001',
    group: 'A1',
    level: 'L1',
    average: 12.5,
  },
  {
    id: 2,
    name: 'Bob Durand',
    studentNumber: 'S002',
    group: 'A2',
    level: 'L1',
    enDifficulte: true,
  },
  {
    id: 3,
    name: 'Charlie Dupont',
    studentNumber: 'S003',
    group: 'B1',
    level: 'L2',
  },
]

describe('StudentSearchBar', () => {
  it('renders input correctly', () => {
    const wrapper = mount(StudentSearchBar, {
      props: { students },
    })

    expect(wrapper.find('input').exists()).toBe(true)
  })

  it('shows suggestions when focusing input', async () => {
    const wrapper = mount(StudentSearchBar, {
      props: { students },
    })

    const input = wrapper.find('input')

    await input.trigger('focus')

    expect(wrapper.find('.absolute.z-50').exists()).toBe(true)
  })

  it('filters students by name', async () => {
    const wrapper = mount(StudentSearchBar, {
      props: { students },
    })

    const input = wrapper.find('input')

    await input.setValue('Alice')
    await input.trigger('focus')

    expect(wrapper.text()).toContain('Alice Martin')
    expect(wrapper.text()).not.toContain('Bob Durand')
  })

  it('emits select-student when clicking a student', async () => {
    const wrapper = mount(StudentSearchBar, {
      props: { students },
    })

    const input = wrapper.find('input')

    await input.setValue('Alice')
    await input.trigger('focus')

    const button = wrapper
      .findAll('button')
      .find(b => b.text().includes('Alice Martin'))

    expect(button).toBeTruthy()

    await button!.trigger('click')

    expect(wrapper.emitted('select-student')).toBeTruthy()
    expect(wrapper.emitted('select-student')![0]).toEqual([1])
  })

  it('clears search when clicking close button', async () => {
    const wrapper = mount(StudentSearchBar, {
      props: { students },
    })

    const input = wrapper.find('input')

    await input.setValue('Alice')

    const closeBtn = wrapper.find('button svg') // bouton close
    await closeBtn.trigger('click')

    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('')
  })

  it('shows "no results" when filter returns empty', async () => {
    const wrapper = mount(StudentSearchBar, {
      props: { students },
    })

    const input = wrapper.find('input')

    await input.setValue('zzz')
    await input.trigger('focus')

    expect(wrapper.text()).toContain('Aucun étudiant trouvé')
  })
})
