<script lang="ts" setup>
import TabNav from '../common/TabNav.vue'
import { computed } from 'vue'

const tabNavItems = [
  { label: 'Notes', href: '#' }, //put notes link in the href
  { label: 'Annotations', href: '#' }, //put annotations link in the href
]

/* example Dropdown
const dropDownItems = [
  { label: '2025-2026'},
  { label: '2024-2025'},
  { label: '2023-2024'},
]
*/

type TabKey =
  | 'parcours'
  | 'annotations'
  | 'notes'
  | 'projets'

const props = defineProps<{
  tabsOrder?: TabKey[]
}>()

const tabs = computed<TabKey[]>(() =>
  props.tabsOrder ?? ['notes', 'annotations']
)

const tabIndexMap = computed<Record<TabKey, number>>(() =>
  Object.fromEntries(tabs.value.map((t, i) => [t, i])) as Record<TabKey, number>
)

const activeIndex = defineModel<number>('activeIndex', {
  default: 0,
})

const setActive = (index: number) => {
  activeIndex.value = index
}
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
              v-for="(item, index) in tabNavItems"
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
          <div
            v-show="activeIndex === tabIndexMap.parcours"
            class="p-4 bg-white rounded-md mx-4 mb-4"
          >
            <slot name="tab-parcours"></slot>
          </div>
          <div
            v-show="activeIndex === tabIndexMap.notes"
            class="p-4 space-y-6 bg-white rounded-md mx-4 mb-4"
          >
            <slot name="tab-notes">
            </slot>
          </div>

          <div
            v-show="activeIndex === tabIndexMap.annotations"
            class="p-4 space-y-6 bg-white rounded-md mx-4 mb-4"
          >
            <slot name="tab-annotations">
            </slot>
          </div>
          <div
            v-show="activeIndex === tabIndexMap.projets"
            class="p-4 bg-white rounded-md mx-4 mb-4"
          >
            <slot name="tab-projects">
            </slot>
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>
