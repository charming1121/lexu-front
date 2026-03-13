<template>
  <div>
    <t-watermark
      v-if="watermarkContent.length"
      :watermark-content="watermarkContent"
      :line-space="20"
      :x="100"
      :y="120"
      :width="158"
      :height="22"
      :alpha="0.8"
    >
      <t-layout :class="mainLayoutCls">
        <t-header :class="['top-header', { 'top-header--transparent': isHeaderTransparent }]">
          <div class="top-header-inner">
            <div class="top-header-logo" @click="goHome">
              <AssetLogo class="top-header-logo-icon" />
              <span class="top-header-title">乐 数 数 据</span>
            </div>
            <div class="top-header-search">
              <SearchBar />
            </div>
            <div class="top-header-right">
              <!-- 预留：头像/通知/设置 -->
            </div>
          </div>
        </t-header>
        <t-content><layout-content /></t-content>
      </t-layout>
    </t-watermark>
    <t-layout v-else :class="mainLayoutCls">
      <t-header :class="['top-header', { 'top-header--transparent': isHeaderTransparent }]">
        <div class="top-header-inner">
          <div class="top-header-logo" @click="goHome">
            <AssetLogo class="top-header-logo-icon" />
            <span class="top-header-title">道 乐 内 容 平 台</span>
          </div>
          <div class="top-header-search">
            <SearchBar />
          </div>
          <div class="top-header-right">
            <!-- 预留：头像/通知/设置 -->
          </div>
        </div>
      </t-header>
      <t-content><layout-content /></t-content>
    </t-layout>
  </div>
</template>

<script setup lang="ts">
import '@/style/layout.less'

import { storeToRefs } from 'pinia'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { prefix } from '@/config/global'
import { useSettingStore } from '@/store'
import AssetLogo from '@/assets/leshu_icon.svg?component'
import { getUserName } from '@/utils/common'
import SearchBar from '@/components/SearchBar.vue'

import LayoutContent from './components/LayoutContent.vue'

const route = useRoute()
const router = useRouter()
const settingStore = useSettingStore()
const setting = storeToRefs(settingStore)

const mainLayoutCls = computed(() => [`${prefix}-layout`])

const isHeaderTransparent = ref(false)

const updateHeaderTransparent = () => {
  const scrollTop = window.scrollY || 0
  // 当滚动到列表区域（约略阈值）时让 Header 变透明
  isHeaderTransparent.value = scrollTop > 160
}

const watermarkContent = computed(() => {
  const name = getUserName()
  const text = typeof name === 'string' ? name.trim() : ''
  if (!text || text.includes('undefined')) return []
  return [{ text }]
})

watch(
  () => route.path,
  () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    isHeaderTransparent.value = false
  },
)

onMounted(() => {
  window.addEventListener('scroll', updateHeaderTransparent)
  updateHeaderTransparent()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateHeaderTransparent)
})

const goHome = () => {
  router.push('/')
}
</script>

<style lang="less" scoped>
/* 吸顶 Header：整体高度 72px，上下各预留 2px 间隔 */
:deep(.t-layout__header.top-header) {
  position: sticky;
  top: 0;
  z-index: 100;
  height: 76px;
  line-height: 76px;
  transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.top-header {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 40px;
  border-bottom: 1px solid var(--td-component-border, #e5e7eb);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  background-color: var(--td-bg-color-container, #fff);
}

:deep(.t-layout__header.top-header.top-header--transparent) {
  background-color: transparent;
  border-bottom-color: transparent;
  box-shadow: none;
}

.top-header-inner {
  display: flex;
  align-items: center;
  width: 100%;
}

.top-header-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 4px 8px;
  margin: 0 -8px 0 0;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.top-header-logo:hover {
  background: rgba(0, 0, 0, 0.03);
}

.top-header-logo-icon {
  width: 28px;
  height: 28px;
}

.top-header-title {
  font-size: 18px;
  font-weight: 600;
  color: #1d2129;
}

.top-header-search {
  flex: 0 0 28%;
  max-width: 360px;
  padding: 0 20px;
}

.top-header-right {
  min-width: 120px;
  text-align: right;
}
</style>
