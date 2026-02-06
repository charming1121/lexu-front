<template>
  <div id="affixContainer20241129" :class="`${prefix}-layout`">
    <router-view :key="route.path" />
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

import { prefix } from '@/config/global'

const route = useRoute()
</script>

<style lang="less" scoped></style>
