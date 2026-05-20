<script setup lang="ts">
import { computed } from 'vue'
import { VCard, VDescription, VDescriptionItem } from '@halo-dev/components'
import type { ProcessInfo } from '@/composables/useMetrics'
import MetricChart from '@/components/MetricChart.vue'
import * as echarts from 'echarts'

const props = defineProps<{
  info: ProcessInfo
  historyTime: string[]
  historySystemCpu: number[]
  historyProcessCpu: number[]
}>()

const chartOption = computed<echarts.EChartsOption>(() => ({
  tooltip: { 
    trigger: 'axis',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderColor: '#e5e7eb',
    borderWidth: 1,
    textStyle: { color: '#1f2937', fontSize: 12 },
    padding: [8, 12],
    formatter: (params: any) => {
      let res = `${params[0].name}<br/>`
      params.forEach((item: any) => {
        res += `${item.marker} ${item.seriesName}: ${item.value}%<br/>`
      })
      return res
    }
  },
  legend: {
    data: ['系统 CPU', '进程 CPU'],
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
    min: 0,
    max: 100,
    splitLine: { lineStyle: { color: '#f3f4f6', type: 'solid' } },
    axisLine: { show: false },
    axisLabel: { color: '#9ca3af', fontSize: 10, margin: 12, formatter: '{value}%' }
  },
  color: ['#ef4444', '#3b82f6'],
  series: [
    { 
      name: '系统 CPU', 
      type: 'line', 
      smooth: true, 
      showSymbol: false, 
      data: props.historySystemCpu,
      areaStyle: { 
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(239, 68, 68, 0.1)' }, 
          { offset: 1, color: 'rgba(239, 68, 68, 0)' }
        ]) 
      } 
    },
    { 
      name: '进程 CPU', 
      type: 'line', 
      smooth: true, 
      showSymbol: false, 
      data: props.historyProcessCpu,
      areaStyle: { 
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(59, 130, 246, 0.1)' }, 
          { offset: 1, color: 'rgba(59, 130, 246, 0)' }
        ]) 
      } 
    }
  ]
}))
</script>

<template>
  <VCard title="CPU 使用率">
    <VDescription :columns="3" class="mb-4">
      <VDescriptionItem label="系统使用率">{{ (info.systemCpu * 100).toFixed(2) }}%</VDescriptionItem>
      <VDescriptionItem label="进程使用率">{{ (info.processCpu * 100).toFixed(2) }}%</VDescriptionItem>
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
