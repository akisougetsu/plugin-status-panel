<script setup lang="ts">
import { computed } from 'vue'
import { VCard, VDescription, VDescriptionItem } from '@halo-dev/components'
import type { R2dbcInfo } from '@/composables/useMetrics'
import MetricChart from '@/components/MetricChart.vue'
import * as echarts from 'echarts'

const props = defineProps<{
  info: R2dbcInfo
  historyTime: string[]
  historyActive: number[]
  historyTotal: number[]
  historyIdle: number[]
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
    data: ['活动连接', '总连接', '空闲连接'],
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
  color: ['#2563eb', '#64748b', '#10b981'],
  series: [
    { 
      name: '活动连接', 
      type: 'line', 
      smooth: true, 
      showSymbol: false, 
      data: props.historyActive,
      areaStyle: { 
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(37, 99, 235, 0.2)' }, 
          { offset: 1, color: 'rgba(37, 99, 235, 0)' }
        ]) 
      } 
    },
    { 
      name: '总连接', 
      type: 'line', 
      smooth: true, 
      showSymbol: false, 
      data: props.historyTotal 
    },
    { 
      name: '空闲连接', 
      type: 'line', 
      smooth: true, 
      showSymbol: false, 
      data: props.historyIdle 
    }
  ]
}))
</script>

<template>
  <VCard title="R2DBC 连接池">
    <div class="flex-layout">
      <div class="side-stats">
        <VDescription :columns="1">
          <VDescriptionItem label="活动连接">{{ info.active }}</VDescriptionItem>
          <VDescriptionItem label="总计连接">{{ info.total }}</VDescriptionItem>
          <VDescriptionItem label="空闲连接">{{ info.idle }}</VDescriptionItem>
          <VDescriptionItem label="最大连接">{{ info.max }}</VDescriptionItem>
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
