import { ContentTypeEnum, FilterMethodEnum, PublishStatusEnum } from '@/utils/enum.js'

// =========================================================================
// 权限路由 Mock 数据
// =========================================================================

export const adminRoutes = [
  {
    id: 1,
    name: 'Chart',
    path: '/chart',
    title: '图标',
    status: 1,
    children: [
      {
        id: 2,
        title: '柱状图',
        path: '/chart/bar',
        name: 'Chart_Bar',
        status: 1
      },
      {
        id: 3,
        title: '折线图',
        path: '/chart/line',
        name: 'Chart_Line',
        status: 0
      },
      {
        id: 4,
        title: '饼图',
        path: '/chart/pie',
        name: 'Chart2_Pie',
        status: 1
      }
    ]
  },
  {
    id: 5,
    name: 'Print',
    path: '/print',
    title: '打印',
    status: 1,
    children: [
      {
        id: 6,
        status: 1,
        title: '打印列表',
        name: 'Print-List',
        path: '/print/list'
      }
    ]
  }
]

// =========================================================================
// 查询表格（search-list）本地模拟数据源与接口
// =========================================================================

/** 模拟请求延迟（毫秒），便于体验 ProTable 加载态与防竞态 */
const MOCK_DELAY_MS = 240

const COLLECTION_NAMES = [
  '每日精选资讯合集',
  '热门科技测评专题',
  '城市美食探店指南',
  '户外露营装备推荐',
  '职场效率工具盘点',
  '新消费品牌观察',
  '智能家居实测精选',
  '旅行摄影灵感图集',
  '前端工程化实践专栏',
  '数码新品开箱速递'
]

const contentTypes = ContentTypeEnum.values
const filterMethods = FilterMethodEnum.values
const publishStatuses = PublishStatusEnum.values

let searchListStore = Array.from({ length: 36 }, (_, index) => {
  const seq = index + 1
  const day = String((index % 28) + 1).padStart(2, '0')
  const hour = String((index * 3) % 24).padStart(2, '0')
  const minute = String((index * 7) % 60).padStart(2, '0')

  return {
    no: `COL-${String(1000 + seq)}`,
    name: `${COLLECTION_NAMES[index % COLLECTION_NAMES.length]} #${seq}`,
    type: contentTypes[index % contentTypes.length],
    fs: filterMethods[index % filterMethods.length],
    num: 120 + ((index * 73) % 1800),
    createTime: `2026-11-${day} ${hour}:${minute}:00`,
    status: index % 4 === 0 ? publishStatuses[1] : publishStatuses[0]
  }
})

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * 模拟分页查询接口（支持条件过滤与字段排序）
 */
export const mockFetchSearchList = async (params = {}, sorter = {}) => {
  await sleep(MOCK_DELAY_MS)

  const { current = 1, pageSize = 10, no, name, type, fs, status, num } = params

  let filtered = searchListStore.filter((item) => {
    if (no && !item.no.toLowerCase().includes(String(no).toLowerCase())) return false
    if (name && !item.name.toLowerCase().includes(String(name).toLowerCase())) return false
    if (type && item.type !== type) return false
    if (fs && item.fs !== fs) return false
    if (status && item.status !== status) return false
    if (num !== undefined && num !== '' && Number(item.num) < Number(num)) return false
    return true
  })

  if (sorter?.field && sorter?.order) {
    const factor = sorter.order === 'ascend' ? 1 : -1
    filtered = [...filtered].sort((a, b) => {
      const valA = a[sorter.field]
      const valB = b[sorter.field]
      if (typeof valA === 'number' && typeof valB === 'number') {
        return (valA - valB) * factor
      }
      return String(valA).localeCompare(String(valB)) * factor
    })
  }

  const start = (current - 1) * pageSize
  const data = filtered.slice(start, start + pageSize)

  return {
    data,
    total: filtered.length,
    success: true
  }
}

/**
 * 模拟切换单条集合上线/下线状态
 */
