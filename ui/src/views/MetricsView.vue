<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { axiosInstance } from '@halo-dev/api-client'
import { VPageHeader, VTag, VCard, VDescription, VDescriptionItem } from '@halo-dev/components'
import * as echarts from 'echarts'
import RiRefreshLine from '~icons/ri/refresh-line'

const gcInfo = ref({ count: 0, totalTime: 0, maxTime: 0 })
const processInfo = ref({ uptime: 0, processCpu: 0, systemCpu: 0, cpuCores: 0, pid: '******' })

const heapMemory = ref({ used: 0, committed: 0, max: 0 })
const nonHeapMemory = ref({ used: 0, committed: 0, max: 0 })
const threadsInfo = ref({ live: 0, daemon: 0, peak: 0 })
const r2dbcInfo = ref({ active: 0, total: 0, idle: 0, max: 0, pending: 0 })

const diskInfo = ref({ free: 0, total: 0, usage: 0 })
const fileInfo = ref({ open: 0, max: 0 })
const classInfo = ref({ loaded: 0 })
const httpInfo = ref({ count: 0, totalTime: 0, maxTime: 0, errorCount: 0 })

const loading = ref(true)
let timer: ReturnType<typeof setInterval> | null = null
const historyLimit = 60
const history = ref({
  time: [] as string[],
  heapUsed: [] as number[],
  heapCommitted: [] as number[],
  nonHeapUsed: [] as number[],
  nonHeapCommitted: [] as number[],
  threadsLive: [] as number[],
  threadsDaemon: [] as number[],
  r2dbcActive: [] as number[],
  r2dbcTotal: [] as number[],
  r2dbcIdle: [] as number[],
  httpCount: [] as number[],
  httpErrorCount: [] as number[],
  diskUsage: [] as number[]
})

const heapChartEl = ref<HTMLElement | null>(null)
const nonHeapChartEl = ref<HTMLElement | null>(null)
const threadsChartEl = ref<HTMLElement | null>(null)
const r2dbcChartEl = ref<HTMLElement | null>(null)
const httpChartEl = ref<HTMLElement | null>(null)
const diskChartEl = ref<HTMLElement | null>(null)

const chartInstances = {
  heap: null as echarts.ECharts | null,
  nonHeap: null as echarts.ECharts | null,
  threads: null as echarts.ECharts | null,
  r2dbc: null as echarts.ECharts | null,
  http: null as echarts.ECharts | null,
  disk: null as echarts.ECharts | null
}

const fetchMetric = async (name: string, tags: string[] = []) => {
  try {
    let url = `/actuator/metrics/${name}`
    if (tags.length > 0) {
      const params = new URLSearchParams()
      tags.forEach(t => params.append('tag', t))
      url += `?${params.toString()}`
    }
    const { data } = await axiosInstance.get(url)
    return data
  } catch {
    return null
  }
}

const getStatistic = (metric: { measurements?: Array<{ statistic: string; value: number }> } | null, statName: string) => {
  if (!metric || !metric.measurements) return 0
  const stat = metric.measurements.find((m: { statistic: string; value: number }) => m.statistic === statName)
  return stat ? stat.value : 0
}

