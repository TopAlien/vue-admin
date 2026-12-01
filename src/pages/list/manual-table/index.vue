<script setup>
  import { ref } from 'vue'
  import { message } from 'ant-design-vue'
  import { mockFetchAuditLogs } from '@/mock/data.js'
  import { DepartmentEnum } from '@/utils/enum.js'

  const tableRef = ref(null)
  const selectedDept = ref(undefined)
  const requestCount = ref(0)

  const columns = [
    { title: '序号', dataIndex: 'index', valueType: 'indexBorder', width: 64 },
    { title: '审计编号', dataIndex: 'auditId', valueType: 'code', copyable: true, width: 130 },
    { title: '操作人', dataIndex: 'operator', width: 110 },
    { title: '所属部门', dataIndex: 'department', valueType: 'tag', valueEnum: DepartmentEnum, width: 140 },
    { title: '操作内容', dataIndex: 'action' },
    { title: '来源 IP', dataIndex: 'ip', valueType: 'code', width: 145 },
    { title: '操作时间', dataIndex: 'createdAt', valueType: 'dateTime', width: 180 }
  ]

  const fetchAudit = async (params) => {
    requestCount.value++
    return mockFetchAuditLogs(params)
  }

  const handleManualQuery = () => {
    tableRef.value?.reloadAndRest()
    message.info('已手动触发查询')
  }
</script>

<template>
  <a-alert
    type="warning"
    show-icon
    class="!mb12px"
  >
    <template #message>
      已开启 <code>manual-request</code> 与 <code>debounce-time="300"</code>：页面挂载后不会自动发请求，需点击「手动查询」或切换部门/搜索词后触发。当前累计请求次数：
      <strong>{{ requestCount }}</strong>
    </template>
  </a-alert>

  <ProTable
    ref="tableRef"
    header-title="安全审计日志（手动触发 + 防抖）"
    row-key="auditId"
    manual-request
    :debounce-time="300"
    :search="false"
    :params="{ department: selectedDept }"
    :pagination="{ pageSize: 8 }"
    :columns="columns"
    :request="fetchAudit"
    :options="{
      search: { name: 'keyword', placeholder: '输入操作人/行为回车查询' },
      reload: true,
      density: true,
      setting: true,
      fullScreen: true
    }"
  >
    <template #extraL>
      <a-select
        v-model:value="selectedDept"
        allow-clear
        class="w-150px"
        placeholder="按部门筛选"
        :options="DepartmentEnum.items"
      />
    </template>

    <template #extraR>
      <a-button
        type="primary"
        @click="handleManualQuery"
      >
        手动查询数据
      </a-button>
    </template>

    <template #emptyText>
      <a-empty description="尚未加载数据，请点击右上角「手动查询数据」按钮" />
    </template>
  </ProTable>
</template>
