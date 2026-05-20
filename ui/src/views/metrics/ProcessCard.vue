<script setup lang="ts">
import { VCard } from '@halo-dev/components'
import { type ProcessInfo, formatUptime } from '@/composables/useMetrics'

defineProps<{
  info: ProcessInfo
}>()
</script>

<template>
  <VCard title="进程信息">
    <div class="stats-row">
      <div class="stat-item">
        <div class="stat-label">进程 ID</div>
        <div class="stat-value">{{ info.pid }}</div>
      </div>
      <div class="stat-item">
        <div class="stat-label">运行时间</div>
        <div class="stat-value">{{ formatUptime(info.uptime) }}</div>
      </div>
      <div class="stat-item">
        <div class="stat-label">CPU 核心</div>
        <div class="stat-value">{{ info.cpuCores }}</div>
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
