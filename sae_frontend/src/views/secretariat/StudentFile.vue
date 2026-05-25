ls<script setup lang="ts">
import { ref } from 'vue'
import StudentFileComponent from "@/components/secretariat/StudentFileComponent.vue";

const studentFileRef = ref<InstanceType<typeof StudentFileComponent> | null>(null)

const handleGeneratePdf = () => {
  studentFileRef.value?.generateStudentFilePdf()
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <StudentFileComponent ref="studentFileRef" />

    <div class="flex justify-end">
      <button
        type="button"
        @click="handleGeneratePdf"
        class="bg-blue-primary hover:bg-blue-700 text-white text-sm px-6 py-2 rounded-lg transition-colors"
      >
        Generer le PDF
      </button>
    </div>
  </div>
</template>

