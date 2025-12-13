<script setup lang="ts">
const isSelected = defineModel<boolean>()

const handleClick = () => {
  isSelected.value = true
}
</script>
<template>
  <div
    @click="handleClick"
    class="mx-4 my-1 max-w-[284px] bg-white p-2 rounded-lg border flex flex-col gap-4 transition-all cursor-pointer"
    :class="
      isSelected
        ? 'border-blue-primary ring-1 ring-blue-primary ring-opacity-100'
        : 'border-gray-border'
    "
  >
    <div class="flex gap-2">
      <img
        class="h-11 w-11 object-contain"
        src="https://images.squarespace-cdn.com/content/v1/54a5505fe4b0d132f64e0e9b/1541518210666-CFZH7CU134I9ALHU7T7P/Influenz-000000-Noir_animal.png"
        alt="Avatar"
      />
      <div class="flex flex-col">
        <h3 class="text-base font-bold">Jean Dupond</h3>
        <p class="text-sm text-gray-secondary-text font-light">Cursus TBD</p>
      </div>
    </div>
    <p class="text-xs text-gray-secondary-text font-light">Moyenne : to compute</p>
  </div>
</template>
