<template>
  <div :id="monitorIdWrap" class="flex flex-center" style="width: 100%">
    <div v-show="count" :id="monitorId" class="dashboard-chart-container" :style="style" />
    <div v-show="count <= 0" class="dl-color4 flex flex-center" :style="style">暂无数据</div>
  </div>
</template>
<script setup lang="tsx">
// eslint-disable-next-line simple-import-sort/imports

import 'echarts/lib/component/grid'

import { BarChart, FunnelChart, LineChart, PieChart } from 'echarts/charts'
import {
  GraphicComponent,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  TitleComponent,
  ToolboxComponent,
  TooltipComponent,
} from 'echarts/components'
import * as echarts from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
// import * as echarts from 'echarts/lib/echarts'

const props = defineProps({
  config: {
    type: Object,
    default: () => {},
  },
  count: {
    type: Number,
    default: () => 0,
  },
  width: {
    type: Number,
    default: () => 300,
  },
  height: {
    type: Number,
    default: () => 350,
  },
})
defineExpose({
  getEchartsInstance: (): Echarts => monitorChart,
})
echarts.use([
  TooltipComponent,
  LegendComponent,
  PieChart,
  BarChart,
  FunnelChart,
  GridComponent,
  LineChart,
  MarkLineComponent,
  CanvasRenderer,
  ToolboxComponent,
  TitleComponent,
  GraphicComponent,
])
const style = computed(() => {
  return {
    // width: `${props.width}px`,
    height: `${props.height}px`,
  }
})
// monitorChart
const getRandomNumber = () => {
  return Math.floor(Math.random() * 100) + Math.floor(Math.random() * 100)
}
const monitorIdWrap = `echartWrap${getRandomNumber()}`
const monitorId = `echart${getRandomNumber()}`
let monitorContainer: HTMLElement
let monitorChart: echarts.ECharts
const renderMonitorChart = () => {
  if (!monitorContainer) {
    monitorContainer = document.getElementById(monitorId)
  }
  monitorChart = echarts?.init(monitorContainer)
  nextTick(() => {
    resizeWidth()
  })
}
window.onresize = () => {
  // 获取窗口宽度
  resizeWidth()
}
const resizeWidth = () => {
  const monitorIdWrapNode = document.getElementById(monitorIdWrap)
  if (monitorIdWrapNode) {
    const width = document.getElementById(monitorIdWrap).clientWidth - 30
    monitorChart?.resize({
      width: width > 0 ? width : 200,
    })
  }
}

watch(
  () => props.count,
  () => {
    if (props.count > 0) {
      monitorChart?.setOption(props.config, true)
    }
  },
)

watch(
  () => props.width,
  () => {
    nextTick(() => {
      resizeWidth()
    })
  },
)

onMounted(async () => {
  await nextTick()
  renderMonitorChart()
})
</script>

<style lang="less" scoped></style>
