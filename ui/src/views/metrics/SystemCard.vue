<script setup lang="ts">
import { VCard } from '@halo-dev/components'
import type { DiskInfo, FileInfo, ClassInfo } from '@/composables/useMetrics'

defineProps<{
  diskInfo: DiskInfo
  fileInfo: FileInfo
  classInfo: ClassInfo
}>()
</script>

<template>
  <VCard title="系统资源">
    <div class="stats-row">
      <div class="stat-item">
        <div class="stat-label">磁盘使用</div>
        <div class="stat-value">{{ diskInfo.usage.toFixed(1) }}%</div>
      </div>
      <div class="stat-item">
        <div class="stat-label">打开文件</div>
        <div class="stat-value">{{ fileInfo.open }}</div>
      </div>
      <div class="stat-item">
        <div class="stat-label">加载类</div>
        <div class="stat-value">{{ classInfo.loaded }}</div>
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
