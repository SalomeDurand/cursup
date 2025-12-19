<script setup lang="ts">
import {onMounted, ref, watch} from "vue";
import Chart, {type ChartData, type ChartOptions, type ChartType} from 'chart.js/auto';
interface Props {
  type: ChartType;
  data: ChartData;
  options?: ChartOptions;
}

const props = defineProps<Props>();
const chartCanvas = ref(null);
const chartInstance = ref(null);

const createChart = function(){
  if(chartInstance.value){
    chartInstance.value.destroy();
  }
  chartInstance.value = new Chart(chartCanvas.value, {
    type: props.type,
    data: props.data,
    options: props.options
  });
}

// if data change
watch(()=> props.data, () => {
  if(chartInstance.value){
    chartInstance.value.data = props.data;
    chartInstance.value.update();
  }
}, {deep : true});

// recreate chart if type change
watch(() => props.type, () => {
  createChart();
})

onMounted(() => {
  createChart();
})
</script>

<template>
  <div>
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<style scoped>

</style>