export const mockToggleSearchItemStatus = async (no) => {
  await sleep(120)
  searchListStore = searchListStore.map((item) => {
    if (item.no !== no) return item
    const nextStatus =
      item.status === PublishStatusEnum.ONLINE
        ? PublishStatusEnum.OFFLINE
        : PublishStatusEnum.ONLINE
    return { ...item, status: nextStatus }
  })
}

/**
 * 模拟删除单条或批量集合记录
 */
export const mockDeleteSearchItems = async (nos = []) => {
  await sleep(150)
  const removeSet = new Set(nos)
  searchListStore = searchListStore.filter((item) => !removeSet.has(item.no))
}

/**
 * 模拟新增一条集合记录
 */
export const mockCreateSearchItem = async () => {
  await sleep(150)
  const randomId = Math.floor(2000 + Math.random() * 8000)
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const createTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`

  searchListStore = [
    {
      no: `COL-${randomId}`,
      name: `${COLLECTION_NAMES[randomId % COLLECTION_NAMES.length]} #${randomId}`,
      type: contentTypes[randomId % contentTypes.length],
      fs: filterMethods[randomId % filterMethods.length],
      num: Math.floor(100 + Math.random() * 1500),
      createTime,
      status: PublishStatusEnum.ONLINE
    },
    ...searchListStore
  ]
}

// =========================================================================
// 轮询与高级工具栏表格（polling-table）模拟数据源
// =========================================================================

let deployTaskStore = [
  {
    id: 'JOB-901',
    service: 'gateway-api-prod',
    branch: 'release/v2.4.0',
    priority: 'high',
    owner: 'Ealien',
    progress: 45,
    durationSec: 68,
    status: 'running',
    updatedAt: '2026-12-01 14:20:10',
    log: '[Step 2/4] Building container image sha256:8fa29c... pushing to registry...'
  },
  {
    id: 'JOB-902',
    service: 'payment-core',
    branch: 'hotfix/timeout-retry',
    priority: 'high',
    owner: 'Nuomi',
    progress: 72,
    durationSec: 112,
    status: 'running',
    updatedAt: '2026-12-01 14:18:05',
    log: '[Step 3/4] Rolling update k8s deployment (3/4 pods ready)...'
  },
  {
    id: 'JOB-903',
    service: 'admin-portal-web',
    branch: 'main',
    priority: 'medium',
    owner: 'Alice',
    progress: 100,
    durationSec: 42,
    status: 'success',
    updatedAt: '2026-12-01 14:10:33',
    log: '[Step 4/4] CDN cache invalidated, health check 200 OK.'
  },
  {
    id: 'JOB-904',
    service: 'search-indexer',
    branch: 'feat/vector-rank',
    priority: 'low',
    owner: 'Bob',
    progress: 64,
    durationSec: 95,
    status: 'failed',
    updatedAt: '2026-12-01 13:55:19',
    log: '[Error] Readiness probe failed: connection refused on port 9200.'
  },
  {
    id: 'JOB-905',
    service: 'notification-worker',
    branch: 'chore/deps-upgrade',
    priority: 'low',
    owner: 'Charlie',
    progress: 15,
    durationSec: 19,
    status: 'running',
    updatedAt: '2026-12-01 14:25:00',
    log: '[Step 1/4] Fetching remote git submodules and installing pnpm workspace...'
  },
  {
    id: 'JOB-906',
    service: 'order-settlement',
    branch: 'release/v1.9.2',
    priority: 'medium',
    owner: 'Ealien',
    progress: 0,
    durationSec: 0,
    status: 'pending',
    updatedAt: '2026-12-01 14:26:40',
    log: '[Queue] Waiting for available runner node in pool-cn-east...'
  }
]

/**
 * 模拟发布流水线查询（每次请求自动推进 running 任务的进度，便于直观演示 polling 轮询）
 */
