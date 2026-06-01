<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue'
import Edit from '~icons/material-symbols/edit-square-outline'
import ChevronDown from '~icons/material-symbols/expand-more'
import { useRoute } from 'vue-router'
import { usePdfService } from '@/services/pdfService.js'

interface InfoField {
  label: string
  value: string
}
interface Experience {
  id: number
  title: string
  details: InfoField[]
}
interface StudentData {
  personalInfo: InfoField[]
  academicInfo: { generalData: InfoField[]; previousExperience: Experience[] }
}
interface Student {
  id: number
  name: string
  level: string
  average: number
  studentNumber: string
  group: string
  enDifficulte: boolean
}

const route = useRoute()

onMounted(() => {
  if (route?.query?.q) {
    searchQuery.value = route.query.q as string
  }
})
const searchQuery = ref('')
const selectedStudentId = ref<number | null>(null)
const localPersonalInfo = ref<InfoField[]>([])
const localAcademicInfo = ref<StudentData['academicInfo']>({ generalData: [], previousExperience: [] })
const showGeneral = ref(true)
const openExperienceId = ref<number | null>(null)
const editingSection = ref<string | null>(null)

const { generateStudentFilePDF } = usePdfService()

const allStudents = ref<Student[]>([
  { id: 1, name: 'Jean Dupont',    level: 'Devops', average: 14.5, studentNumber: 'p325676', group: 'G1A', enDifficulte: false },
  { id: 2, name: 'Marie Curie',    level: 'BUT 3',  average: 18.2, studentNumber: 'p325677', group: 'G1B', enDifficulte: false },
  { id: 3, name: 'Lucas Bernard',  level: 'BUT 2',  average: 12.0, studentNumber: 'p325678', group: 'G2A', enDifficulte: false },
  { id: 4, name: 'Chloé Petit',    level: 'BUT 1',  average: 15.8, studentNumber: 'p325679', group: 'G1A', enDifficulte: false },
])

const studentsData: Record<number, StudentData> = {
  1: {
    personalInfo: [
      { label: 'Nom complet',        value: 'Jean Hervé Dupond' },
      { label: 'Date de naissance',  value: '12/12/2005' },
      { label: 'Mail',               value: 'jean.dupont@etu-lyon1.fr' },
      { label: 'Téléphone',          value: '06 06 06 06 06' },
      { label: 'Adresse',            value: "404 rue de l'erreur, 69100 Villeurbanne" },
    ],
    academicInfo: {
      generalData: [
        { label: 'Département',          value: 'Informatique' },
        { label: 'Niveau',               value: 'année 3' },
        { label: 'Année académique',     value: '2025 - 2026' },
        { label: 'Status académique',    value: 'Redoublant' },
        { label: 'Parcours',             value: 'RA' },
        { label: 'Groupes',              value: 'G1A' },
        { label: 'Types de formation',   value: 'Alternance' },
      ],
      previousExperience: [
        {
          id: 1,
          title: 'IUT Lyon 1',
          details: [
            { label: 'Département',        value: 'Informatique' },
            { label: 'Niveau',             value: 'année 1' },
            { label: 'Année académique',   value: '2023 - 2024' },
            { label: 'Status académique',  value: 'Redoublant' },
            { label: 'Parcours',           value: 'RA' },
            { label: 'Groupes',            value: 'G1A' },
            { label: 'Types de formation', value: 'Alternance' },
          ],
        },
        {
          id: 2,
          title: 'IUT Lyon 1',
          details: [
            { label: 'Département',        value: 'Informatique' },
            { label: 'Niveau',             value: 'année 2' },
            { label: 'Année académique',   value: '2024 - 2025' },
            { label: 'Status académique',  value: 'Passage' },
            { label: 'Parcours',           value: 'RA' },
            { label: 'Groupes',            value: 'G1A' },
            { label: 'Types de formation', value: 'Alternance' },
          ],
        },
      ],
    },
  },
  2: {
    personalInfo: [
      { label: 'Nom complet',        value: 'Marie Curie' },
      { label: 'Date de naissance',  value: '07/11/1867' },
      { label: 'Mail',               value: 'marie.curie@etu-lyon1.fr' },
      { label: 'Téléphone',          value: '06 07 08 09 10' },
      { label: 'Adresse',            value: '1 rue Pierre Curie, 69000 Lyon' },
    ],
    academicInfo: {
      generalData: [
        { label: 'Département',          value: 'Informatique' },
        { label: 'Niveau',               value: 'année 3' },
        { label: 'Année académique',     value: '2025 - 2026' },
        { label: 'Status académique',    value: 'Passage' },
        { label: 'Parcours',             value: 'RA' },
        { label: 'Groupes',              value: 'G1B' },
        { label: 'Types de formation',   value: 'Présentiel' },
      ],
      previousExperience: [],
    },
  },
  3: {
    personalInfo: [
      { label: 'Nom complet',        value: 'Lucas Bernard' },
      { label: 'Date de naissance',  value: '03/05/2003' },
      { label: 'Mail',               value: 'lucas.bernard@etu-lyon1.fr' },
      { label: 'Téléphone',          value: '06 11 22 33 44' },
      { label: 'Adresse',            value: '12 avenue des Frères Lumière, 69008 Lyon' },
    ],
    academicInfo: {
      generalData: [
        { label: 'Département',          value: 'Informatique' },
        { label: 'Niveau',               value: 'année 2' },
        { label: 'Année académique',     value: '2025 - 2026' },
        { label: 'Status académique',    value: 'Passage' },
        { label: 'Parcours',             value: 'RA' },
        { label: 'Groupes',              value: 'G2A' },
        { label: 'Types de formation',   value: 'Présentiel' },
      ],
      previousExperience: [],
    },
  },
  4: {
    personalInfo: [
      { label: 'Nom complet',        value: 'Chloé Petit' },
      { label: 'Date de naissance',  value: '21/09/2004' },
      { label: 'Mail',               value: 'chloe.petit@etu-lyon1.fr' },
      { label: 'Téléphone',          value: '06 55 66 77 88' },
      { label: 'Adresse',            value: '8 rue de la Paix, 69002 Lyon' },
    ],
    academicInfo: {
      generalData: [
        { label: 'Département',          value: 'Informatique' },
        { label: 'Niveau',               value: 'année 1' },
        { label: 'Année académique',     value: '2025 - 2026' },
        { label: 'Status académique',    value: 'Passage' },
        { label: 'Parcours',             value: 'RA' },
        { label: 'Groupes',              value: 'G1A' },
        { label: 'Types de formation',   value: 'Présentiel' },
      ],
      previousExperience: [],
    },
  },
}

