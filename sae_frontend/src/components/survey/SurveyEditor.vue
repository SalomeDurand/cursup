<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { type Survey, type Question, useSurveyStore } from '@/stores/surveyStore'
import { useRoute } from 'vue-router'
import { validateSurveyCreation } from '../../surveyValidator.ts'

const route = useRoute()
const store = useSurveyStore()

const emit = defineEmits<{
  cancel: []
}>()

const surveyId = computed(() =>
  route.params.id ? Number(route.params.id) : null,
)

const sourceSurvey = computed<Survey>(() =>
  surveyId.value
    ? store.surveys.find((s) => s.id === surveyId.value)!
    : {
      title: '',
      description: '',
      questions: [],
      targetGroup: 'all',
    },
)

/**
 * Local copy to avoid editing the store directly
 */
const current = ref<Survey>(cloneSurvey(sourceSurvey.value))
const validationErrors = ref<string[]>([])

const availableGroups = [
  { value: 'all', label: 'Tous les étudiants' },
  { value: 'L1', label: 'Licence 1' },
  { value: 'L2', label: 'Licence 2' },
  { value: 'L3', label: 'Licence 3' },
  { value: 'M1', label: 'Master 1' },
  { value: 'M2', label: 'Master 2' },
]

watch(
  sourceSurvey,
  (s) => {
    current.value = cloneSurvey(s)
  },
  { immediate: true },
)

function cloneSurvey(s: Survey): Survey {
  return {
    id: s.id,
    title: s.title ?? '',
    description: s.description ?? '',
    targetGroup: s.targetGroup ?? 'all',
    createdAt: s.createdAt ? new Date(s.createdAt) : undefined,
    questions: (s.questions ?? []).map((q) => ({
      id: q.id,
      type: q.type,
      label: q.label,
      required: q.required,
      options: q.options ? [...q.options] : undefined,
    })),
  }
}

function addQuestion(type: Question['type']) {
  const q: Question = {
    id: Date.now(),
    type,
    label: '',
    required: false,
    options:
      type === 'radio' || type === 'checkbox'
        ? ['', '']
        : undefined,
  }

  current.value.questions.push(q)
  validationErrors.value = []
}

function addOption(q: Question) {
  if (!q.options) q.options = []
  q.options.push('')
}

function onTypeChange(q: Question) {
  if (q.type === 'radio' || q.type === 'checkbox') {
    q.options ??= ['Option 1', 'Option 2']
  } else {
    q.options = undefined
  }
}

function removeQuestion(id: number) {
  current.value.questions = current.value.questions.filter(
    (q) => q.id !== id,
  )
}

function removeOption(q: Question, index: number) {
  if (q.options) {
    q.options.splice(index, 1)
  }
}