export const mockFetchDeployTasks = async (params = {}) => {
  await sleep(180)

  // 每次轮询推进执行中任务的进度
  deployTaskStore = deployTaskStore.map((task) => {
    if (task.status !== 'running') return task
    const nextProgress = Math.min(100, task.progress + Math.floor(6 + Math.random() * 14))
    return {
      ...task,
      progress: nextProgress,
      durationSec: task.durationSec + 3,
      status: nextProgress >= 100 ? 'success' : 'running',
      log:
        nextProgress >= 100
          ? '[Step 4/4] Deployment completed, all pods healthy.'
          : task.log
    }
  })

  const { statusTab, keyword } = params

  const filtered = deployTaskStore.filter((item) => {
    if (statusTab && statusTab !== 'all' && item.status !== statusTab) return false
    if (keyword) {
      const kw = String(keyword).toLowerCase()
      return (
        item.service.toLowerCase().includes(kw) ||
        item.id.toLowerCase().includes(kw) ||
        item.owner.toLowerCase().includes(kw)
      )
    }
    return true
  })

  return {
    data: filtered,
    total: filtered.length,
    success: true
  }
}

/**
 * 重置模拟任务进度，方便反复体验轮询推进效果
 */
export const mockResetDeployTasks = () => {
  deployTaskStore = deployTaskStore.map((item, idx) =>
    idx % 2 === 0 ? { ...item, status: 'running', progress: 20 + idx * 10 } : item
  )
}

// =========================================================================
// 轻量筛选与分组表头表格（light-table）模拟数据源
// =========================================================================

const PERFORMANCE_RECORDS = Array.from({ length: 24 }, (_, idx) => {
  const departments = ['研发中心', '产品中心', '体验设计部', '增长运营部']
  const day = String((idx % 25) + 1).padStart(2, '0')
  const q3Revenue = 50000 + idx * 13500
  const q4Revenue = 62000 + idx * 15800

  return {
    empNo: `EMP-${2001 + idx}`,
    memberName: ['周杰', '林夏', '陈默', '苏晴', '顾言', '沈佳'][idx % 6] + (idx + 1),
    department: departments[idx % departments.length],
    q3Revenue,
    q4Revenue,
    completionRate: Math.min(100, 62 + ((idx * 9) % 42)),
    joinDate: `2026-11-${day}`,
    status: idx % 5 === 0 ? '已下线' : '已上线'
  }
})

export const mockFetchLightTable = async (params = {}) => {
  await sleep(180)
  const { current = 1, pageSize = 10, department, status, startDate, endDate, keyword } = params

  const filtered = PERFORMANCE_RECORDS.filter((row) => {
    if (department && row.department !== department) return false
    if (status && row.status !== status) return false
    if (keyword && !row.memberName.includes(keyword) && !row.empNo.includes(keyword)) return false
    if (startDate && row.joinDate < startDate) return false
    if (endDate && row.joinDate > endDate) return false
    return true
  })

  const start = (current - 1) * pageSize
  return {
    data: filtered.slice(start, start + pageSize),
    total: filtered.length,
    success: true
  }
}

// =========================================================================
// 左右联动主从表（split-table）模拟数据源
// =========================================================================

export const MOCK_HOST_NODES = [
  { ip: '10.168.1.101', name: '华东网关节点-01', cpu: 38, mem: 62, status: 'success' },
  { ip: '10.168.1.102', name: '华东网关节点-02', cpu: 74, mem: 81, status: 'running' },
  { ip: '10.168.2.201', name: '支付核心集群-01', cpu: 26, mem: 49, status: 'success' },
  { ip: '10.168.2.202', name: '搜索计算集群-03', cpu: 91, mem: 88, status: 'failed' },
  { ip: '10.168.3.105', name: '消息队列节点-01', cpu: 15, mem: 34, status: 'pending' }
]

