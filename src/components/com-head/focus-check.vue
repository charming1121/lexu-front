<template>
  <t-checkbox-group :value="current" @change="onCheckChange">
    <t-dropdown :min-column-width="220">
      <t-button theme="default" :size="size" variant="outline" class="dl-color3">
        {{ placeholderTxt }}<template #suffix> <t-icon name="chevron-down" size="16" /></template>
      </t-button>
      <t-dropdown-menu>
        <t-dropdown-item :value="3" divider>
          <div @click.stop="onDisableClick">
            <t-checkbox :value="0" :disabled="userDisable"> 全部产品 </t-checkbox>
          </div>
        </t-dropdown-item>
        <!-- <t-dropdown-item :value="3">
          <div @click.stop>
            <t-checkbox :value="1"> 仅看我关注的产品 </t-checkbox>
          </div>
        </t-dropdown-item> -->
        <t-dropdown-item :value="3">
          <div @click.stop>
            <t-checkbox :value="2"> 仅看我机构的产品 </t-checkbox>
          </div>
        </t-dropdown-item>
      </t-dropdown-menu>
    </t-dropdown>
  </t-checkbox-group>
</template>

<script setup lang="tsx">
import { useDebounceFn, useVModel } from '@vueuse/core'
import dayjs from 'dayjs'

import { usePagePermission } from '@/hooks'

// defineOptions({
//   name: 'ComponentName',
//   inheritAttrs: false,
// })
// v-bind="$attrs"
const props = defineProps({
  // 表单数据
  showBy: {
    type: String || Number,
    default: 0,
  },
  size: {
    type: String,
    default: 'medium',
  },
})

const emits = defineEmits(['update:showBy', 'change', 'down'])

// const userDisable = ref(true) // 测试账号
const { userDisable, tryWarn } = usePagePermission()
// 表单数据
const showBy = useVModel(props, 'showBy', emits)
const current = ref([showBy.value])
watchEffect(() => {
  current.value = [showBy.value]
})
const onDisableClick = () => {
  if (userDisable.value) {
    tryWarn()
  }
}
const onCheckChange = (value, context) => {
  emits('update:showBy', context.current)
}
const placeholderTxt = computed(() => {
  let num = '全部产品'
  if (showBy.value === 0) {
    num = '全部产品'
  } else if (showBy.value === 2) {
    num = '仅看我机构的产品'
  }
  return num
})
onMounted(async () => {
  await nextTick()
  if (userDisable.value) {
    showBy.value = 2
    emits('update:showBy', 2)
  }
})
</script>

<style lang="less" scoped>
.search-box {
  background-color: transparent;
}
.head-wrap {
  padding: 24px 24px 0;
  background-color: var(--td-bg-color-container);
  // border-bottom: 1px solid var(--td-gray-color-3);
  .form-wrap {
    padding: 16px;
    background: var(--td-gray-color-1);
    :deep(.channel-item) {
      .t-form__label {
        line-height: 44px;
      }
    }
  }
  .channel-radio {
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
.input-wrap {
  padding: 24px 24px 24px 36px;
}
</style>
