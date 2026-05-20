<script setup lang="ts">
import { computed } from 'vue'
import { VCard, VDescription, VDescriptionItem } from '@halo-dev/components'
import type { ThreadsInfo } from '@/composables/useMetrics'
import MetricChart from '@/components/MetricChart.vue'
import * as echarts from 'echarts'

const props = defineProps<{
  info: ThreadsInfo
  historyTime: string[]
  historyLive: number[]
  historyDaemon: number[]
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
    data: ['活动线程', '守护线程'],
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
  color: ['#f59e0b', '#6366f1'],
  series: [
    { 
      name: '活动线程', 
      type: 'line', 
      smooth: true, 
      showSymbol: false, 
      data: props.historyLive,
      areaStyle: { 
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(245, 158, 11, 0.2)' }, 
          { offset: 1, color: 'rgba(245, 158, 11, 0)' }
        ]) 
      } 
    },
    { 
      name: '守护线程', 
      type: 'line', 
      smooth: true, 
      showSymbol: false, 
      data: props.historyDaemon 
    }
  ]
}))
</script>

<template>
  <VCard title="线程状态">
    <div class="flex-layout">
      <div class="side-stats">
        <VDescription :columns="1">
          <VDescriptionItem label="活动线程">{{ info.live }}</VDescriptionItem>
          <VDescriptionItem label="守护线程">{{ info.daemon }}</VDescriptionItem>
          <VDescriptionItem label="线程峰值">{{ info.peak }}</VDescriptionItem>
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