const refreshData = async () => {
  const [
    gc, uptime, pCpu, sCpu, cores,
    hUsed, hComm, hMax,
    nhUsed, nhComm, nhMax,
    tLive, tDaemon, tPeak,
    rAcq, rAlloc, rIdle, rMax, rPend,
    diskFree, diskTotal,
    filesOpen, filesMax,
    classesLoaded,
    httpSuccess, httpError
  ] = await Promise.all([
    fetchMetric('jvm.gc.pause'),
    fetchMetric('process.uptime'),
    fetchMetric('process.cpu.usage'),
    fetchMetric('system.cpu.usage'),
    fetchMetric('system.cpu.count'),
    fetchMetric('jvm.memory.used', ['area:heap']),
    fetchMetric('jvm.memory.committed', ['area:heap']),
    fetchMetric('jvm.memory.max', ['area:heap']),
    fetchMetric('jvm.memory.used', ['area:nonheap']),
    fetchMetric('jvm.memory.committed', ['area:nonheap']),
    fetchMetric('jvm.memory.max', ['area:nonheap']),
    fetchMetric('jvm.threads.live'),
    fetchMetric('jvm.threads.daemon'),
    fetchMetric('jvm.threads.peak'),
    fetchMetric('r2dbc.pool.acquired'),
    fetchMetric('r2dbc.pool.allocated'),
    fetchMetric('r2dbc.pool.idle'),
    fetchMetric('r2dbc.pool.max.allocated'),
    fetchMetric('r2dbc.pool.pending'),
    fetchMetric('disk.free'),
    fetchMetric('disk.total'),
    fetchMetric('process.files.open'),
    fetchMetric('process.files.max'),
    fetchMetric('jvm.classes.loaded'),
    fetchMetric('http.server.requests', ['outcome:SUCCESS']),
    fetchMetric('http.server.requests', ['outcome:SERVER_ERROR'])
  ])

  gcInfo.value = {
    count: getStatistic(gc, 'COUNT'),
    totalTime: getStatistic(gc, 'TOTAL_TIME'),
    maxTime: getStatistic(gc, 'MAX')
  }

  processInfo.value = {
    uptime: getStatistic(uptime, 'VALUE'),
    processCpu: getStatistic(pCpu, 'VALUE'),
    systemCpu: getStatistic(sCpu, 'VALUE'),
    cpuCores: getStatistic(cores, 'VALUE'),
    pid: processInfo.value.pid
  }

  heapMemory.value = {
    used: getStatistic(hUsed, 'VALUE'),
    committed: getStatistic(hComm, 'VALUE'),
    max: getStatistic(hMax, 'VALUE')
  }
  nonHeapMemory.value = {
    used: getStatistic(nhUsed, 'VALUE'),
    committed: getStatistic(nhComm, 'VALUE'),
    max: getStatistic(nhMax, 'VALUE')
  }

  threadsInfo.value = {
    live: getStatistic(tLive, 'VALUE'),
    daemon: getStatistic(tDaemon, 'VALUE'),
    peak: getStatistic(tPeak, 'VALUE')
  }

  r2dbcInfo.value = {
    active: getStatistic(rAcq, 'VALUE'),
    total: getStatistic(rAlloc, 'VALUE'),
    idle: getStatistic(rIdle, 'VALUE'),
    max: getStatistic(rMax, 'VALUE'),
    pending: getStatistic(rPend, 'VALUE')
  }

  const diskFreeVal = getStatistic(diskFree, 'VALUE')
  const diskTotalVal = getStatistic(diskTotal, 'VALUE')
  diskInfo.value = {
    free: diskFreeVal,
    total: diskTotalVal,
    usage: diskTotalVal > 0 ? ((diskTotalVal - diskFreeVal) / diskTotalVal * 100) : 0
  }

  fileInfo.value = {
    open: getStatistic(filesOpen, 'VALUE'),
    max: getStatistic(filesMax, 'VALUE')
  }

  classInfo.value = {
    loaded: getStatistic(classesLoaded, 'VALUE')
  }

  const successCount = getStatistic(httpSuccess, 'COUNT')
  const successTotalTime = getStatistic(httpSuccess, 'TOTAL_TIME')
  const successMaxTime = getStatistic(httpSuccess, 'MAX')
  const errorCount = getStatistic(httpError, 'COUNT')

  httpInfo.value = {
    count: successCount,
    totalTime: successTotalTime,
    maxTime: successMaxTime,
    errorCount: errorCount
  }

  updateHistory()
  updateCharts()
  resizeCharts()
  loading.value = false
}

const updateHistory = () => {
  const now = new Date().toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
  history.value.time.push(now)

  history.value.heapUsed.push(Number((heapMemory.value.used / 1024 / 1024).toFixed(2)))
  history.value.heapCommitted.push(Number((heapMemory.value.committed / 1024 / 1024).toFixed(2)))

  history.value.nonHeapUsed.push(Number((nonHeapMemory.value.used / 1024 / 1024).toFixed(2)))
  history.value.nonHeapCommitted.push(Number((nonHeapMemory.value.committed / 1024 / 1024).toFixed(2)))

  history.value.threadsLive.push(threadsInfo.value.live)
  history.value.threadsDaemon.push(threadsInfo.value.daemon)

  history.value.r2dbcActive.push(r2dbcInfo.value.active)
  history.value.r2dbcTotal.push(r2dbcInfo.value.total)
  history.value.r2dbcIdle.push(r2dbcInfo.value.idle)

  history.value.httpCount.push(httpInfo.value.count)
  history.value.httpErrorCount.push(httpInfo.value.errorCount)
  history.value.diskUsage.push(Number(diskInfo.value.usage.toFixed(2)))

  if (history.value.time.length > historyLimit) {
    history.value.time.shift()
    history.value.heapUsed.shift()
    history.value.heapCommitted.shift()
    history.value.nonHeapUsed.shift()
    history.value.nonHeapCommitted.shift()
    history.value.threadsLive.shift()
    history.value.threadsDaemon.shift()
    history.value.r2dbcActive.shift()
    history.value.r2dbcTotal.shift()
    history.value.r2dbcIdle.shift()
    history.value.httpCount.shift()
    history.value.httpErrorCount.shift()
    history.value.diskUsage.shift()
  }
}

