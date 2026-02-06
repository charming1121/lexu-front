<template>
  <div>
    <t-radio-group v-model="time" v-bind="$attrs" class="channel-radio" size="small">
      <t-radio-button v-for="item in listFilter" :key="'' + item.value" :value="item.value" :disabled="item.disable">
        <t-space :size="8" align="center">
          <p>{{ item.label }}</p>
        </t-space>
      </t-radio-button>
    </t-radio-group>
  </div>
</template>
<script setup lang="tsx">
import { useDebounceFn, useVModel } from '@vueuse/core'
import dayjs from 'dayjs'

defineOptions({
  name: 'ComponentName',
  inheritAttrs: false,
})
// 图标map
const props = defineProps({
  time: {
    type: String,
    default: '',
  },
  date: {
    type: String,
    default: '',
  },
})
const emits = defineEmits(['update:time'])
const time = useVModel(props, 'time', emits)
// const date1 = dayjs()
// const date2 = dayjs('2025-04-16 10:00:00')
// console.log(date1.isBefore(date2), dayjs(), 1111111111)
const listFilter = computed(() => {
  const date = dayjs(props.date || undefined).format('YYYY-MM-DD')
  const is9 = dayjs(`${date} 09:00:00`)
  const is10 = dayjs(`${date} 10:00:00`)
  const is11 = dayjs(`${date} 11:00:00`)
  const is12 = dayjs(`${date} 12:00:00`)
  const is13 = dayjs(`${date} 13:00:00`)
  const is14 = dayjs(`${date} 14:00:00`)
  const is15 = dayjs(`${date} 15:00:00`)
  const is16 = dayjs(`${date} 16:00:00`)
  const is17 = dayjs(`${date} 17:00:00`)
  const is18 = dayjs(`${date} 18:00:00`)
  return [
    { value: '18:00:00', label: '18:00', disable: dayjs().isBefore(is18) },
    { value: '17:00:00', label: '17:00', disable: dayjs().isBefore(is17) },
    { value: '16:00:00', label: '16:00', disable: dayjs().isBefore(is16) },
    { value: '15:00:00', label: '15:00', disable: dayjs().isBefore(is15) },
    { value: '14:00:00', label: '14:00', disable: dayjs().isBefore(is14) },
    { value: '13:00:00', label: '13:00', disable: dayjs().isBefore(is13) },
    { value: '12:00:00', label: '12:00', disable: dayjs().isBefore(is12) },
    { value: '11:00:00', label: '11:00', disable: dayjs().isBefore(is11) },
    { value: '10:00:00', label: '10:00', disable: dayjs().isBefore(is10) },
    { value: '9:00:00', label: '9:00', disable: dayjs().isBefore(is9) },
  ]
})
</script>

<style lang="less" scoped>
:deep(.channel-radio) {
  background-color: transparent;
  .t-radio-button {
    background-color: #f1f1f5;
    margin-right: 8px;
    height: 40px;
    // padding-top: 7px;
    border-radius: 5px !important;
    border: none;
    &::before {
      display: none;
    }
    &.t-is-checked {
      background: #e5efff;
      border-color: #0062ff;
    }
  }
}
</style>
