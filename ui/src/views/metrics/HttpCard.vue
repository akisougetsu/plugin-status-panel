<script setup lang="ts">
import { computed } from 'vue'
import { VCard, VDescription, VDescriptionItem } from '@halo-dev/components'
import type { HttpInfo } from '@/composables/useMetrics'
import MetricChart from '@/components/MetricChart.vue'
import * as echarts from 'echarts'

const props = defineProps<{
  info: HttpInfo
  historyTime: string[]
  historyCount: number[]
  historyErrorCount: number[]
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
    data: ['请求总数', '错误请求'],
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
    axisLabel: { color: '#9ca3af', fontSize: 10, margin: 12 }
  },
  color: ['#10b981', '#ef4444'],
  series: [
    { 
      name: '请求总数', 
      type: 'line', 
      smooth: true, 
      showSymbol: false, 
      data: props.historyCount,
      areaStyle: { 
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(16, 185, 129, 0.2)' }, 
          { offset: 1, color: 'rgba(16, 185, 129, 0)' }
        ]) 
      } 
    },
    { 
      name: '错误请求', 
      type: 'line', 
      smooth: true, 
      showSymbol: false, 
      data: props.historyErrorCount 
    }
  ]
}))
</script>

<template>
  <VCard title="HTTP 请求统计">
    <div class="flex-layout">
      <div class="side-stats">
        <VDescription :columns="1">
          <VDescriptionItem label="请求总数">{{ info.count }}</VDescriptionItem>
          <VDescriptionItem label="总计耗时">{{ info.totalTime.toFixed(2) }}s</VDescriptionItem>
          <VDescriptionItem label="最大耗时">{{ info.maxTime.toFixed(2) }}s</VDescriptionItem>
          <VDescriptionItem label="错误请求">{{ info.errorCount }}</VDescriptionItem>
        </VDescription>
      </div>
      <div class="chart-box">
        <MetricChart :option="chartOption" />
      </div>
    </div>
  </VCard>
</template>

<style lang="scss" scoped>
.flex-layout {
  display: flex;
  gap: 24px;

  @media (max-width: 640px) {
    flex-direction: column;
  }
}

.side-stats {
  min-width: 140px;
  border-right: 1px solid #f3f4f6;
  padding-right: 16px;

  @media (max-width: 640px) {
    border-right: none;
    border-bottom: 1px solid #f3f4f6;
    padding-right: 0;
    padding-bottom: 16px;
  }
}

.chart-box {
  flex: 1;
  height: 240px;
  min-width: 0;
}
</style>
