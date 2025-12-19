<script setup lang="ts">
import { ref } from 'vue';
import Chart from './components/charts/Chart.vue';
import type { ChartData, ChartOptions } from 'chart.js';
import { Chart as ChartJS, registerables } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
ChartJS.register(...registerables, ChartDataLabels);
const barData = ref<ChartData>({
  labels: ['Anne', 'Clément', 'Didier', 'Lena', 'Xander'],
  datasets: [{
    label: 'Note du dernier devoir',
    data: [12, 16, 13, 14, 9],
    backgroundColor: '#42b883'
  }]
});

const lineData = ref<ChartData>({
  labels: ['2', '5', '6', '9'],
  datasets: [{
    label: 'evolution des moyennes',
    data: [4, 8, 12, 18],
    borderColor: '#35495e',
    fill: false,
    tension: 0.4 //  curve tension
  }]
});

const pieData = ref<ChartData>({
  labels: ['Non progression', 'Progression'],
  datasets: [{
    data: [48, 52],
    backgroundColor: ['#ff6384', '#36a2eb']
  }]
});

const commonOptions: ChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  // possibiliter d'ajouter des animations si besoin
  plugins: {
    tooltip: {
      enabled: true // cache la popup si besoin
    },
    legend: {
      display: false // supprime les legendes si besoin
    }
  }
};

const pieOptions: ChartOptions = {
  ...commonOptions, // récuperation des options générales
  scales: {
    x: { display: false },
    y: { display: false }
  },
  plugins: {
    datalabels: {
      display: true,
      color: '#fff',
      font: { weight: 'bold', size: 16 },
      formatter: (value: number) => {
        return value + '%';
      }
    }
  }
};
</script>

<template>
  <div>

    <div>
      <div>
        <h3>Note du dernier devoir</h3>
        <div>
          <Chart type="bar" :data="barData" :options="commonOptions" />
        </div>
      </div>

      <div>
        <h3>evolution des moyennes</h3>
        <div>
          <Chart type="line" :data="lineData" :options="commonOptions" />
        </div>
      </div>

      <div>
        <h3>Progession groupe</h3>
        <div>
          <Chart type="pie" :data="pieData" :options="pieOptions" />
        </div>
      </div>
    </div>
  </div>
</template>