const defaultGradesByYear = {
  'BUT 1': [
    { label: 'UE1 Programmation', note: 12.0 },
    { label: 'UE2 Mathématiques', note: 11.5 },
  ],
  'BUT 2': [
    { label: 'UE1 Réseaux', note: 13.0 },
    { label: 'UE2 Architecture logicielle', note: 12.5 },
  ],
  'BUT 3': [
    { label: 'UE1 Cloud', note: 14.0 },
    { label: 'UE2 DevOps', note: 13.5 },
  ],
}

const gradesByYearByStudent: Record<number, Record<string, { label: string; note: string | number }[]>> = {
  1: {
    'BUT 1': [
      { label: 'UE1 Programmation', note: 12.5 },
      { label: 'UE2 Bases de données', note: 11.0 },
    ],
    'BUT 2': [
      { label: 'UE1 Réseaux', note: 13.5 },
      { label: 'UE2 Architecture logicielle', note: 14.0 },
    ],
    'BUT 3': [
      { label: 'UE1 Cloud', note: 15.0 },
      { label: 'UE2 DevOps', note: 14.5 },
    ],
  },
}

const selectedStudent = computed(() =>
  allStudents.value.find(s => s.id === selectedStudentId.value) || null
)

const selectedGradesByYear = computed(() => {
  if (selectedStudentId.value === null) return defaultGradesByYear
  return gradesByYearByStudent[selectedStudentId.value] ?? defaultGradesByYear
})

const loadDataForStudent = (id: number) => {
  const data = studentsData[id]
  if (data) {
    localPersonalInfo.value = JSON.parse(JSON.stringify(data.personalInfo))
    localAcademicInfo.value = JSON.parse(JSON.stringify(data.academicInfo))
  }
}

const selectStudentFromSearch = (query: string) => {
  const s = query.toLowerCase().trim()
  if (!s) {
    selectedStudentId.value = null
    return
  }
  const found = allStudents.value.find(student =>
    student.name.toLowerCase().includes(s) ||
    student.studentNumber.toLowerCase().includes(s) ||
    student.id === parseInt(s)
  )
  selectedStudentId.value = found ? found.id : null
}

const saveEdit = () => {
  editingSection.value = null
}

watch(searchQuery, (newVal) => {
  selectStudentFromSearch(newVal)
})

