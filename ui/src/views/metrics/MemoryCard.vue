<script setup lang="ts">
import { computed } from 'vue'
import { VCard, VDescription, VDescriptionItem } from '@halo-dev/components'
import { type MemoryInfo, formatBytes } from '@/composables/useMetrics'
import MetricChart from '@/components/MetricChart.vue'
import * as echarts from 'echarts'

const props = defineProps<{
  title: string
  memory: MemoryInfo
  historyTime: string[]
  historyUsed: number[]
  historyCommitted: number[]
  color: string
}>()

const chartOption = computed<echarts.EChartsOption>(() => ({
  tooltip: { 
    trigger: 'axis',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderColor: '#e5e7eb',
    borderWidth: 1,
    textStyle: { color: '#1f2937', fontSize: 12 },
    padding: [8, 12],
  },
  legend: {
    data: ['已用', '当前可用'],
    top: 0,
    right: 0,
    itemWidth: 10,
    itemHeight: 10,
    icon: 'circle',
    textStyle: { color: '#6b7280', fontSize: 12 }
  },
  grid: { top: 40, bottom: 30, left: 50, right: 10 },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: props.historyTime,
    axisLine: { lineStyle: { color: '#e5e7eb' } },
    axisTick: { show: false },
    axisLabel: { color: '#9ca3af', fontSize: 10, margin: 12 }
  },
  yAxis: {
    type: 'value',
    splitLine: { lineStyle: { color: '#f3f4f6', type: 'solid' } },
    axisLine: { show: false },
    axisLabel: { color: '#9ca3af', fontSize: 10, margin: 12, formatter: (val: number) => `${val} MB` }
  },
  color: [props.color, '#10b981'],
  series: [
    { 
      name: '已用', 
      type: 'line', 
      smooth: true, 
      showSymbol: false, 
      data: props.historyUsed,
      areaStyle: { 
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: props.color.startsWith('#') ? `${props.color}33` : props.color }, 
          { offset: 1, color: props.color.startsWith('#') ? `${props.color}00` : props.color }
        ]) 
      } 
    },
    { 
      name: '当前可用', 
      type: 'line', 
      smooth: true, 
      showSymbol: false, 
      data: props.historyCommitted,
      lineStyle: { type: 'dashed' } 
    }
  ]
}))
</script>

<template>
  <VCard :title="title">
    <VDescription :columns="3" class="mb-4">
      <VDescriptionItem label="已用">{{ formatBytes(memory.used) }}</VDescriptionItem>
      <VDescriptionItem label="当前可用">{{ formatBytes(memory.committed) }}</VDescriptionItem>
      <VDescriptionItem label="最大">{{ formatBytes(memory.max) }}</VDescriptionItem>
    </VDescription>
    <div class="chart-box">
      <MetricChart :option="chartOption" />
    </div>
  </VCard>
</template>

<style scoped>
.chart-box {
  height: 240px;
}
.mb-4 {
  margin-bottom: 16px;
}
</style>
