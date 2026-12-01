<script setup>
  import { computed, ref } from 'vue'
  import { message } from 'ant-design-vue'
  import { mockFetchDeployTasks, mockResetDeployTasks } from '@/mock/data.js'
  import { PriorityEnum, TaskStatusEnum } from '@/utils/enum.js'

  /** 轮询间隔（毫秒） */
  const POLLING_INTERVAL_MS = 2500

  const tableRef = ref(null)
  const pollingInterval = ref(POLLING_INTERVAL_MS)
  const activeTab = ref('all')

  const isPolling = computed(() => pollingInterval.value > 0)

  const togglePolling = () => {
    pollingInterval.value = isPolling.value ? 0 : POLLING_INTERVAL_MS
    message.info(isPolling.value ? '已开启 2.5s 自动轮询' : '已暂停自动轮询')
  }

  const handleResetProgress = () => {
    mockResetDeployTasks()
    pollingInterval.value = POLLING_INTERVAL_MS
    tableRef.value?.reload()
    message.success('已重置部分任务为执行中，可观察自动轮询推进效果')
  }

  const menuItems = [
    { key: 'all', label: '全部任务' },
    { key: TaskStatusEnum.RUNNING, label: TaskStatusEnum.label(TaskStatusEnum.RUNNING) },
    { key: TaskStatusEnum.SUCCESS, label: TaskStatusEnum.label(TaskStatusEnum.SUCCESS) },
    { key: TaskStatusEnum.FAILED, label: TaskStatusEnum.label(TaskStatusEnum.FAILED) }
  ]

  const columns = [
    { title: '任务 ID', dataIndex: 'id', valueType: 'code', width: 110 },
    { title: '微服务名称', dataIndex: 'service', copyable: true, width: 180 },
    { title: '发布分支', dataIndex: 'branch', valueType: 'code', width: 170 },
    { title: '优先级', dataIndex: 'priority', valueType: 'tag', valueEnum: PriorityEnum, width: 110 },
    { title: '触发人', dataIndex: 'owner', width: 100 },
    { title: '部署进度', dataIndex: 'progress', valueType: 'progress', width: 180 },
    {
      title: '耗时(秒)',
      dataIndex: 'durationSec',
      width: 100,
      customRender: ({ text }) => `${text}s`
    },
    { title: '状态', dataIndex: 'status', valueEnum: TaskStatusEnum, width: 120 },
    { title: '最近更新', dataIndex: 'updatedAt', valueType: 'dateTime', width: 175 }
  ]
</script>

<template>
  <ProTable
    ref="tableRef"
    header-title="发布流水线监控"
    tooltip="开启轮询后每 2.5 秒自动请求最新部署进度，无需手动刷新；点击行左侧加号可查看容器构建日志"
    row-key="id"
    :search="false"
    :pagination="false"
    :polling="pollingInterval"
    :columns="columns"
    :request="mockFetchDeployTasks"
    :toolbar="{
      menu: {
        items: menuItems,
        activeKey: activeTab,
        paramName: 'statusTab',
        onChange: (key) => (activeTab = key)
      }
    }"
    :options="{
      search: { name: 'keyword', placeholder: '搜索服务名 / ID / 触发人' },
      reload: true,
      density: true,
      setting: true,
      fullScreen: true
    }"
  >
    <template #extraR>
      <a-button @click="handleResetProgress">模拟重新发布</a-button>
      <a-button
        :type="isPolling ? 'primary' : 'default'"
        :danger="isPolling"
        @click="togglePolling"
      >
        <template #icon>
          <i
            :class="[
              isPolling ? 'i-carbon-pause-outline' : 'i-carbon-play-outline',
              'inline-block v-sub mr4px'
            ]"
          />
        </template>
        {{ isPolling ? '停止轮询 (2.5s)' : '开启轮询' }}
      </a-button>
    </template>

    <!-- 可展开行：查看流水线实时日志 -->
    <template #expandedRowRender="{ record }">
      <div class="text-12px font-mono bg-gray-900 text-green-400 px-12px py-8px rounded">
        <span class="text-gray-400 mr-8px">[{{ record.service }}]</span>
        <span>{{ record.log }}</span>
      </div>
    </template>

    <!-- 底部汇总栏：统计总耗时与完成率 -->
    <template #summary="{ pageData }">
      <a-table-summary fixed>
        <a-table-summary-row class="bg-gray-50 font-500">
          <a-table-summary-cell :index="0" />
          <a-table-summary-cell
            :index="1"
            :col-span="4"
          >
            当前列表汇总（共 {{ pageData.length }} 个任务）
          </a-table-summary-cell>
          <a-table-summary-cell
            :index="5"
            :col-span="2"
          >
            平均进度：
            {{
              pageData.length
                ? Math.round(
                    pageData.reduce((acc, cur) => acc + (Number(cur.progress) || 0), 0) /
                      pageData.length
                  )
                : 0
            }}%
          </a-table-summary-cell>
          <a-table-summary-cell
            :index="7"
            :col-span="3"
          >
            累计耗时：{{ pageData.reduce((acc, cur) => acc + (Number(cur.durationSec) || 0), 0) }}s
          </a-table-summary-cell>
        </a-table-summary-row>
      </a-table-summary>
    </template>
  </ProTable>
</template>
