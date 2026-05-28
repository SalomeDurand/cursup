<script setup lang="ts">
import StudentCard from '../../components/student/StudentCard.vue'
import { type Component, computed, onMounted, ref, unref, watch } from 'vue'
import TabNav from '@/components/common/TabNav.vue'
import ResultsLayout from '@/components/layouts/ResultLayout.vue'
import AnnotationComponent from '@/components/student/AnnotationComponent.vue'
import ResultDropDown from '@/components/resultDropDown.vue'
import GradeCardComponent from '@/components/student/gradeCardComponent.vue'
import StudentSearchBar from '@/components/student/StudentSearchBar.vue'
import CheckCircle from '~icons/material-symbols/check-circle'
import Cancel from '~icons/material-symbols/cancel'
import HourglassEmpty from '~icons/material-symbols/hourglass-empty'
import type { Projet } from '@/types/projet.ts'
import type { Annotation } from '@/types/annotation.ts'
import { useRoute, useRouter } from 'vue-router'
import { useStudentStore } from '@/stores/studentStore.ts'
import apiService from '@/services/apiService.ts'
import { mentionClass } from '@/util.ts'
import type { StudentListItem, StudentGradeResult } from '@/types/studentGrade.ts'

const route = useRoute()
const router = useRouter()
const studentStore = useStudentStore()

const tabNavItems = [
  { label: 'Parcours académique', href: '#' },
  { label: 'Annotations', href: '#' },
  { label: 'Notes', href: '#' },
  { label: 'Projets', href: '#' },
]

const activeCard = ref<number | undefined>(undefined)
const activeIndex = ref(0)
const selectedCard = computed(() => activeCard.value)

const annotationPageSize = 5
const annotationCurrentPage = ref(1)

const grades = ref<StudentGradeResult[]>([])

const getAverageFromGrade = (studentGrade: StudentGradeResult) => {
  const notes = studentGrade.ues
    .flatMap((ue) => ue.subjects)
    .filter((subject) => subject.note !== null && subject.note !== undefined)
    .map((subject) => subject.note as number)

  if (notes.length === 0) return undefined
  return notes.reduce((total, note) => total + note, 0) / notes.length
}

const studentList = computed<StudentListItem[]>(() => unref(studentStore.students) ?? [])

const studentGradeMap = computed(() => {
  return grades.value.reduce((map, studentGrade) => {
    const key = `${studentGrade.studentFirstName} ${studentGrade.studentName}`
    map[key] = studentGrade
    return map
  }, {} as Record<string, StudentGradeResult>)
})

const studentsData = computed(() =>
  studentList.value.map((student, index) => {
    const name = `${student.firstName} ${student.lastName}`
    const grade = studentGradeMap.value[name]
    const average = grade ? getAverageFromGrade(grade) : undefined

    // Compose parcours sections for the UI
    const parcoursSections = [
      {
        label: 'Scolarité',
        items: [
          {
            établissement: 'Université de Test',
            adresse: '1 rue du Test',
            diplôme: 'BUT',
            option: 'Informatique',
            mention: 'Bien',
            année: 2024,
          },
        ],
      },
      {
        label: 'Stages',
        items: [],
      },
      {
        label: 'Alternances',
        items: [],
      },
    ]

    return {
      id: index + 1,
      name,
      studentNumber: `${student.firstName[0] ?? 'X'}${student.lastName[0] ?? 'X'}${String(index + 1).padStart(4, '0')}`,
      group: 'N/A',
      level: 'N/A',
      average,
      enDifficulte: average !== undefined ? average < 10 : false,
      parcours: parcoursSections,
      projets: [] as Projet[],
      annotations: [] as Annotation[],
      ueData: grade
        ? grade.ues.map((ue) => ({
            ueLabel: ue.ueLabel,
            ueStatus: ue.ueStatus,
            subjects: ue.subjects.map((subject) => ({
              ...subject,
              note: subject.note,
            })),
          }))
        : [],
    }
  }),
)

const selectedStudentData = computed(() => {
  if (activeCard.value === undefined) return undefined
  return studentsData.value.find((student) => student.id === activeCard.value)
})

const annotationTotalPages = computed(() => {
  const count = selectedStudentData.value?.annotations.length ?? 0
  return Math.max(1, Math.ceil(count / annotationPageSize))
})

const paginatedAnnotations = computed(() => {
  const annotations = selectedStudentData.value?.annotations ?? []
  const startIndex = (annotationCurrentPage.value - 1) * annotationPageSize
  return annotations.slice(startIndex, startIndex + annotationPageSize)
})

watch(() => selectedStudentData.value?.id, () => {
  annotationCurrentPage.value = 1
})

watch(annotationTotalPages, (value) => {
  if (annotationCurrentPage.value > value) {
    annotationCurrentPage.value = value
  }
})

