<template>
  <div class="empty-wrap flex flex-center">
    <t-space direction="vertical" align="center">
      <t-image :src="EmptyContentIcon" :style="{ width: '144px', height: 'auto' }" shape="circle" fit="cover" />
      <p v-if="description" class="dl-color3">{{ description }}</p>
    </t-space>
  </div>
</template>

<script setup lang="tsx">
import EmptyContentIcon from '@/assets/empry-content@3x.png'

// 帖子详情
const props = defineProps({
  visible: {
    type: Boolean,
    default: () => false,
  },

  description: {
    type: String,
    default: () => '65vw',
  },
})
</script>

<style scoped lang="less">
.empty-wrap {
  padding: 64px 0;
}
</style>