const getBaseOption = (legendData: string[]) => ({
  tooltip: { 
    trigger: 'axis',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderColor: '#e5e7eb',
    borderWidth: 1,
    textStyle: { color: '#1f2937', fontSize: 12 },
    padding: [8, 12],
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
  },
  legend: {
    data: legendData,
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
    data: history.value.time,
    axisLine: { lineStyle: { color: '#e5e7eb' } },
    axisTick: { show: false },
    axisLabel: { color: '#9ca3af', fontSize: 10, margin: 12 }
  },
  yAxis: {
    type: 'value',
    splitLine: { lineStyle: { color: '#f3f4f6', type: 'solid' } },
    axisLine: { show: false },
    axisLabel: { color: '#9ca3af', fontSize: 10, margin: 12 }
  }
})

const initCharts = () => {
  if (heapChartEl.value) {
    chartInstances.heap = echarts.init(heapChartEl.value)
    chartInstances.heap.setOption({
      ...getBaseOption(['已用', '当前可用']),
      color: ['#3b82f6', '#10b981'],
      yAxis: { 
        type: 'value',
        splitLine: { lineStyle: { color: '#f3f4f6', type: 'solid' } },
        axisLine: { show: false },
        axisLabel: { color: '#9ca3af', fontSize: 10, margin: 12, formatter: (val: number) => `${val} MB` }
      },
      series: [
        { 
          name: '已用', 
          type: 'line', 
          smooth: true, 
          showSymbol: false, 
          data: history.value.heapUsed,
          areaStyle: { 
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(59, 130, 246, 0.2)' }, 
              { offset: 1, color: 'rgba(59, 130, 246, 0)' }
            ]) 
          } 
        },
        { 
          name: '当前可用', 
          type: 'line', 
          smooth: true, 
          showSymbol: false, 
          data: history.value.heapCommitted,
          lineStyle: { type: 'dashed' } 
        }
      ]
    })
  }

  if (nonHeapChartEl.value) {
    chartInstances.nonHeap = echarts.init(nonHeapChartEl.value)
    chartInstances.nonHeap.setOption({
      ...getBaseOption(['已用', '当前可用']),
      color: ['#8b5cf6', '#10b981'],
      yAxis: { 
        type: 'value',
        splitLine: { lineStyle: { color: '#f3f4f6', type: 'solid' } },
        axisLine: { show: false },
        axisLabel: { color: '#9ca3af', fontSize: 10, margin: 12, formatter: (val: number) => `${val} MB` }
      },
      series: [
        { 
          name: '已用', 
          type: 'line', 
          smooth: true, 
          showSymbol: false, 
          data: history.value.nonHeapUsed,
          areaStyle: { 
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(139, 92, 246, 0.2)' }, 
              { offset: 1, color: 'rgba(139, 92, 246, 0)' }
            ]) 
          } 
        },
        { 
          name: '当前可用', 
          type: 'line', 
          smooth: true, 
          showSymbol: false, 
          data: history.value.nonHeapCommitted,
          lineStyle: { type: 'dashed' } 
        }
      ]
    })
  }

  if (threadsChartEl.value) {
    chartInstances.threads = echarts.init(threadsChartEl.value)
    chartInstances.threads.setOption({
      ...getBaseOption(['活动线程', '守护线程']),
      color: ['#f59e0b', '#6366f1'],
      series: [
        { 
          name: '活动线程', 
          type: 'line', 
          smooth: true, 
          showSymbol: false, 
          data: history.value.threadsLive,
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
          data: history.value.threadsDaemon 
        }
      ]
    })
  }

  if (r2dbcChartEl.value) {
    chartInstances.r2dbc = echarts.init(r2dbcChartEl.value)
    chartInstances.r2dbc.setOption({
      ...getBaseOption(['活动连接', '总连接', '空闲连接']),
      color: ['#2563eb', '#64748b', '#10b981'],
      series: [
        { 
          name: '活动连接', 
          type: 'line', 
          smooth: true, 
          showSymbol: false, 
          data: history.value.r2dbcActive,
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
          data: history.value.r2dbcTotal 
        },
        { 
          name: '空闲连接', 
          type: 'line', 
          smooth: true, 
          showSymbol: false, 
          data: history.value.r2dbcIdle 
        }
      ]
    })
  }

  if (httpChartEl.value) {
    chartInstances.http = echarts.init(httpChartEl.value)
    chartInstances.http.setOption({
      ...getBaseOption(['请求总数', '错误请求']),
      color: ['#10b981', '#ef4444'],
      series: [
        { 
          name: '请求总数', 
          type: 'line', 
          smooth: true, 
          showSymbol: false, 
          data: history.value.httpCount,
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
          data: history.value.httpErrorCount 
        }
      ]
    })
  }

  if (diskChartEl.value) {
    chartInstances.disk = echarts.init(diskChartEl.value)
    chartInstances.disk.setOption({
      ...getBaseOption(['磁盘使用率']),
      color: ['#0ea5e9'],
      yAxis: { 
        type: 'value',
        splitLine: { lineStyle: { color: '#f3f4f6', type: 'solid' } },
        axisLine: { show: false },
        axisLabel: { color: '#9ca3af', fontSize: 10, margin: 12, formatter: (val: number) => `${val}%` }
      },
      series: [
        { 
          name: '磁盘使用率', 
          type: 'line', 
          smooth: true, 
          showSymbol: false, 
          data: history.value.diskUsage,
          areaStyle: { 
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(14, 165, 233, 0.2)' }, 
              { offset: 1, color: 'rgba(14, 165, 233, 0)' }
            ]) 
          } 
        }
      ]
    })
  }
}

