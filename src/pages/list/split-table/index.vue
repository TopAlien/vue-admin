<script setup>
  import { computed, ref } from 'vue'
  import { MOCK_HOST_NODES, mockFetchHostLogs } from '@/mock/data.js'
  import { TaskStatusEnum } from '@/utils/enum.js'

  const activeIp = ref(MOCK_HOST_NODES[0].ip)

  const activeNode = computed(() => MOCK_HOST_NODES.find((item) => item.ip === activeIp.value))

  const hostColumns = [
    { title: '节点名称', dataIndex: 'name', ellipsis: true },
    { title: '节点 IP', dataIndex: 'ip', valueType: 'code', width: 120 },
    { title: 'CPU', dataIndex: 'cpu', valueType: 'percent', width: 70 },
    { title: '状态', dataIndex: 'status', valueEnum: TaskStatusEnum, width: 95 }
  ]

  const logColumns = [
    { title: '日志 ID', dataIndex: 'logId', valueType: 'code', copyable: true, width: 120 },
    { title: '微服务', dataIndex: 'service', width: 140 },
    {
      title: '响应耗时',
      dataIndex: 'latencyMs',
      width: 110,
      customRender: ({ text }) => `${text} ms`
    },
    { title: '状态', dataIndex: 'status', valueEnum: TaskStatusEnum, width: 110 },
    { title: '采集时间', dataIndex: 'timestamp', valueType: 'dateTime', width: 175 }
  ]

  const handleHostRow = (record) => ({
    onClick: () => {
      activeIp.value = record.ip
    },
    class: record.ip === activeIp.value ? 'active_host_row cursor-pointer' : 'cursor-pointer'
  })
</script>

<template>
  <a-row :gutter="16">
    <!-- 左侧主表：集群节点列表 -->
    <a-col
      :xs="24"
      :lg="10"
    >
      <ProTable
        header-title="集群节点"
        sub-title="点击行切换右侧明细"
        row-key="ip"
        size="small"
        :search="false"
        :options="false"
        :pagination="false"
        :columns="hostColumns"
        :data-source="MOCK_HOST_NODES"
        :custom-row="handleHostRow"
      />
    </a-col>

    <!-- 右侧从表：通过 :params 自动联动重载 -->
    <a-col
      :xs="24"
      :lg="14"
    >
      <ProTable
        :header-title="`节点日志 · ${activeNode?.name || ''}`"
        :sub-title="activeIp"
        tooltip="通过 :params 绑定 activeIp，点击左侧任意节点行时自动重置分页并重新请求"
        row-key="logId"
        :search="false"
        :columns="logColumns"
        :params="{ hostIp: activeIp }"
        :pagination="{ pageSize: 8 }"
        :request="mockFetchHostLogs"
        :options="{
          search: { name: 'keyword', placeholder: '搜索微服务或日志 ID' },
          reload: true,
          density: true,
          setting: true,
          fullScreen: true
        }"
      />
    </a-col>
  </a-row>
</template>

<style scoped lang="less">
  :deep(.active_host_row > td) {
    background-color: #e6f4ff !important;
  }
</style>