const setActive = (index: number) => {
  activeIndex.value = index
}

const getStatusIcon = (status: string): Component => {
  if (status === 'valid') return CheckCircle
  if (status === 'invalid') return Cancel
  return HourglassEmpty
}

const getStatusColor = (status: string): string => {
  if (status === 'valid') return 'text-green-primary'
  if (status === 'invalid') return 'text-red-primary'
  return 'text-orange-primary'
}

const projectsByLevel = computed(() => {
  if (!selectedStudentData.value) return []

  const byLevel: Record<string, Projet[]> = {}

  selectedStudentData.value.projets.forEach((projet) => {
    let level = projet.niveau
    if (!level && projet.dueDate) {
      const year = Number(projet.dueDate.split('/')[2])
      level = `BUT ${year - 2022}`
    }

    if (!byLevel[level]) byLevel[level] = []
    byLevel[level].push(projet)
  })

  return Object.entries(byLevel)
    .map(([level, projets]) => ({ level, projets }))
    .sort((a, b) => a.level.localeCompare(b.level))
})

const fetchStudentData = async () => {
  try {
    await studentStore.fetchStudents()
    grades.value = await apiService.getStudentGrades()
  } catch (error) {
    console.error('Erreur chargement HeadTeacher students :', error)
  }
}

const initializeFromRoute = () => {
  if (route.params.id) {
    const id = Number(route.params.id)
    if (!Number.isNaN(id) && studentsData.value.some((s) => s.id === id)) {
      activeCard.value = id
    }
  }
}

watch(
  () => route.params.id,
  (newId) => {
    if (newId) {
      const id = Number(newId)
      if (!Number.isNaN(id) && studentsData.value.some((s) => s.id === id)) {
        activeCard.value = id
        activeIndex.value = 0
      }
    } else {
      activeCard.value = undefined
    }
  },
)

const handleSelectStudent = (studentId: number) => {
  activeCard.value = studentId
  activeIndex.value = 0
  router.push({ path: `/headteacher/students/${studentId}` })
}

onMounted(async () => {
  await fetchStudentData()
  initializeFromRoute()
})

const goToPreviousAnnotationsPage = () => {
  if (annotationCurrentPage.value > 1) {
    annotationCurrentPage.value -= 1
  }
}

const goToNextAnnotationsPage = () => {
  if (annotationCurrentPage.value < annotationTotalPages.value) {
    annotationCurrentPage.value += 1
  }
}
</script>

