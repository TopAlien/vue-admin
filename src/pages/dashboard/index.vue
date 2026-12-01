<script setup>
  import { onMounted, onUnmounted, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'
  import { useEventListener } from '@vueuse/core'
  import echarts from '@/lib/echarts.js'
  import useUserInfoStore from '@/store/user-info.js'

  const router = useRouter()
  const userInfoStore = useUserInfoStore()

  // =========================================================================
  // 新手漫游引导（Tour）
  // =========================================================================

  const kpiRef = ref(null)
  const chartCardRef = ref(null)
  const quickEntryRef = ref(null)
  const tourOpen = ref(false)

  const tourSteps = [
    {
      title: '核心指标总览',
      description: '实时掌握系统流量、营收、构建任务与服务健康度变化趋势。',
      target: () => kpiRef.value
    },
    {
      title: '业务趋势分析',
      description: '基于 ECharts 6 按需引入的折柱联动图表，支持时间维度切换与自适应缩放。',
      target: () => chartCardRef.value
    },
    {
      title: '高频案例快捷入口',
      description: '一键直达 ProTable 全家桶、文件预览、大文件分片上传、高级表单与可视化大屏。',
      target: () => quickEntryRef.value
    }
  ]

  // =========================================================================
  // KPI 卡片与快捷入口
  // =========================================================================

  const kpiCards = [
    {
      title: '今日活跃访问 (UV)',
      value: '18,426',
      trend: '+14.8%',
      positive: true,
      icon: 'i-carbon-user-multiple',
      bg: '#eff6ff',
      color: '#2563eb'
    },
    {
      title: '本月累计营收',
      value: '¥ 684,920',
      trend: '+22.3%',
      positive: true,
      icon: 'i-carbon-currency',
      bg: '#f0fdf4',
      color: '#16a34a'
    },
    {
      title: '运行中流水线',
      value: '24',
      trend: '-3.2%',
      positive: false,
      icon: 'i-carbon-activity',
      bg: '#fff7ed',
      color: '#ea580c'
    },
    {
      title: '接口可用率 SLA',
      value: '99.96%',
      trend: '+0.04%',
      positive: true,
      icon: 'i-carbon-cloud-monitoring',
      bg: '#faf5ff',
      color: '#9333ea'
    }
  ]

  const quickEntries = [
    { title: 'ProTable 查询表格', desc: '全功能声明式表格', path: '/list/search', icon: 'i-carbon-list', color: '#2563eb' },
    { title: '行内编辑表格', desc: '单行/多行实时编辑', path: '/list/editable', icon: 'i-carbon-rocket', color: '#7c3aed' },
    { title: '文件预览器', desc: 'PDF / Office / 代码', path: '/plugin/file-viewer', icon: 'i-carbon-document-view', color: '#0891b2' },
    { title: '分片断点续传', desc: 'SHA-256 秒传与并发', path: '/case/chunk-upload', icon: 'i-carbon-cloud-upload', color: '#16a34a' },
    { title: '十万级虚拟列表', desc: '丝滑渲染 100k 行', path: '/case/virtual-list', icon: 'i-carbon-flash', color: '#ea580c' },
    { title: '分步审批表单', desc: '多步骤校验与结果页', path: '/form/step', icon: 'i-carbon-task-complete', color: '#db2777' }
  ]

  const activities = [
    { time: '10 分钟前', content: '升级 Vite 8 + Rolldown 构建引擎，生产打包提速至 1.2s', color: 'green' },
    { time: '35 分钟前', content: '接入 @open-file-viewer/vue 实现 PDF / Office / 压缩包纯前端预览', color: 'blue' },
    { time: '1 小时前', content: 'ProTable 补齐行内编辑、轮询监控、LightFilter 与列固定持久化', color: 'blue' },
    { time: '2 小时前', content: '全局集成 Cmd/Ctrl + K 命令面板与多页签 KeepAlive 缓存', color: 'gray' }
  ]

  // =========================================================================
  // 折柱联动趋势图表
  // =========================================================================

  const chartRange = ref('week')
  const trendChartRef = ref(null)
  let chartInstance = null

  const chartDatasets = {
    week: {
      labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      revenue: [68, 82, 91, 76, 118, 134, 115],
      visits: [2100, 2680, 3120, 2890, 3960, 4420, 3850]
    },
    month: {
      labels: ['第 1 周', '第 2 周', '第 3 周', '第 4 周'],
      revenue: [320, 410, 386, 512],
      visits: [12400, 15800, 14900, 19200]
    }
  }

  const renderTrendChart = () => {
    if (!chartInstance) return
    const current = chartDatasets[chartRange.value]
    chartInstance.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['营收（千元）', '访问量（UV）'], bottom: 0 },
      grid: { left: 48, right: 56, top: 24, bottom: 40 },
      xAxis: { type: 'category', data: current.labels },
      yAxis: [
        { type: 'value', name: '千元' },
        { type: 'value', name: 'UV', splitLine: { show: false } }
      ],
      series: [
        {
          name: '营收（千元）',
          type: 'bar',
          barMaxWidth: 32,
          itemStyle: { borderRadius: [4, 4, 0, 0] },
          data: current.revenue
        },
        {
          name: '访问量（UV）',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          data: current.visits
        }
      ]
    })
  }

  onMounted(() => {
    chartInstance = echarts.init(trendChartRef.value, 'walden')
    renderTrendChart()
  })

  watch(chartRange, renderTrendChart)

  useEventListener(window, 'resize', () => {
    chartInstance?.resize()
  })

  onUnmounted(() => {
    chartInstance?.dispose()
    chartInstance = null
  })