export const mockFetchHostLogs = async (params = {}) => {
  await sleep(160)
  const { hostIp = MOCK_HOST_NODES[0].ip, current = 1, pageSize = 8, keyword } = params

  const allLogs = Array.from({ length: 18 }, (_, idx) => ({
    logId: `${hostIp.split('.').pop()}-${String(1001 + idx)}`,
    hostIp,
    service: ['nginx-ingress', 'auth-service', 'order-api', 'redis-proxy'][idx % 4],
    latencyMs: 12 + ((idx * 19 + Number(hostIp.split('.').pop())) % 240),
    status: idx % 6 === 0 ? 'failed' : idx % 4 === 0 ? 'running' : 'success',
    timestamp: `2026-12-01 15:${String((idx * 3) % 60).padStart(2, '0')}:18`
  })).filter((row) => {
    if (!keyword) return true
    const kw = String(keyword).toLowerCase()
    return row.service.toLowerCase().includes(kw) || row.logId.toLowerCase().includes(kw)
  })

  const start = (current - 1) * pageSize
  return {
    data: allLogs.slice(start, start + pageSize),
    total: allLogs.length,
    success: true
  }
}

// =========================================================================
// 嵌套子表格（nested-table）模拟数据源
// =========================================================================

export const MOCK_RELEASE_ORDERS = [
  {
    releaseId: 'REL-2026-001',
    appName: '电商主站 Web',
    version: 'v3.8.0',
    owner: 'Ealien',
    status: 'success',
    createdAt: '2026-12-01 10:15:00',
    subTasks: [
      { taskId: 'SUB-01', stage: '代码静态扫描', progress: 100, duration: '18s', status: 'success' },
      { taskId: 'SUB-02', stage: 'Vite 8 生产构建', progress: 100, duration: '12s', status: 'success' },
      { taskId: 'SUB-03', stage: 'CDN 灰度发布', progress: 100, duration: '24s', status: 'success' }
    ]
  },
  {
    releaseId: 'REL-2026-002',
    appName: '资金结算中台',
    version: 'v2.4.3',
    owner: 'Nuomi',
    status: 'running',
    createdAt: '2026-12-01 13:40:00',
    subTasks: [
      { taskId: 'SUB-04', stage: '单元测试回归', progress: 100, duration: '45s', status: 'success' },
      { taskId: 'SUB-05', stage: 'K8s 蓝绿切换', progress: 65, duration: '52s', status: 'running' },
      { taskId: 'SUB-06', stage: '链路健康拨测', progress: 0, duration: '0s', status: 'pending' }
    ]
  },
  {
    releaseId: 'REL-2026-003',
    appName: '智能推荐引擎',
    version: 'v1.12.1',
    owner: 'Alice',
    status: 'failed',
    createdAt: '2026-12-01 14:10:00',
    subTasks: [
      { taskId: 'SUB-07', stage: '模型权重校验', progress: 100, duration: '31s', status: 'success' },
      { taskId: 'SUB-08', stage: 'GPU 节点拉起', progress: 40, duration: '88s', status: 'failed' }
    ]
  }
]

// =========================================================================
// 手动触发与防抖表格（manual-table）模拟数据源
// =========================================================================

export const mockFetchAuditLogs = async (params = {}) => {
  await sleep(220)
  const { current = 1, pageSize = 8, department, keyword } = params

  const records = Array.from({ length: 22 }, (_, idx) => ({
    auditId: `AUD-${5001 + idx}`,
    operator: ['Ealien', 'Nuomi', 'Alice', 'Bob'][idx % 4],
    department: ['研发中心', '产品中心', '体验设计部', '增长运营部'][idx % 4],
    action: ['更新权限策略', '导出用户报表', '发布生产配置', '回滚版本镜像'][idx % 4],
    ip: `192.168.10.${20 + idx}`,
    createdAt: `2026-12-01 11:${String((idx * 2) % 60).padStart(2, '0')}:09`
  })).filter((item) => {
    if (department && item.department !== department) return false
    if (keyword) {
      const kw = String(keyword).toLowerCase()
      return (
        item.operator.toLowerCase().includes(kw) ||
        item.action.toLowerCase().includes(kw) ||
        item.auditId.toLowerCase().includes(kw)
      )
    }
    return true
  })

  const start = (current - 1) * pageSize
  return {
    data: records.slice(start, start + pageSize),
    total: records.length,
    success: true
  }
}