watch(selectedStudentId, (id) => {
  if (id !== null) loadDataForStudent(id)
})

const toggleExperience = (id: number) => {
  openExperienceId.value = openExperienceId.value === id ? null : id
}

const getInfoValue = (items: InfoField[], label: string) =>
  items.find((item) => item.label === label)?.value ?? ''

const parseButYear = (niveau: string) => {
  const match = niveau.match(/(\d+)/)
  return match ? Number(match[1]) : null
}

const formatAcademicYear = (value: string) =>
  value ? value.replace(/\s*-\s*/g, '/') : 'Non renseigné'

const buildYearRows = () => {
  const infoByYear: Record<number, { academicYear: string; parcours: string }> = {}

  const addFromFields = (fields: InfoField[]) => {
    const niveau = getInfoValue(fields, 'Niveau')
    const academicYear = getInfoValue(fields, 'Année académique')
    const parcours = getInfoValue(fields, 'Parcours')
    const butYear = parseButYear(niveau)
    if (butYear) {
      infoByYear[butYear] = { academicYear, parcours }
    }
  }

  addFromFields(localAcademicInfo.value.generalData)
  localAcademicInfo.value.previousExperience.forEach((exp) => addFromFields(exp.details))

  return [1, 2, 3].map((year) => {
    const info = infoByYear[year]
    return {
      butYear: `BUT ${year}`,
      academicYear: formatAcademicYear(info?.academicYear ?? ''),
      apprenticeship: year === 3 ? 'Oui' : 'Non',
      parcours: year >= 2 ? (info?.parcours || 'Non renseigné') : '-',
      mobilityLocation: 'Non',
      mobilityDuration: '-',
    }
  })
}

const buildStudentName = () => {
  const fullName = getInfoValue(localPersonalInfo.value, 'Nom complet') || selectedStudent.value?.name || ''
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return { firstName: 'Etudiant', lastName: 'Inconnu' }
  }
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: '' }
  }
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') }
}

const generateStudentFilePdf = () => {
  if (!selectedStudent.value) return

  const { firstName, lastName } = buildStudentName()
  const yearRows = buildYearRows()

  generateStudentFilePDF({
    firstName,
    lastName: lastName || 'Inconnu',
    yearRows,
    gradesByYear: selectedGradesByYear.value,
  })
}

defineExpose({
  selectedStudentId,
  editingSection,
  showGeneral,
  openExperienceId,
  saveEdit,
  generateStudentFilePdf,
  studentModel: (id: number) => ({
    get value() { return selectedStudentId.value === id },
    set value(val: boolean) { if (val) selectedStudentId.value = id },
  }),
  toggleExperience,
  startEdit: (section: string) => (editingSection.value = section),
  cancelEdit: () => {
    editingSection.value = null
    if (selectedStudentId.value !== null) loadDataForStudent(selectedStudentId.value)
  },
})
</script>

