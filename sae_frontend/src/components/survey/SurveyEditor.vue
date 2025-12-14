<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { type Survey, type Question, useSurveyStore } from '@/stores/surveyStore'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const store = useSurveyStore()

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
    },
)

/**
 * Local copy to avoid editing the store directly
 */
const current = ref<Survey>(cloneSurvey(sourceSurvey.value))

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
        ? ['Option 1', 'Option 2']
        : undefined,
  }

  current.value.questions.push(q)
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

function save() {
  if (!current.value.title.trim()) {
    alert('Le titre est obligatoire')
    return
  }

  store.saveSurvey(current.value)
  router.push('/admin/surveys')
}

function cancel() {
  router.push('/admin/surveys')
}
</script>

<template>
  <div class="max-w-4xl mx-auto p-6">
    <!-- Header -->
    <button @click="cancel" class="text-blue-primary hover:underline mb-4">
      ← Retour
    </button>

    <h1 class="text-2xl font-bold mb-6">
      {{ surveyId ? 'Éditer le questionnaire' : 'Créer un questionnaire' }}
    </h1>

    <!-- General info -->
    <div class="bg-white border rounded-lg p-6 mb-6">
      <label class="block text-sm font-medium mb-2"> Titre * </label>
      <input
        v-model="current.title"
        class="input mb-4"
        placeholder="Ex : Évaluation du cours"
      />

      <label class="block text-sm font-medium mb-2"> Description </label>
      <textarea v-model="current.description" class="input" rows="3" />
    </div>

    <!-- Questions -->
    <div class="bg-white border rounded-lg p-6 mb-6">
      <h2 class="text-lg font-semibold mb-4">Questions</h2>

      <div
        v-for="(q, index) in current.questions"
        :key="q.id"
        class="border rounded-lg p-4 mb-4 bg-gray-50"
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

          <input
            v-for="(opt, i) in q.options"
            :key="i"
            v-model="q.options![i]"
            class="input mb-2"
            :placeholder="`Option ${i + 1}`"
          />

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
  @apply w-full px-3 py-2 border rounded;
}
.btn {
  @apply px-3 py-2 bg-gray-100 rounded text-sm hover:bg-gray-200;
}
.btn-primary {
  @apply bg-blue-primary text-white px-4 py-2 rounded hover:bg-blue-secondary;
}
.btn-secondary {
  @apply border px-4 py-2 rounded;
}
</style>
