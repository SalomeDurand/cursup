import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import QuestionRenderer from '@/components/survey/QuestionRenderer.vue'
import type { Question } from '@/stores/surveyStore'

describe('QuestionRenderer.vue', () => {

  describe('Text input', () => {
    const textQuestion: Question = {
      id: 1,
      type: 'text',
      label: 'What is your name?',
      required: true,
    }

    it('renders text input with label and required asterisk', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: textQuestion,
          index: 0,
        },
      })

      expect(wrapper.text()).toContain('1. What is your name?')
      expect(wrapper.text()).toContain('*')
      expect(wrapper.find('input[type="text"]').exists()).toBe(true)
    })

    it('displays initial value', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: textQuestion,
          index: 0,
          modelValue: 'John Doe',
        },
      })

      const input = wrapper.find('input[type="text"]')
      expect((input.element as HTMLInputElement).value).toBe('John Doe')
    })

    it('emits update:modelValue when text changes', async () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: textQuestion,
          index: 0,
        },
      })

      const input = wrapper.find('input[type="text"]')
      await input.setValue('Jane Doe')

      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Jane Doe'])
    })

    it('emits null when text is cleared', async () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: textQuestion,
          index: 0,
          modelValue: 'John',
        },
      })

      const input = wrapper.find('input[type="text"]')
      await input.setValue('')

      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
    })

    it('displays error message and error styling', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: textQuestion,
          index: 0,
          error: 'This field is required',
        },
      })

      expect(wrapper.text()).toContain('This field is required')
      expect(wrapper.find('.border-red-primary').exists()).toBe(true)
    })
  })

  describe('Textarea', () => {
    const textareaQuestion: Question = {
      id: 2,
      type: 'textarea',
      label: 'Tell us more',
      required: false,
    }

    it('renders textarea without required asterisk', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: textareaQuestion,
          index: 1,
        },
      })

      expect(wrapper.text()).toContain('2. Tell us more')
      expect(wrapper.text()).not.toContain('*')
      expect(wrapper.find('textarea').exists()).toBe(true)
    })

    it('displays initial value in textarea', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: textareaQuestion,
          index: 1,
          modelValue: 'Long text here',
        },
      })

      const textarea = wrapper.find('textarea')
      expect((textarea.element as HTMLTextAreaElement).value).toBe('Long text here')
    })

    it('emits update:modelValue when textarea changes', async () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: textareaQuestion,
          index: 1,
        },
      })

      const textarea = wrapper.find('textarea')
      await textarea.setValue('New long text')

      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['New long text'])
    })
  })

  describe('Number input', () => {
    const numberQuestion: Question = {
      id: 3,
      type: 'number',
      label: 'How old are you?',
      required: true,
    }

    it('renders number input', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: numberQuestion,
          index: 2,
        },
      })

      expect(wrapper.text()).toContain('3. How old are you?')
      expect(wrapper.find('input[type="number"]').exists()).toBe(true)
    })

    it('displays initial numeric value', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: numberQuestion,
          index: 2,
          modelValue: 25,
        },
      })

      const input = wrapper.find('input[type="number"]')
      expect((input.element as HTMLInputElement).value).toBe('25')
    })

    it('emits numeric value when number changes', async () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: numberQuestion,
          index: 2,
        },
      })

      const input = wrapper.find('input[type="number"]')
      await input.setValue('30')

      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([30])
    })

    it('emits null when number is cleared', async () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: numberQuestion,
          index: 2,
          modelValue: 25,
        },
      })

      const input = wrapper.find('input[type="number"]')
      await input.setValue('')

      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
    })
  })

  describe('Radio buttons', () => {
    const radioQuestion: Question = {
      id: 4,
      type: 'radio',
      label: 'Choose one',
      required: true,
      options: ['Option A', 'Option B', 'Option C'],
    }

    it('renders all radio options', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: radioQuestion,
          index: 3,
        },
      })

      expect(wrapper.text()).toContain('4. Choose one')
      const radios = wrapper.findAll('input[type="radio"]')
      expect(radios).toHaveLength(3)
      expect(wrapper.text()).toContain('Option A')
      expect(wrapper.text()).toContain('Option B')
      expect(wrapper.text()).toContain('Option C')
    })

    it('checks the selected option', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: radioQuestion,
          index: 3,
          modelValue: 'Option B',
        },
      })

      const radios = wrapper.findAll('input[type="radio"]')
      expect((radios[0].element as HTMLInputElement).checked).toBe(false)
      expect((radios[1].element as HTMLInputElement).checked).toBe(true)
      expect((radios[2].element as HTMLInputElement).checked).toBe(false)
    })

    it('emits update:modelValue when radio is selected', async () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: radioQuestion,
          index: 3,
        },
      })

      const radios = wrapper.findAll('input[type="radio"]')
      await radios[1].trigger('change')

      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['Option B'])
    })
  })

  describe('Checkboxes', () => {
    const checkboxQuestion: Question = {
      id: 5,
      type: 'checkbox',
      label: 'Select multiple',
      required: false,
      options: ['Choice 1', 'Choice 2', 'Choice 3'],
    }

    it('renders all checkbox options', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: checkboxQuestion,
          index: 4,
        },
      })

      expect(wrapper.text()).toContain('5. Select multiple')
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      expect(checkboxes).toHaveLength(3)
      expect(wrapper.text()).toContain('Choice 1')
      expect(wrapper.text()).toContain('Choice 2')
      expect(wrapper.text()).toContain('Choice 3')
    })

    it('checks selected options', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: checkboxQuestion,
          index: 4,
          modelValue: ['Choice 1', 'Choice 3'],
        },
      })

      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      expect((checkboxes[0].element as HTMLInputElement).checked).toBe(true)
      expect((checkboxes[1].element as HTMLInputElement).checked).toBe(false)
      expect((checkboxes[2].element as HTMLInputElement).checked).toBe(true)
    })

    it('emits array when checkbox is checked', async () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: checkboxQuestion,
          index: 4,
          modelValue: [],
        },
      })

      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      await checkboxes[0].setValue(true)

      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Choice 1']])
    })

    it('adds to existing selections when another checkbox is checked', async () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: checkboxQuestion,
          index: 4,
          modelValue: ['Choice 1'],
        },
      })

      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      await checkboxes[2].setValue(true)

      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Choice 1', 'Choice 3']])
    })

    it('removes from selections when checkbox is unchecked', async () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: checkboxQuestion,
          index: 4,
          modelValue: ['Choice 1', 'Choice 2'],
        },
      })

      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      await checkboxes[0].setValue(false)

      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([['Choice 2']])
    })

    it('emits null when all checkboxes are unchecked', async () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: checkboxQuestion,
          index: 4,
          modelValue: ['Choice 1'],
        },
      })

      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      await checkboxes[0].setValue(false)

      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
    })

    it('handles null modelValue by treating it as empty array', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: checkboxQuestion,
          index: 4,
          modelValue: null,
        },
      })

      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      checkboxes.forEach(checkbox => {
        expect((checkbox.element as HTMLInputElement).checked).toBe(false)
      })
    })
  })

  describe('Error handling', () => {
    it('displays error for text input', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: { id: 1, type: 'text', label: 'Name', required: true },
          index: 0,
          error: 'Name is required',
        },
      })

      const errorMessage = wrapper.find('p.text-red-primary')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toBe('Name is required')
    })

    it('displays error for checkbox', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: {
            id: 1,
            type: 'checkbox',
            label: 'Choose',
            required: true,
            options: ['A', 'B'],
          },
          index: 0,
          error: 'At least one option is required',
        },
      })

      const errorMessage = wrapper.find('p.text-red-primary')
      expect(errorMessage.exists()).toBe(true)
      expect(errorMessage.text()).toBe('At least one option is required')
    })

    it('does not display error when error prop is undefined', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: { id: 1, type: 'text', label: 'Name', required: true },
          index: 0,
        },
      })

      const errorMessage = wrapper.find('p.text-red-primary')
      expect(errorMessage.exists()).toBe(false)
    })
  })

  describe('Edge cases', () => {
    it('handles question without options for checkbox gracefully', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: { id: 1, type: 'checkbox', label: 'Test', required: false },
          index: 0,
        },
      })

      expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(0)
    })

    it('handles question without options for radio gracefully', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: { id: 1, type: 'radio', label: 'Test', required: false },
          index: 0,
        },
      })

      expect(wrapper.findAll('input[type="radio"]')).toHaveLength(0)
    })

    it('displays correct question number based on index', () => {
      const wrapper = mount(QuestionRenderer, {
        props: {
          question: { id: 1, type: 'text', label: 'Question', required: false },
          index: 9,
        },
      })

      expect(wrapper.text()).toContain('10. Question')
    })
  })
})
