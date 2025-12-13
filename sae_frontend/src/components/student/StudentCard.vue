<script setup lang="ts">
const props = defineProps({
  variant: String, //'banner' or 'sidebar'
  selectedStudent: Number,
})

const isSelected = defineModel<boolean>()

const handleClick = () => {
  if (props.variant === 'banner') return
  isSelected.value = true
}
</script>
<template>
  <div
    @click="handleClick"
    class="mx-4 my-1 bg-white items-start rounded-lg border transition-all"
    :class="[
      isSelected
        ? 'border-blue-primary ring-1 ring-blue-primary ring-opacity-100'
        : 'border-gray-border',
      props.variant === 'banner'
        ? 'min-w-[224px] flex flex-row items-start justify-between w-full p-3 h-fit'
        : 'max-w-[284px] min-w-[224px] flex flex-col cursor-pointer p-2 gap-4',
    ]"
  >
    <div class="flex gap-2 items-start">
      <img
        class="h-11 w-11 object-contain flex-shrink-0"
        src="https://images.squarespace-cdn.com/content/v1/54a5505fe4b0d132f64e0e9b/1541518210666-CFZH7CU134I9ALHU7T7P/Influenz-000000-Noir_animal.png"
        alt="Avatar"
      />
      <div class="flex flex-col gap-2">
        <div class="flex flex-col">
          <h3 class="text-base font-bold">Jean Dupond</h3>
          <p class="text-sm text-gray-secondary-text font-light">Cursus TBD</p>
        </div>
        <p class="text-xs text-gray-secondary-text font-light">
          {{ props.variant === 'banner' ? `Numéro étudiant : ${props.selectedStudent}` : 'Moyenne : to compute' }}
        </p>
      </div>
    </div>

    <p v-if="props.variant === 'banner'" class="text-sm">Moyenne : to compute</p>
  </div>
</template>
