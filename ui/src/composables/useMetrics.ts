import { ref, onUnmounted } from 'vue'
import { axiosInstance } from '@halo-dev/api-client'

export interface GcInfo {
  count: number
  totalTime: number
  maxTime: number
}

export interface ProcessInfo {
  uptime: number
  processCpu: number
  systemCpu: number
  cpuCores: number
  pid: string
}

export interface MemoryInfo {
  used: number
  committed: number
  max: number
}

export interface ThreadsInfo {
  live: number
  daemon: number
  peak: number
}

export interface R2dbcInfo {
  active: number
  total: number
  idle: number
  max: number
  pending: number
}

export interface DiskInfo {
  free: number
  total: number
  usage: number
}

export interface FileInfo {
  open: number
  max: number
}

export interface ClassInfo {
  loaded: number
}

export interface HttpInfo {
  count: number
  totalTime: number
  maxTime: number
  errorCount: number
}

export function useMetrics() {
  const gcInfo = ref<GcInfo>({ count: 0, totalTime: 0, maxTime: 0 })
  const processInfo = ref<ProcessInfo>({ uptime: 0, processCpu: 0, systemCpu: 0, cpuCores: 0, pid: '******' })
  const heapMemory = ref<MemoryInfo>({ used: 0, committed: 0, max: 0 })
  const nonHeapMemory = ref<MemoryInfo>({ used: 0, committed: 0, max: 0 })
  const threadsInfo = ref<ThreadsInfo>({ live: 0, daemon: 0, peak: 0 })
  const r2dbcInfo = ref<R2dbcInfo>({ active: 0, total: 0, idle: 0, max: 0, pending: 0 })
  const diskInfo = ref<DiskInfo>({ free: 0, total: 0, usage: 0 })
  const fileInfo = ref<FileInfo>({ open: 0, max: 0 })
  const classInfo = ref<ClassInfo>({ loaded: 0 })
  const httpInfo = ref<HttpInfo>({ count: 0, totalTime: 0, maxTime: 0, errorCount: 0 })

  const loading = ref(true)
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
    diskUsage: [] as number[],
    systemCpu: [] as number[],
    processCpu: [] as number[]
  })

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

  const getStatistic = (metric: any, statName: string) => {
    if (!metric || !metric.measurements) return 0
    const stat = metric.measurements.find((m: any) => m.statistic === statName)
    return stat ? stat.value : 0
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
    history.value.systemCpu.push(Number((processInfo.value.systemCpu * 100).toFixed(2)))
    history.value.processCpu.push(Number((processInfo.value.processCpu * 100).toFixed(2)))

    if (history.value.time.length > historyLimit) {
      Object.keys(history.value).forEach(key => {
        (history.value as any)[key].shift()
      })
    }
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
      httpTotal, httpSuccess,
      pidData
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
      fetchMetric('http.server.requests'),
      fetchMetric('http.server.requests', ['outcome:SUCCESS']),
      axiosInstance.get('/apis/console.api.plugin-status-panel.halo.run/v1alpha1/pid').then(r => r.data).catch(() => ({ pid: '******' }))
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
      pid: pidData.pid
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

    const totalCount = getStatistic(httpTotal, 'COUNT')
    const totalTime = getStatistic(httpTotal, 'TOTAL_TIME')
    const totalMax = getStatistic(httpTotal, 'MAX')
    const successCount = getStatistic(httpSuccess, 'COUNT')

    httpInfo.value = {
      count: totalCount,
      totalTime: totalTime,
      maxTime: totalMax,
      errorCount: Math.max(0, totalCount - successCount)
    }

    updateHistory()
    loading.value = false
  }

  let timer: any = null
  const startPolling = (interval = 3000) => {
    refreshData()
    timer = setInterval(refreshData, interval)
  }

  const stopPolling = () => {
    if (timer) clearInterval(timer)
  }

  onUnmounted(() => {
    stopPolling()
  })

  return {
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
    refreshData,
    startPolling,
    stopPolling
  }
}

export const formatBytes = (bytes: number) => {
  if (bytes === 0 || bytes === undefined || bytes === -1) return 'N/A'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

export const formatUptime = (seconds: number) => {
  if (seconds === undefined) return 'N/A'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}