const updateCharts = () => {
  if (chartInstances.heap) {
    chartInstances.heap.setOption({
      xAxis: { data: history.value.time },
      series: [
        { data: history.value.heapUsed },
        { data: history.value.heapCommitted }
      ]
    })
  }

  if (chartInstances.nonHeap) {
    chartInstances.nonHeap.setOption({
      xAxis: { data: history.value.time },
      series: [
        { data: history.value.nonHeapUsed },
        { data: history.value.nonHeapCommitted }
      ]
    })
  }

  if (chartInstances.threads) {
    chartInstances.threads.setOption({
      xAxis: { data: history.value.time },
      series: [
        { data: history.value.threadsLive },
        { data: history.value.threadsDaemon }
      ]
    })
  }

  if (chartInstances.r2dbc) {
    chartInstances.r2dbc.setOption({
      xAxis: { data: history.value.time },
      series: [
        { data: history.value.r2dbcActive },
        { data: history.value.r2dbcTotal },
        { data: history.value.r2dbcIdle }
      ]
    })
  }

  if (chartInstances.http) {
    chartInstances.http.setOption({
      xAxis: { data: history.value.time },
      series: [
        { data: history.value.httpCount },
        { data: history.value.httpErrorCount }
      ]
    })
  }

  if (chartInstances.disk) {
    chartInstances.disk.setOption({
      xAxis: { data: history.value.time },
      series: [
        { data: history.value.diskUsage }
      ]
    })
  }
}

const resizeCharts = () => Object.values(chartInstances).forEach(c => c?.resize())
const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
const handleResize = () => resizeCharts()

onMounted(async () => {
  await nextTick()
  await nextFrame()
  initCharts()
  await nextFrame()
  resizeCharts()
  await refreshData()
  await nextFrame()
  resizeCharts()
  timer = setInterval(refreshData, 3000)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  window.removeEventListener('resize', handleResize)
  Object.values(chartInstances).forEach(c => c?.dispose())
})