</script>

<template>
  <!-- 顶部欢迎栏 -->
  <div class="flex flex-wrap items-center justify-between gap-12px mb16px pb16px border-b border-gray-100">
    <div>
      <h2 class="text-20px font-600 text-gray-800 m0">
        早安，{{ userInfoStore.userInfo?.name || 'Admin' }}，欢迎回到工作台
      </h2>
      <p class="text-13px text-gray-500 mt4px mb0">
        Vue 3.5 + Vite 8 + Ant Design Vue 4 + Pinia 4 + UnoCSS 66 · 按下
        <kbd class="px-4px py-1px bg-gray-100 rounded border border-gray-300 text-12px">⌘K</kbd>
        快速搜索任意菜单
      </p>
    </div>

    <a-space>
      <a-button @click="tourOpen = true">
        <template #icon>
          <i class="i-carbon-compass inline-block v-sub mr4px" />
        </template>
        功能漫游引导
      </a-button>
      <a-button
        type="primary"
        @click="router.push('/list/search')"
      >
        体验 ProTable
      </a-button>
    </a-space>
  </div>

  <!-- KPI 指标卡 -->
  <div ref="kpiRef">
    <a-row
      :gutter="[16, 16]"
      class="mb16px"
    >
      <a-col
        v-for="item in kpiCards"
        :key="item.title"
        :xs="24"
        :sm="12"
        :xl="6"
      >
        <a-card
          size="small"
          class="hover:shadow-md transition-shadow"
        >
          <div class="flex items-center justify-between">
            <div>
              <div class="text-13px text-gray-500">{{ item.title }}</div>
              <div class="text-24px font-600 text-gray-800 my6px">{{ item.value }}</div>
              <div class="text-12px">
                <span :class="item.positive ? 'text-green-600' : 'text-red-500'">
                  {{ item.trend }}
                </span>
                <span class="text-gray-400 ml4px">较上周</span>
              </div>
            </div>
            <div
              class="w-46px h-46px rounded-lg flex items-center justify-center"
              :style="{ backgroundColor: item.bg, color: item.color }"
            >
              <i :class="[item.icon, 'text-22px block']" />
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>
  </div>

  <!-- 图表 + 快捷入口与动态 -->
  <a-row :gutter="[16, 16]">
    <a-col
      :xs="24"
      :lg="15"
    >
      <div ref="chartCardRef">
        <a-card
          title="营收与流量趋势分析"
          size="small"
        >
          <template #extra>
            <a-radio-group
              v-model:value="chartRange"
              size="small"
            >
              <a-radio-button value="week">本周</a-radio-button>
              <a-radio-button value="month">本月</a-radio-button>
            </a-radio-group>
          </template>
          <div
            ref="trendChartRef"
            class="h320px w-full"
          />
        </a-card>
      </div>
    </a-col>

    <a-col
      :xs="24"
      :lg="9"
    >
      <div ref="quickEntryRef">
        <a-card
          title="高频案例快捷入口"
          size="small"
          class="!mb16px"
        >
          <div class="grid grid-cols-2 gap-10px">
            <div
              v-for="entry in quickEntries"
              :key="entry.path"
              class="p10px rounded border border-gray-100 hover:border-blue-300 hover:bg-blue-50/40 cursor-pointer transition-all"
              @click="router.push(entry.path)"
            >
              <div class="flex items-center gap-6px font-500 text-13px text-gray-800">
                <i
                  :class="[entry.icon, 'text-16px']"
                  :style="{ color: entry.color }"
                />
                <span>{{ entry.title }}</span>
              </div>
              <div class="text-12px text-gray-400 mt4px">{{ entry.desc }}</div>
            </div>
          </div>
        </a-card>
      </div>

      <a-card
        title="近期工程迭代动态"
        size="small"
      >
        <a-timeline class="!mt8px">
          <a-timeline-item
            v-for="(act, idx) in activities"
            :key="idx"
            :color="act.color"
          >
            <div class="text-13px text-gray-700">{{ act.content }}</div>
            <div class="text-12px text-gray-400 mt2px">{{ act.time }}</div>
          </a-timeline-item>
        </a-timeline>
      </a-card>
    </a-col>
  </a-row>

  <a-tour
    :open="tourOpen"
    :steps="tourSteps"
    @close="tourOpen = false"
    @finish="tourOpen = false"
  />
</template>
