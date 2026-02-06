<template>
  <div class="side-nav-container">
    <t-menu v-model="activeMenu" theme="light" :collapsed="collapsed" @change="handleMenuChange">
      <template #logo>
        <span :class="`${prefix}-side-nav-logo-wrapper`" class="nav-logo-wrapper" @click="goHome">
          <component :is="getLogo()" :class="logoCls" />
          <i><h1 v-if="!collapsed" class="mrxxxl">乐 数 数 据</h1></i>
        </span>
      </template>
      <t-menu-item value="home">
        <template #icon>
          <t-icon name="home" />
        </template>
        首页
      </t-menu-item>
      <t-menu-item value="lexu">
        <template #icon>
          <t-icon name="app" />
        </template>
        乐素
      </t-menu-item>
    </t-menu>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
// 修复：导入缺失的类型
import type { PropType } from 'vue'
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import AssetLogo from '@/assets/leshu_icon.svg?component'
import { prefix } from '@/config/global'
import { useSettingStore } from '@/store'
import { ModeType } from '@/types/interface'

const props = defineProps({
  theme: {
    type: String as PropType<ModeType>,
    default: 'light',
  },
})

const route = useRoute()
const router = useRouter()
const settingStore = useSettingStore()
const { isSidebarCompact } = storeToRefs(settingStore)

const activeMenu = computed(() => {
  return route.path.split('/').pop() || 'home'
})

const goHome = () => {
  router.push('/')
}

const getLogo = () => {
  return AssetLogo
}

const sideMode = computed(() => props.theme === 'dark')

const logoCls = computed(() => {
  return [
    `${prefix}-side-nav-logo-${collapsed.value ? 't' : 'tdesign'}-logo`,
    { [`${prefix}-side-nav-dark`]: sideMode.value },
  ]
})

const collapsed = computed(() => isSidebarCompact.value)

const handleMenuChange = (value: string) => {
  router.push(`/${value}`)
}
</script>

<style lang="less" scoped>
.side-nav-container {
  height: 100%;
}

.logo-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 64px;
  padding: 0 24px;
  cursor: pointer;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: var(--td-brand-color);
}
</style>