const formatBytes = (bytes: number) => {
  if (bytes === 0 || bytes === undefined || bytes === -1) return 'N/A'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

const formatUptime = (seconds: number) => {
  if (seconds === undefined) return 'N/A'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}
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
        <VCard title="垃圾回收">
          <div class="stats-row">
            <div class="stat-item">
              <div class="stat-label">总计</div>
              <div class="stat-value">{{ gcInfo.count }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">总耗时</div>
              <div class="stat-value">{{ gcInfo.totalTime.toFixed(3) }}s</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">最大耗时</div>
              <div class="stat-value">{{ gcInfo.maxTime.toFixed(3) }}s</div>
            </div>
          </div>
        </VCard>

        <VCard title="进程信息">
          <div class="stats-row">
            <div class="stat-item">
              <div class="stat-label">进程 ID</div>
              <div class="stat-value">{{ processInfo.pid }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">运行时间</div>
              <div class="stat-value">{{ formatUptime(processInfo.uptime) }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">CPU 核心</div>
              <div class="stat-value">{{ processInfo.cpuCores }}</div>
            </div>
          </div>
        </VCard>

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
      </div>

      <div class="grid-2-col">
        <VCard title="内存: 堆">
          <VDescription :columns="3" class="mb-4">
            <VDescriptionItem label="已用">{{ formatBytes(heapMemory.used) }}</VDescriptionItem>
            <VDescriptionItem label="当前可用">{{ formatBytes(heapMemory.committed) }}</VDescriptionItem>
            <VDescriptionItem label="最大">{{ formatBytes(heapMemory.max) }}</VDescriptionItem>
          </VDescription>
          <div ref="heapChartEl" id="heap-chart" class="chart-box"></div>
        </VCard>

        <VCard title="内存: 非堆">
          <VDescription :columns="3" class="mb-4">
            <VDescriptionItem label="已用">{{ formatBytes(nonHeapMemory.used) }}</VDescriptionItem>
            <VDescriptionItem label="当前可用">{{ formatBytes(nonHeapMemory.committed) }}</VDescriptionItem>
            <VDescriptionItem label="最大">{{ formatBytes(nonHeapMemory.max) }}</VDescriptionItem>
          </VDescription>
          <div ref="nonHeapChartEl" id="nonheap-chart" class="chart-box"></div>
        </VCard>
      </div>

      <div class="grid-2-col">
        <VCard title="线程状态">
          <div class="flex-layout">
            <div class="side-stats">
              <VDescription :columns="1">
                <VDescriptionItem label="活动线程">{{ threadsInfo.live }}</VDescriptionItem>
                <VDescriptionItem label="守护线程">{{ threadsInfo.daemon }}</VDescriptionItem>
                <VDescriptionItem label="线程峰值">{{ threadsInfo.peak }}</VDescriptionItem>
              </VDescription>
            </div>
            <div ref="threadsChartEl" id="threads-chart" class="chart-box"></div>
          </div>
        </VCard>

        <VCard title="R2DBC 连接池">
          <div class="flex-layout">
            <div class="side-stats">
              <VDescription :columns="1">
                <VDescriptionItem label="活动连接">{{ r2dbcInfo.active }}</VDescriptionItem>
                <VDescriptionItem label="总计连接">{{ r2dbcInfo.total }}</VDescriptionItem>
                <VDescriptionItem label="空闲连接">{{ r2dbcInfo.idle }}</VDescriptionItem>
                <VDescriptionItem label="最大连接">{{ r2dbcInfo.max }}</VDescriptionItem>
              </VDescription>
            </div>
            <div ref="r2dbcChartEl" id="r2dbc-chart" class="chart-box"></div>
          </div>
        </VCard>
      </div>

      <div class="grid-2-col">
        <VCard title="HTTP 请求统计">
          <div class="flex-layout">
            <div class="side-stats">
              <VDescription :columns="1">
                <VDescriptionItem label="请求总数">{{ httpInfo.count }}</VDescriptionItem>
                <VDescriptionItem label="总计耗时">{{ httpInfo.totalTime.toFixed(2) }}s</VDescriptionItem>
                <VDescriptionItem label="最大耗时">{{ httpInfo.maxTime.toFixed(2) }}s</VDescriptionItem>
                <VDescriptionItem label="错误请求">{{ httpInfo.errorCount }}</VDescriptionItem>
              </VDescription>
            </div>
            <div ref="httpChartEl" id="http-chart" class="chart-box"></div>
          </div>
        </VCard>

        <VCard title="磁盘容量">
          <div class="flex-layout">
            <div class="side-stats">
              <VDescription :columns="1">
                <VDescriptionItem label="总容量">{{ formatBytes(diskInfo.total) }}</VDescriptionItem>
                <VDescriptionItem label="可用空间">{{ formatBytes(diskInfo.free) }}</VDescriptionItem>
                <VDescriptionItem label="已用空间">{{ formatBytes(diskInfo.total - diskInfo.free) }}</VDescriptionItem>
                <VDescriptionItem label="使用率">{{ diskInfo.usage.toFixed(1) }}%</VDescriptionItem>
              </VDescription>
            </div>
            <div ref="diskChartEl" id="disk-chart" class="chart-box"></div>
          </div>
        </VCard>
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

.mb-4 {
  margin-bottom: 16px;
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