<template>
  <div class="font-sans w-full px-3">
    <div :class="['mb-6 transition-all', selectedStudent ? 'w-64' : 'max-w-md mx-auto mt-10']">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Rechercher un étudiant..."
        class="w-full p-2 border border-gray-border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-primary"
      />
    </div>

    <div
      v-if="!selectedStudent"
      class="text-center py-20 border border-dashed border-gray-border rounded-xl"
    >
      <p class="text-gray-primary-text italic">
        En attente d'une recherche (Nom ou identifiant étudiant)...
      </p>
    </div>

    <div v-else class="flex flex-col gap-6">
      <div class="relative p-6 bg-white rounded-lg shadow-sm border border-gray-border">
        <div class="flex justify-between items-center border-b pb-3 mb-6">
          <h2 class="font-bold text-xl">Informations personnelles</h2>
          <button
            v-if="editingSection !== 'personal'"
            @click="editingSection = 'personal'"
            class="p-1.5 rounded-md hover:bg-gray-100 group"
          >
            <Edit class="text-xl text-gray-primary-text group-hover:text-blue-primary" />
          </button>
        </div>

        <div
          class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6"
          :class="{ 'pb-16': editingSection === 'personal' }"
        >
          <div v-for="(item, index) in localPersonalInfo" :key="index">
            <label class="text-xs font-semibold uppercase block mb-1.5 text-gray-primary-text tracking-wide">
              {{ item.label }}
            </label>
            <input
              v-if="editingSection === 'personal'"
              v-model="item.value"
              type="text"
              class="w-full p-2 border border-gray-border rounded-md outline-none focus:ring-2 focus:ring-blue-primary/20"
            />
            <p v-else class="font-medium px-0.5">{{ item.value }}</p>
          </div>
        </div>

        <div v-if="editingSection === 'personal'" class="absolute bottom-6 right-6 flex gap-3 z-20">
          <button
            @click="loadDataForStudent(selectedStudentId!); editingSection = null"
            class="px-5 py-2 bg-gray-100 rounded-md text-sm"
          >
            Annuler
          </button>
          <button
            @click="saveEdit"
            class="bg-blue-primary px-5 py-2 text-white text-sm rounded-md shadow-sm"
          >
            Valider
          </button>
        </div>
      </div>

      <div class="p-6 bg-white rounded-lg shadow-sm border border-gray-border flex flex-col gap-10">
        <div class="relative flex flex-col gap-5">
          <div class="flex justify-between items-center border-b pb-3">
            <h2 class="font-bold text-xl">Informations académiques</h2>
            <button
              v-if="editingSection !== 'academic'"
              @click="editingSection = 'academic'"
              class="p-1.5 rounded-md group"
            >
              <Edit class="text-xl text-gray-primary-text group-hover:text-blue-primary" />
            </button>
          </div>

          <div class="border rounded-xl overflow-hidden border-gray-border shadow-sm">
            <button
              @click="showGeneral = !showGeneral"
              class="w-full flex justify-between items-center bg-white p-4 transition-colors"
            >
              <span class="font-bold text-gray-primary-text">Informations générales</span>
              <ChevronDown
                class="text-2xl transition-transform duration-300"
                :class="{ 'rotate-180': showGeneral }"
              />
            </button>

            <div v-show="showGeneral" class="p-6 border-t border-gray-border bg-white">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div v-for="info in localAcademicInfo.generalData" :key="info.label">
                  <span class="text-xs font-semibold uppercase block mb-1.5 text-gray-primary-text">
                    {{ info.label }}
                  </span>
                  <input
                    v-if="editingSection === 'academic'"
                    v-model="info.value"
                    class="w-full p-2 border border-gray-border rounded-md outline-none focus:ring-2 focus:ring-blue-primary/20"
                  />
                  <span v-else class="font-medium block px-0.5">{{ info.value }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-5">
          <h2 class="font-bold text-xl border-b pb-3">Parcours antérieur</h2>
          <div class="flex flex-col gap-4">
            <div
              v-for="exp in localAcademicInfo.previousExperience"
              :key="exp.id"
              class="border rounded-xl overflow-hidden border-gray-border shadow-sm bg-white"
            >
              <button
                @click="toggleExperience(exp.id)"
                class="w-full flex justify-between items-center p-4 hover:bg-gray-50/50 transition-colors"
              >
                <div class="flex flex-col items-start">
                  <span class="text-[10px] font-bold text-green-primary uppercase tracking-widest mb-1">
                    Établissement
                  </span>
                  <input
                    v-if="editingSection === 'academic'"
                    v-model="exp.title"
                    @click.stop
                    class="font-bold border-b border-blue-primary/30 outline-none focus:border-blue-primary"
                  />
                  <span v-else class="font-bold">{{ exp.title }}</span>
                </div>
                <ChevronDown
                  class="text-2xl text-gray-primary-text transition-transform duration-300"
                  :class="{ 'rotate-180': openExperienceId === exp.id }"
                />
              </button>

              <div
                v-show="openExperienceId === exp.id"
                class="p-6 border-t border-gray-border bg-gray-50/30"
              >
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div v-for="detail in exp.details" :key="detail.label">
                    <span class="text-xs font-semibold uppercase block mb-1.5 text-gray-primary-text">
                      {{ detail.label }}
                    </span>
                    <input
                      v-if="editingSection === 'academic'"
                      v-model="detail.value"
                      class="w-full p-2 border border-gray-border rounded-md bg-white focus:ring-2 focus:ring-blue-primary/20 outline-none"
                    />
                    <span v-else class="text-[14px] font-medium px-0.5">{{ detail.value }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="editingSection === 'academic'" class="flex justify-end gap-3 pt-4 border-t">
          <button
            @click="loadDataForStudent(selectedStudentId!); editingSection = null"
            class="px-5 py-2 bg-white rounded-md text-sm"
          >
            Annuler
          </button>
          <button @click="saveEdit" class="bg-blue-primary px-5 py-2 text-white text-sm rounded-md">
            Valider
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