<template>
  <div class="flex flex-col h-screen bg-gray-light-bg">
    <div class="sticky top-0 z-10">
      <div class="px-6 py-3 flex justify-center">
        <div class="w-full max-w-2xl">
          <StudentSearchBar
            :students="studentsData"
            @select-student="handleSelectStudent"
          />
        </div>
      </div>
    </div>

    <div class="flex-1 overflow-auto">
      <div v-if="activeCard !== undefined && selectedStudentData" class="p-6">
        <div>
          <StudentCard
            variant="banner"
            :selectedCard="selectedCard"
            type="student"
            :studentData="selectedStudentData"
            basePath="/headteacher/students/"
            :clickable="false"
          />
        </div>

        <ResultsLayout
          v-model:activeIndex="activeIndex"
          :tabs-order="['parcours', 'annotations', 'notes', 'projets']"
        >
          <template #tabNavComponent>
            <TabNav
              v-for="(item, index) in tabNavItems"
              :key="index"
              :href="item.href"
              :label="item.label"
              :model-value="activeIndex === index"
              @update:model-value="setActive(index)"
            />
          </template>

          <template #tab-notes>
            <h2 class="text-lg font-semibold mb-4">Notes</h2>

            <div v-for="(ue, ueIndex) in selectedStudentData.ueData" :key="ueIndex" class="space-y-2">
              <h3 class="mt-5 text-sm font-medium text-gray-secondary-text flex items-center gap-2">
                {{ ue.ueLabel }}
                <component
                  :is="getStatusIcon(ue.ueStatus)"
                  :class="getStatusColor(ue.ueStatus)"
                  class="w-5 h-5"
                />
              </h3>

              <ResultDropDown
                v-for="(subject, index) in ue.subjects"
                :key="index"
                :label="subject.label"
                :note="subject.note ?? undefined"
              >
                <gradeCardComponent
                  v-for="(evaluation, evalIndex) in subject.evaluations"
                  :key="evalIndex"
                  :label="evaluation.label"
                  :note="evaluation.note ?? 0"
                />
              </ResultDropDown>
            </div>
          </template>

          <template #tab-annotations>
            <h2 class="text-lg font-semibold mb-4">Annotations</h2>
            <div v-for="(annotation, index) in paginatedAnnotations" :key="index">
              <AnnotationComponent
                :label="annotation.content"
                :type="annotation.type"
                :author="annotation.author"
                :date="annotation.date"
              />
            </div>
            <div
              v-if="selectedStudentData.annotations.length > annotationPageSize"
              class="flex items-center justify-center gap-3 pt-2"
            >
              <button
                type="button"
                @click="goToPreviousAnnotationsPage"
                :disabled="annotationCurrentPage === 1"
                :class="[
                  'px-3 py-2 rounded border text-sm transition-colors',
                  annotationCurrentPage === 1
                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                ]"
              >
                Precedent
              </button>

              <span class="text-sm text-gray-600">
                Page {{ annotationCurrentPage }} sur {{ annotationTotalPages }}
              </span>

              <button
                type="button"
                @click="goToNextAnnotationsPage"
                :disabled="annotationCurrentPage === annotationTotalPages"
                :class="[
                  'px-3 py-2 rounded border text-sm transition-colors',
                  annotationCurrentPage === annotationTotalPages
                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                ]"
              >
                Suivant
              </button>
            </div>
          </template>

          <template #tab-projets>
            <div class="space-y-4">
              <div v-for="levelBlock in projectsByLevel" :key="levelBlock.level" class="p-4">
                <h3 class="font-semibold mb-2 text-gray-secondary-text">{{ levelBlock.level }}</h3>

                <div class="space-y-3">
                  <ResultDropDown
                    v-for="(projet, index) in levelBlock.projets"
                    :key="index"
                    :label="projet.label"
                    :status="projet.status"
                  >
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3 border border-gray-200 rounded-xl p-3 bg-gray-light-bg shadow-sm">
                      <p>
                        <span class="text-gray-primary-text text-sm">Date de rendu : </span>
                        <span class="text-gray-secondary-text text-sm">{{ projet.dueDate }}</span>
                      </p>

                      <p v-if="projet.note !== undefined">
                        <span class="text-gray-primary-text text-sm">Note : </span>
                        <span class="px-2 py-0.5 rounded text-xs ml-1 bg-blue-secondary text-blue-primary">
                  {{ projet.note }}/20
                </span>
                      </p>

                      <p class="md:col-span-2">
                        <span class="text-gray-primary-text text-sm">Description : </span>
                        <span class="text-gray-secondary-text text-sm">{{ projet.description }}</span>
                      </p>
                    </div>
                  </ResultDropDown>
                </div>
              </div>
            </div>
          </template>

          <template #tab-parcours>
            <h2 class="text-lg font-semibold mb-4">Parcours académique</h2>

            <div class="space-y-3">
              <ResultDropDown
                v-for="(section, index) in selectedStudentData.parcours"
                :key="index"
                :label="section.label"
              >
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div
                    v-for="(item, i) in section.items"
                    :key="i"
                    class="border border-gray-200 rounded-xl p-3 bg-gray-light-bg shadow-sm"
                  >
                    <p class="text-sm font-semibold text-gray-secondary-text">
                      {{ item.établissement }}
                    </p>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mt-2 text-sm">
                      <p v-if="item.adresse">
                        <span class="text-gray-primary-text">Adresse : </span>
                        <span class="text-gray-secondary-text">{{ item.adresse }}</span>
                      </p>

                      <p v-if="item.diplôme">
                        <span class="text-gray-primary-text">Diplôme : </span>
                        <span class="text-gray-secondary-text">{{ item.diplôme }}</span>
                      </p>

                      <p v-if="item.option">
                        <span class="text-gray-primary-text">Option : </span>
                        <span class="text-gray-secondary-text">{{ item.option }}</span>
                      </p>

                      <p v-if="item.mention !== undefined">
                        <span class="text-gray-primary-text">Mention :</span>

                        <span
                          v-if="item.mention"
                          :class="['px-2 py-0.5 rounded text-xs ml-1', mentionClass(item.mention)]"
                        >
                    {{ item.mention }}
                  </span>

                        <span v-else class="ml-1 text-gray-400 italic">
                    Sans mention
                  </span>
                      </p>

                      <p>
                        <span class="text-gray-primary-text">Année : </span>
                        <span class="text-gray-secondary-text">{{ item.année }}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </ResultDropDown>
            </div>
          </template>
        </ResultsLayout>
      </div>

      <div v-else class="flex items-center justify-center h-full p-6">
        <div class="text-center max-w-md">
          <div class="w-20 h-20 mx-auto mb-4 rounded-full bg-blue-50 flex items-center justify-center">
            <svg class="w-10 h-10 text-blue-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-700 mb-2">Recherchez un étudiant</h3>
          <p class="text-sm text-gray-500 mb-4">
            Utilisez la barre de recherche ci-dessus pour trouver un étudiant par nom, numéro ou groupe.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
