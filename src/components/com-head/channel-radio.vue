<template>
  <div class="channel-radio">
    <t-radio-group v-model="channel" v-bind="$attrs" variant="default-filled">
      <t-radio-button v-for="item in listFilter" :key="'' + item.value" :value="item.value">
        <t-space :size="8" align="center">
          <t-avatar :image="iconMap[item.value]" size="22px" />
          <p>{{ item.label }}</p>
        </t-space>
      </t-radio-button>
    </t-radio-group>
  </div>
</template>
<script setup lang="tsx">
import { useDebounceFn, useVModel } from '@vueuse/core'

import ICONAILIPAY from '@/assets/alipay@3x.png'
import ICONZS from '@/assets/cmbc@3x.png'
import ICONTEC from '@/assets/tecent@3x.png'
import ICONTIAN from '@/assets/tiantain@3x.png'
import { CHANNEL_ENUM, CHANNEL_TYPES } from '@/constants/index'
import { useChannel } from '@/hooks'
import { useUserStore } from '@/store'

defineOptions({
  name: 'ComponentName',
  inheritAttrs: false,
})
// 图标map
const iconMap = {
  [CHANNEL_ENUM.ALIPAY]: ICONAILIPAY,
  [CHANNEL_ENUM.TIANTIAN]: ICONTIAN,
  [CHANNEL_ENUM.LCT]: ICONTEC,
  [CHANNEL_ENUM.ZSYH]: ICONZS,
}
const props = defineProps({
  channel: {
    type: String,
    default: CHANNEL_ENUM.ALIPAY,
  },
  label: {
    type: String,
    default: '选择渠道',
  },
  isFilter: {
    type: Boolean,
    default: false,
  },
  disabledZSYH: {
    type: Boolean,
    default: false,
  },
  disabledAlipay: {
    type: Boolean,
    default: false,
  },
  defaultList: {
    type: Array,
    default: () => [],
  },
})
const emits = defineEmits(['update:channel'])
const channel = useVModel(props, 'channel', emits)

const { list } = useChannel()
const listFilter = computed(() => {
  if (props.defaultList.length) {
    return props.defaultList
  }
  return list.value
    .filter((item) => {
      if (props.isFilter) {
        return item.value !== CHANNEL_ENUM.LCT && item.value !== CHANNEL_ENUM.ZSYH
      }
      return item
    })
    .filter((item) => {
      if (props.disabledAlipay) {
        return item.value !== CHANNEL_ENUM.ALIPAY
      }
      return item
    })
})
</script>

<style lang="less" scoped>
.channel-radio {
  :deep(.t-radio-group) {
    background-color: transparent;
    .t-radio-button {
      background-color: #fff;
      margin-right: 8px;
      height: 40px;
      // padding-top: 7px;
      border-radius: 5px;
      &::before {
        display: none;
      }
      &.t-is-checked {
        background: #e5efff;
        border: 1px solid #0062ff;
      }
    }
  }
}
</style>
