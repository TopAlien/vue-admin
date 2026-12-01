<script setup>
  import { ref } from 'vue'
  import { MOCK_RELEASE_ORDERS } from '@/mock/data.js'
  import { TaskStatusEnum } from '@/utils/enum.js'

  const expandedRowKeys = ref([MOCK_RELEASE_ORDERS[0].releaseId])

  const parentColumns = [
    { title: '发布单号', dataIndex: 'releaseId', valueType: 'code', copyable: true, width: 160 },
    { title: '应用名称', dataIndex: 'appName', width: 160 },
    { title: '目标版本', dataIndex: 'version', valueType: 'tag', width: 110 },
    { title: '负责人', dataIndex: 'owner', width: 110 },
    { title: '发布状态', dataIndex: 'status', valueEnum: TaskStatusEnum, width: 130 },
    { title: '创建时间', dataIndex: 'createdAt', valueType: 'dateTime', width: 180 }
  ]

  const childColumns = [
    { title: '子任务 ID', dataIndex: 'taskId', valueType: 'code', width: 110 },
    { title: '执行阶段', dataIndex: 'stage', width: 180 },
    { title: '执行进度', dataIndex: 'progress', valueType: 'progress', width: 200 },
    { title: '阶段耗时', dataIndex: 'duration', width: 110 },
    { title: '阶段状态', dataIndex: 'status', valueEnum: TaskStatusEnum, width: 120 }
  ]
</script>

<template>
  <ProTable
    v-model:expanded-row-keys="expandedRowKeys"
    header-title="嵌套子表格（Nested ProTable）"
    sub-title="展开主表行查看各阶段子任务"
    tooltip="在 #expandedRowRender 插槽内直接嵌套关闭搜索、工具栏与分页的精简 ProTable"
    row-key="releaseId"
    :search="false"
    :pagination="false"
    :columns="parentColumns"
    :data-source="MOCK_RELEASE_ORDERS"
  >
    <template #expandedRowRender="{ record }">
      <div class="px-12px py-6px bg-gray-50 rounded">
        <ProTable
          row-key="taskId"
          size="small"
          :search="false"
          :options="false"
          :pagination="false"
          :columns="childColumns"
          :data-source="record.subTasks"
        />
      </div>
    </template>
  </ProTable>
</template>
