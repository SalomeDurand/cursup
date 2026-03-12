<script lang="ts" setup>
import TabNav from '../common/TabNav.vue'
import { computed } from 'vue'

const tabNavItems = [
  { label: 'Notes', href: '#' }, //put notes link in the href
  { label: 'Annotations', href: '#' }, //put annotations link in the href
]

const safeNavItems = tabNavItems.map(item => ({
  label: item.label,
  href: item.href, // NOSONAR
}))

/* example Dropdown
const dropDownItems = [
  { label: '2025-2026'},
  { label: '2024-2025'},
  { label: '2023-2024'},
]
*/

const props = defineProps<{
  tabsOrder?: string[]
}>()

const tabs = computed<string[]>(() => props.tabsOrder ?? ['notes', 'annotations'])

const tabIndexMap = computed<Record<string, number>>(() =>
  Object.fromEntries(tabs.value.map((t, i) => [t, i]))
)

const activeIndex = defineModel<number>('activeIndex', {
  default: 0,
})

const setActive = (index: number) => {
  activeIndex.value = index
}

defineExpose({
  tabs,
  tabIndexMap,
  setActive
})
</script>
<template>
  <div class="flex h-screen">
    <slot name="sidebar"></slot>

    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- Main content -->
      <div class="flex-1 overflow-auto bg-gray-light-bg">
        <div class="flex items-center gap-4 p-4">
          <slot name="tabNavComponent">
            <TabNav
              v-for="(item, index) in safeNavItems"
              :key="index"
              :href="item.href"
              :label="item.label"
              :model-value="activeIndex === index"
              @update:model-value="setActive(index)"
            />
          </slot>
          <div class="ml-auto">
            <slot name="listComponent">
              <!--<DropDown :options="dropDownItems" placeholder="Année scolaire" />-->
            </slot>
          </div>
        </div>
        <slot name="mainElement">
          <div v-for="tab in tabs" :key="tab" v-show="activeIndex === tabIndexMap[tab]" class="p-4 border border-gray-border bg-white min-h-[450px] rounded-md mx-4 mb-4">
            <slot :name="'tab-' + tab"></slot>
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>
