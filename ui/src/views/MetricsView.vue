<script setup lang="ts">
import { onMounted } from 'vue'
import { VPageHeader, VTag } from '@halo-dev/components'
import RiRefreshLine from '~icons/ri/refresh-line'
import { useMetrics } from '@/composables/useMetrics'

import GcCard from './metrics/GcCard.vue'
import ProcessCard from './metrics/ProcessCard.vue'
import SystemCard from './metrics/SystemCard.vue'
import CpuCard from './metrics/CpuCard.vue'
import MemoryCard from './metrics/MemoryCard.vue'
import ThreadCard from './metrics/ThreadCard.vue'
import R2dbcCard from './metrics/R2dbcCard.vue'
import HttpCard from './metrics/HttpCard.vue'
import DiskCard from './metrics/DiskCard.vue'

const {
  gcInfo,
  processInfo,
  heapMemory,
  nonHeapMemory,
  threadsInfo,
  r2dbcInfo,
  diskInfo,
  fileInfo,
  classInfo,
  httpInfo,
  loading,
  history,
  startPolling
} = useMetrics()

onMounted(() => {
  startPolling()
})
</script>

<template>
  <div class="metrics-container">
    <VPageHeader title="系统状态">
      <template #actions>
        <VTag :theme="loading ? 'default' : 'primary'" size="sm">
          <template #leftIcon>
            <RiRefreshLine :class="{ 'animate-spin': loading }" />
          </template>
          {{ loading ? '更新中' : '实时更新' }}
        </VTag>
      </template>
    </VPageHeader>

    <div class="metrics-content">
      <div class="grid-3-col">
        <GcCard :info="gcInfo" />
        <ProcessCard :info="processInfo" />
        <SystemCard :disk-info="diskInfo" :file-info="fileInfo" :class-info="classInfo" />
      </div>

      <div class="grid-1-col">
        <CpuCard 
          :info="processInfo"
          :history-time="history.time"
          :history-system-cpu="history.systemCpu"
          :history-process-cpu="history.processCpu"
        />
      </div>

      <div class="grid-2-col">
        <MemoryCard 
          title="内存: 堆" 
          :memory="heapMemory" 
          :history-time="history.time"
          :history-used="history.heapUsed"
          :history-committed="history.heapCommitted"
          color="#3b82f6"
        />
        <MemoryCard 
          title="内存: 非堆" 
          :memory="nonHeapMemory" 
          :history-time="history.time"
          :history-used="history.nonHeapUsed"
          :history-committed="history.nonHeapCommitted"
          color="#8b5cf6"
        />
      </div>

      <div class="grid-2-col">
        <ThreadCard 
          :info="threadsInfo"
          :history-time="history.time"
          :history-live="history.threadsLive"
          :history-daemon="history.threadsDaemon"
        />
        <R2dbcCard 
          :info="r2dbcInfo"
          :history-time="history.time"
          :history-active="history.r2dbcActive"
          :history-total="history.r2dbcTotal"
          :history-idle="history.r2dbcIdle"
        />
      </div>

      <div class="grid-2-col">
        <HttpCard 
          :info="httpInfo"
          :history-time="history.time"
          :history-count="history.httpCount"
          :history-error-count="history.httpErrorCount"
        />
        <DiskCard 
          :info="diskInfo"
          :history-time="history.time"
          :history-usage="history.diskUsage"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.metrics-container {
  padding: 24px;
  min-height: 100vh;
}

.metrics-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 24px;
}

.grid-3-col {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
}

.grid-2-col {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
}

.grid-1-col {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

:deep(.v-card) {
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  
  .v-card__header {
    border-bottom: 1px solid #f3f4f6;
    padding: 12px 20px;
    
    .v-card__title {
      font-size: 15px;
      font-weight: 600;
      color: #374151;
    }
  }
  
  .v-card__body {
    padding: 20px;
  }
}

:deep(.v-description) {
  .v-description-item__label {
    color: #6b7280;
    font-weight: 500;
    font-size: 13px;
  }
  .v-description-item__content {
    color: #1f2937;
    font-weight: 600;
    font-size: 14px;
  }
}
</style>
