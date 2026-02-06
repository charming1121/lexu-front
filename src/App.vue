<template>
  <t-config-provider :global-config="getComponentsLocale">
    <router-view :key="locale" :class="[mode]" />
  </t-config-provider>
</template>
<script setup lang="ts">
import { useLocale } from './locales/useLocale'
import { useSettingStore } from './store/modules/setting'

const store = useSettingStore()

const mode = computed(() => {
  return store.displayMode
})
const { getComponentsLocale, locale } = useLocale()
</script>

<style scoped lang="less"></style>
