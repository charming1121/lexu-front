<template>
  <section class="dl-mx24 dl-my24 dl-bg-container">
    <div>
      <change-chart ref="chartRef" :config="options" :count="count"></change-chart>
    </div>
  </section>
</template>

<script setup lang="tsx">
import api from '@/api'
import { useFetch } from '@/hooks'
import { assets, dateFormat, incFormat } from '@/utils/common'

const options = ref({})
const count = ref(0)
const { data: overViewData, remoteData: getOverViewData, setSuccessFn } = useFetch(api.ls.promotionAnalysisOverviewList)
const successFn = async (res) => {
  if (overViewData.value) {
    const dates = ref([])
    const countMap = new Map()
    if (Array.isArray(overViewData.value) && overViewData.value.length > 0) {
      dates.value = [...new Set(overViewData.value.map((item) => item.publishTime))].sort()
      overViewData.value.forEach((item) => {
        countMap.set(item.publishTime, item.count)
      })
    }
    const countData = dates.value.map((publishTime) => countMap.get(publishTime) || 0)
    const xAxisData = dates.value.map((publishTime) => dateFormat(publishTime, 'YYYY-MM-DD'))
    const isOver15 = xAxisData.length > 15
    options.value = {
      title: {
        text: '合作笔记数',
        left: '10px',
        top: '5px',
        textStyle: {
          fontSize: 14,
        },
      },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: xAxisData,
        axisLabel: {
          showMaxLabel: true,
          showMinLabel: true,
          interval: isOver15 ? Math.ceil(xAxisData.length / 8) : 0,
          rotate: 0,
          margin: 10,
          fontSize: 12,
        },
        axisTick: {
          show: true,
          alignWithLabel: true,
        },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 'dataMax',
        nameLocation: 'middle',
        nameGap: 30,
        nameTextStyle: {
          fontSize: 12,
          fontWeight: 'normal',
        },
        axisTick: {
          show: false,
        },
      },
      series: [
        {
          name: '合作笔记数',
          type: 'line',
          data: countData,
          itemStyle: { color: '#4895ef' },
          symbol: 'none',
          symbolSize: 8,
          emphasis: {
            symbol: 'circle',
            focus: 'self',
            blur: {
              symbol: 'none',
            },
          },
        },
      ],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true,
      },
    }
    count.value = new Date().getTime()
  } else {
    count.value = 0
  }
}
setSuccessFn(successFn)
onMounted(() => {
  getOverViewData({
    brandName: '易方达基金',
    dimension: '3M',
  })
})
</script>

<style lang="less" scoped></style>
