<script setup lang="ts">
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import ChartComponent from '@/components/charts/ChartComponent.vue'
import GroupStudent from '~icons/material-symbols/groups'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import ArrowUp from '~icons/material-symbols/arrow-upward'
import ArrowDown from '~icons/material-symbols/arrow-downward'
import { ref } from 'vue'

const pieChartData = ref({
  labels: ['15,2%', '32,7%', '28,1%', '18,4%', '5,6%'],
  datasets: [
    {
      data: [15.2, 32.7, 28.1, 18.4, 5.6],
      backgroundColor: [
        'rgb(37, 99, 235)', // blue
        'rgb(234, 88, 12)', // orange
        'rgb(22, 163, 74)', // green
        'rgb(107, 114, 128)', // gray
        'rgb(202, 138, 4)', // yellow
      ],
      borderWidth: 0,
    },
  ],
})

const pieChartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
})

const progressionData = [
  { label: 'BUT 1 → BUT 2', value: '92.3%', trend: 'up', color: 'text-green-primary' },
  { label: 'BUT 2 → BUT 3', value: '88.7%', trend: 'up', color: 'text-green-primary' },
  { label: 'Redoublements', value: '9.2%', trend: 'neutral', color: 'text-gray-primary-text' },
  { label: 'Abandons', value: '3.1%', trend: 'down', color: 'text-red-primary' },
]

const showFilterPopup = ref(false)
const selectedFormat = ref<'pdf' | 'xlsx'>('pdf')
const filters = ref({ notes: true, progression: true, cards: true })

function exportData(useFilters = false) {
  const active = useFilters ? filters.value : { notes: true, progression: true, cards: true }
  if (selectedFormat.value === 'pdf') exportPDF(active)
  else exportXLSX(active)
  showFilterPopup.value = false
}