function save() {
  const validation = validateSurveyCreation(current.value)

  if (!validation.valid) {
    validationErrors.value = validation.errors
    // Scroll vers le haut pour voir les erreurs
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  validationErrors.value = []

  store.saveSurvey(current.value)
  emit('cancel')
}

function cancel() {
  emit('cancel')
}
</script>

<template>
  <div class="max-w-4xl mx-auto">
    <!-- Header -->
    <h1 class="text-2xl font-bold mb-6">
      {{ surveyId ? 'Éditer le questionnaire' : 'Créer un questionnaire' }}
    </h1>

    <div
      v-if="validationErrors.length > 0"
      class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"
    >
      <div class="flex items-start gap-3">
        <span class="text-red-500 text-xl">⚠️</span>
        <div class="flex-1">
          <h3 class="font-semibold text-red-800 mb-2">Erreurs de validation</h3>
          <ul class="list-disc list-inside text-red-700 space-y-1">
            <li v-for="(error, index) in validationErrors" :key="index">{{ error }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- General info -->
    <div class="bg-white border border-gray-border rounded-lg p-6 mb-6">
      <label class="block text-sm font-medium mb-2">
        Titre <span class="text-red-primary">*</span>
      </label>
      <input
        v-model="current.title"
        class="input mb-4"
        placeholder="Ex : Évaluation du cours"
      />

      <label class="block text-sm font-medium mb-2"> Description </label>
      <textarea v-model="current.description" class="input mb-4" rows="3" />

      <label class="block text-sm font-medium mb-2">
        Groupe ciblé <span class="text-red-primary">*</span>
      </label>
      <select v-model="current.targetGroup" class="input">
        <option v-for="group in availableGroups" :key="group.value" :value="group.value">
          {{ group.label }}
        </option>
      </select>
      <p class="text-xs text-gray-500 mt-1">
        Sélectionnez le groupe d'étudiants qui doit répondre à ce questionnaire
      </p>
    </div>

    <!-- Questions -->
    <div class="bg-white border border-gray-border rounded-lg p-6 mb-6">
      <h2 class="text-lg font-semibold mb-4">Questions</h2>

      <div v-if="current.questions.length === 0" class="text-center py-8 text-gray-500 border-2 border-dashed rounded mb-4">
        Aucune question. Ajoutez-en au moins une pour créer le questionnaire.
      </div>

      <div
        v-for="(q, index) in current.questions"
        :key="q.id"
        class="border border-gray-border rounded-lg p-4 mb-4 bg-gray-50"
      >
        <div class="flex justify-between mb-2">
          <span class="text-sm text-gray-500">
            Question n° {{ index + 1 }}
          </span>
          <button
            @click="removeQuestion(q.id)"
            class="text-red-primary hover:underline text-sm"
          >
            Supprimer
          </button>
        </div>

        <input
          v-model="q.label"
          class="input mb-3"
          placeholder="Libellé de la question"
        />

        <div class="flex gap-4 mb-3">
          <select
            v-model="q.type"
            class="input w-auto"
            @change="onTypeChange(q)"
          >
            <option value="text">Texte court</option>
            <option value="textarea">Texte long</option>
            <option value="number">Nombre</option>
            <option value="radio">Choix unique</option>
            <option value="checkbox">Choix multiple</option>
          </select>

          <label class="flex items-center gap-2 text-sm">
            <input type="checkbox" v-model="q.required" />
            Obligatoire
          </label>
        </div>

        <!-- Options -->
        <div v-if="q.type === 'radio' || q.type === 'checkbox'">
          <label class="block text-sm font-medium mb-1">Options</label>

          <div
            v-for="(opt, i) in q.options"
            :key="i"
            class="flex gap-2 mb-2"
          >
            <input
              v-model="q.options![i]"
              class="input flex-1"
              :placeholder="`Option ${i + 1}`"
            />
            <button
              v-if="q.options && q.options.length > 2"
              @click="removeOption(q, i)"
              class="px-3 py-2 text-red-primary hover:text-red-dark"
            >
              ✕
            </button>
          </div>

          <button
            @click="addOption(q)"
            class="text-blue-primary text-sm hover:underline"
          >
            + Ajouter une option
          </button>
        </div>
      </div>

      <!-- add a question -->
      <div class="flex flex-wrap gap-2">
        <button @click="addQuestion('text')" class="btn">+ Texte</button>
        <button @click="addQuestion('textarea')" class="btn">
          + Texte long
        </button>
        <button @click="addQuestion('number')" class="btn">
          + Nombre
        </button>
        <button @click="addQuestion('radio')" class="btn">
          + Choix unique
        </button>
        <button @click="addQuestion('checkbox')" class="btn">
          + Choix multiple
        </button>
      </div>
    </div>

    <!-- Actions -->
    <div class="flex gap-3">
      <button @click="save" class="btn-primary flex-1">
        {{ surveyId ? 'Mettre à jour' : 'Créer' }}
      </button>
      <button @click="cancel" class="btn-secondary">Annuler</button>
    </div>
  </div>
</template>

<style scoped>
.input {
  @apply w-full px-3 py-2 border border-gray-border rounded;
}
.btn {
  @apply px-3 py-2 bg-gray-100 rounded text-sm hover:bg-gray-200;
}
.btn-primary {
  @apply bg-blue-primary text-white px-4 py-2 rounded hover:bg-blue-secondary;
}
.btn-secondary {
  @apply border border-gray-border px-4 py-2 rounded;
}
</style>
