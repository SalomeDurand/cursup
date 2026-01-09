<script setup lang="ts">
import { ref, watch, onMounted, defineExpose } from "vue";
import Chart, { type ChartData, type ChartOptions, type ChartType } from 'chart.js/auto';

interface Props {
  type: ChartType;
  data: ChartData;
  options?: ChartOptions;
}

const props = defineProps<Props>();

const chartCanvas = ref<HTMLCanvasElement | null>(null);
const chartInstance = ref<Chart | null>(null);

const createChart = () => {
  if (chartInstance.value) chartInstance.value.destroy();

  if (chartCanvas.value) {
    chartInstance.value = new Chart(chartCanvas.value, {
      type: props.type,
      data: props.data,
      options: props.options
    });
  }
};
// if data change
watch(() => props.data, () => {
  if (chartInstance.value) {
    chartInstance.value.data = props.data;
    chartInstance.value.update();
  }
}, { deep: true });
// recreate chart if type change
watch(() => props.type, () => {
  createChart();
});

onMounted(createChart);
defineExpose({ chartInstance });

defineOptions({
  name: 'ChartComponent'
});
</script>

<template>
  <div class="w-full h-full relative">
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>