function exportPDF(active: typeof filters.value) {
  const now = new Date()
  const dateStr = now.toLocaleDateString('fr-FR').replace(/\//g, '-')
  const timeStr = now
    .toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    .replace(':', 'h')
  const formattedDate = `${dateStr}_${timeStr}`

  const displayDate = `Le ${now.toLocaleDateString('fr-FR')} à ${now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`

  import('jspdf').then(({ jsPDF }) => {
    const doc = new jsPDF()
    let y = 18

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(20)
    doc.setTextColor(30, 41, 59)
    doc.text('Rapport Statistiques', 14, y)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(148, 163, 184) // Couleur slate-400
    doc.text(displayDate, 196, y, { align: 'right' })

    y += 4
    doc.setDrawColor(37, 99, 235)
    doc.setLineWidth(1)
    doc.line(14, y, 196, y)
    y += 14

    // Fonction utilitaire pour styliser les titres de section
    const addSectionTitle = (title: string) => {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(13)
      doc.setTextColor(29, 78, 216)
      doc.text(title, 14, y)
      y += 6
    }

    // 2. SECTION : INDICATEURS CLÉS
    if (active.cards) {
      addSectionTitle('Indicateurs cles')

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(71, 85, 105)

      const cardsData = [
        `Etudiants suivis : 65`,
        `Taux de reussite : 89 %`,
        `Reorientations : 5`,
        `Abandons : 4`,
      ]

      cardsData.forEach((text) => {
        doc.setFillColor(203, 213, 225)
        doc.rect(14, y - 2.5, 2, 2, 'F')
        doc.text(text, 19, y)
        y += 6
      })
      y += 6
    }
    if (active.notes) {
      addSectionTitle('Repartition des notes')

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(71, 85, 105)

      const labels = ['15,2%', '32,7%', '28,1%', '18,4%', '5,6%']
      const refs = ['Tres bien', 'Bien', 'Assez bien', 'Passable', 'Insuffisant']

      labels.forEach((l, i) => {
        doc.setFillColor(203, 213, 225)
        doc.rect(14, y - 2.5, 2, 2, 'F')
        doc.text(`${refs[i]} : ${l}`, 19, y)
        y += 6
      })
      y += 6
    }
    if (active.progression) {
      addSectionTitle('Suivi de progression')

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(71, 85, 105)

      progressionData.forEach((item) => {
        const cleanLabel = item.label.replace('→', '->')
        doc.setFillColor(203, 213, 225)
        doc.rect(14, y - 2.5, 2, 2, 'F')
        doc.text(`${cleanLabel} : ${item.value}`, 19, y)
        y += 6
      })
    }
    doc.save(`rapport-stats-${formattedDate}.pdf`)
  })
}

function exportXLSX(active: typeof filters.value) {
  const now = new Date()
  import('xlsx').then((XLSX) => {
    const wb = XLSX.utils.book_new()
    if (active.cards) {
      const ws = XLSX.utils.aoa_to_sheet([
        ['Indicateur', 'Valeur'],
        ['Étudiants suivis', 65],
        ['Taux de réussite', '89 %'],
        ['Réorientations', 5],
        ['Abandons', 4],
      ])
      XLSX.utils.book_append_sheet(wb, ws, 'Indicateurs')
    }
    if (active.notes) {
      const ws = XLSX.utils.aoa_to_sheet([
        ['Mention', 'Pourcentage'],
        ['Très bien', '15,2%'],
        ['Bien', '32,7%'],
        ['Assez bien', '28,1%'],
        ['Passable', '18,4%'],
        ['Insuffisant', '5,6%'],
      ])
      XLSX.utils.book_append_sheet(wb, ws, 'Notes')
    }
    if (active.progression) {
      const ws = XLSX.utils.aoa_to_sheet([
        ['Parcours', 'Taux'],
        ...progressionData.map((d) => [d.label, d.value]),
      ])
      XLSX.utils.book_append_sheet(wb, ws, 'Progression')
    }
    XLSX.writeFile(wb, 'rapport-stats' + now + '.xlsx')
  })
}
</script>

<template>
  <div class="flex flex-col h-full bg-gray-light-bg p-4 gap-4 overflow-auto relative">
    <div class="flex flex-wrap gap-4 flex-shrink-0">
      <QuickInfoCard title="Étudiants suivis" data="65" :icon="GroupStudent" info="" color="blue" />
      <QuickInfoCard title="Réorientations" data="5" :icon="Alerts" info="" color="red" />
      <QuickInfoCard title="Taux de réussite" data="89 %" :icon="Stats" info="" color="green" />
      <QuickInfoCard title="Abandons" data="4" :icon="Edit" info="" color="yellow" />
    </div>

    <div class="flex flex-col custom-md:flex-row gap-4 flex-shrink-0">
      <div class="bg-white rounded-xl shadow-sm p-6 flex-1 min-w-0">
        <h3 class="text-lg font-semibold text-blue-dark mb-4">Répartition des Notes</h3>
        <div class="h-64 relative">
          <ChartComponent type="pie" :data="pieChartData" :options="pieChartOptions" />
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm p-6 flex-1">
        <h3 class="text-lg font-semibold text-blue-dark mb-4">Suivi de Progression</h3>
        <div class="flex flex-col gap-4">
          <div
            v-for="(item, index) in progressionData"
            :key="index"
            class="flex items-center justify-between py-2 border-b border-gray-border last:border-b-0"
          >
            <span class="text-gray-primary-text">{{ item.label }}</span>
            <div class="flex items-center gap-1" :class="item.color">
              <component
                :is="item.trend === 'up' ? ArrowUp : item.trend === 'down' ? ArrowDown : 'span'"
                v-if="item.trend !== 'neutral'"
                class="w-5 h-5"
              />
              <span v-else class="w-5 text-center">—</span>
              <span class="font-semibold">{{ item.value }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      class="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between flex-wrap gap-3"
    >
      <h3 class="text-lg font-semibold text-blue-dark">Actions et Exports</h3>
      <div class="flex flex-wrap gap-3">
        <button
          @click="showFilterPopup = true"
          class="px-4 py-2 bg-gray-light-bg text-gray-secondary-text rounded-lg hover:bg-gray-border transition-colors text-sm font-medium"
        >
          ⚙️ Filtre avancés
        </button>
        <button
          @click="exportData(false)"
          class="px-4 py-2 border border-blue-primary text-blue-primary rounded-lg hover:bg-blue-secondary transition-colors text-sm font-semibold"
        >
          Exporter tout ({{ selectedFormat.toUpperCase() }})
        </button>
      </div>
    </div>

    <div
      v-if="showFilterPopup"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      @click.self="showFilterPopup = false"
    >
      <div
        class="bg-white rounded-xl shadow-xl p-6 w-full max-w-md border border-gray-100 animate-in fade-in zoom-in-95 duration-150"
      >
        <h4 class="text-lg font-bold text-blue-dark mb-4">Options de filtrage & Export</h4>

        <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
          Format du document
        </p>
        <div class="flex gap-2 mb-5">
          <button
            v-for="fmt in ['pdf', 'xlsx'] as const"
            :key="fmt"
            class="flex-1 py-2.5 rounded-lg border-2 text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            :class="
              selectedFormat === fmt
                ? 'border-blue-primary text-blue-primary bg-blue-50'
                : 'border-gray-200 text-gray-400 hover:bg-gray-50'
            "
            @click="selectedFormat = fmt"
          >
            {{ fmt === 'pdf' ? '📄 PDF' : '📊 XLSX' }}
          </button>
        </div>

        <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
          Données à inclure
        </p>
        <div class="flex flex-col gap-3 mb-6 bg-gray-light-bg p-3 rounded-lg">
          <label
            class="flex items-center gap-3 cursor-pointer select-none text-sm text-gray-primary-text"
          >
            <input
              type="checkbox"
              v-model="filters.cards"
              class="w-4 h-4 rounded text-blue-primary border-gray-300 focus:ring-blue-primary"
            />
            <span>Indicateurs clés (Chiffres du haut)</span>
          </label>

          <label
            class="flex items-center gap-3 cursor-pointer select-none text-sm text-gray-primary-text"
          >
            <input
              type="checkbox"
              v-model="filters.notes"
              class="w-4 h-4 rounded text-blue-primary border-gray-300 focus:ring-blue-primary"
            />
            <span>Répartition des Notes (Graphique)</span>
          </label>

          <label
            class="flex items-center gap-3 cursor-pointer select-none text-sm text-gray-primary-text"
          >
            <input
              type="checkbox"
              v-model="filters.progression"
              class="w-4 h-4 rounded text-blue-primary border-gray-300 focus:ring-blue-primary"
            />
            <span>Suivi de Progression</span>
          </label>
        </div>

        <div class="flex gap-2">
          <button
            class="flex-1 py-2 border border-gray-border rounded-lg text-sm font-medium text-gray-secondary-text hover:bg-gray-light-bg transition-colors"
            @click="showFilterPopup = false"
          >
            Annuler
          </button>
          <button
            class="flex-[2] py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            :disabled="!filters.cards && !filters.notes && !filters.progression"
            @click="exportData(true)"
          >
            Générer l'export
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
