<script setup lang="ts">
import { VCard } from '@halo-dev/components'
import type { GcInfo } from '@/composables/useMetrics'

defineProps<{
  info: GcInfo
}>()
</script>

<template>
  <VCard title="垃圾回收">
    <div class="stats-row">
      <div class="stat-item">
        <div class="stat-label">总计</div>
        <div class="stat-value">{{ info.count }}</div>
      </div>
      <div class="stat-item">
        <div class="stat-label">总耗时</div>
        <div class="stat-value">{{ info.totalTime.toFixed(3) }}s</div>
      </div>
      <div class="stat-item">
        <div class="stat-label">最大耗时</div>
        <div class="stat-value">{{ info.maxTime.toFixed(3) }}s</div>
      </div>
    </div>
  </VCard>
</template>

<style lang="scss" scoped>
.stats-row {
  display: flex;
  justify-content: space-around;
  padding: 8px 0;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;

  .stat-label {
    font-size: 13px;
    color: #6b7280;
    font-weight: 500;
  }

  .stat-value {
    font-size: 20px;
    font-weight: 600;
    color: #111827;
  }
}
</style>
