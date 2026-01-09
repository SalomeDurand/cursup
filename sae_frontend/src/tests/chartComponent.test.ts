import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import ChartComponent from '@/components/charts/ChartComponent.vue'

// Mock Chart.js
vi.mock('chart.js/auto', () => {
  return {
    default: class {
      data: object
      destroy: () => void
      update: () => void
      constructor() {
        this.data = {}
        this.destroy = vi.fn()
        this.update = vi.fn()
      }
    }
  }
})

describe('ChartComponent.vue', () => {
  const sampleData = {
    labels: ['Jan', 'Feb'],
    datasets: [{ label: 'Test', data: [1, 2] }]
  }

  it('renders a canvas', () => {
    const wrapper = mount(ChartComponent, { props: { type: 'bar', data: sampleData } })
    expect(wrapper.find('canvas').exists()).toBe(true)
  })

  it('creates chart on mount', () => {
    const wrapper = mount(ChartComponent, { props: { type: 'bar', data: sampleData } })
    const chartInstance = wrapper.vm.chartInstance
    expect(chartInstance).toBeDefined()
    expect(chartInstance?.data).toEqual({})
  })

  it('updates chart when props.data changes', async () => {
    const wrapper = mount(ChartComponent, { props: { type: 'bar', data: sampleData } })
    const chartInstance = wrapper.vm.chartInstance!
    chartInstance.update = vi.fn()

    const newData = {
      labels: ['Mar', 'Apr'],
      datasets: [{ label: 'Test', data: [3, 4] }]
    }
    await wrapper.setProps({ data: newData })

    expect(chartInstance.data).toStrictEqual(newData)
    expect(chartInstance.update).toHaveBeenCalled()
  })

  it('recreates chart when props.type changes', async () => {
    const wrapper = mount(ChartComponent, { props: { type: 'bar', data: sampleData } })
    const chartInstance = wrapper.vm.chartInstance!
    chartInstance.destroy = vi.fn()

    await wrapper.setProps({ type: 'line' })

    expect(chartInstance.destroy).toHaveBeenCalled()
    expect(wrapper.vm.chartInstance).not.toBe(chartInstance)
  })
})
