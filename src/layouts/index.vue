<template>
  <div>
    <template v-if="setting.layout.value === 'side'">
      <t-watermark
        :watermark-content="[{ text: getUserName() }]"
        :line-space="20"
        :x="100"
        :y="120"
        :width="158"
        :height="22"
        :alpha="0.8"
      >
        <t-layout key="side" :class="mainLayoutCls">
          <t-aside><layout-side-nav :theme="settingStore.displaySideMode" /></t-aside>
          <t-layout>
            <!-- <t-header><layout-header /></t-header> -->
            <t-content><layout-content /></t-content>
          </t-layout>
        </t-layout>
      </t-watermark>
    </template>

    <template v-else>
      <t-layout key="no-side">
        <!-- <t-header><layout-header /> </t-header> -->
        <t-layout :class="mainLayoutCls">
          <layout-side-nav />
          <layout-content />
        </t-layout>
      </t-layout>
    </template>
  </div>
</template>

<script setup lang="ts">
import '@/style/layout.less'

import { storeToRefs } from 'pinia'
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'

import { prefix } from '@/config/global'
import { useSettingStore } from '@/store'
import { getUserName } from '@/utils/common'

import LayoutContent from './components/LayoutContent.vue'
import LayoutSideNav from './components/LayoutSideNav.vue'

const route = useRoute()
const settingStore = useSettingStore()
const setting = storeToRefs(settingStore)

const mainLayoutCls = computed(() => [
  {
    't-layout--with-sider': settingStore.showSidebar,
  },
])

watch(
  () => route.path,
  () => {
    document.querySelector(`.${prefix}-layout`).scrollTo({ top: 0, behavior: 'smooth' })
  },
)
</script>

<style lang="less" scoped></style>
