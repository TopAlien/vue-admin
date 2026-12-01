<script setup>
  import { ref } from 'vue'
  import { Modal, message } from 'ant-design-vue'
  import {
    mockCreateSearchItem,
    mockDeleteSearchItems,
    mockFetchSearchList,
    mockToggleSearchItemStatus
  } from '@/mock/data.js'
  import { ContentTypeEnum, FilterMethodEnum, PublishStatusEnum } from '@/utils/enum.js'

  const tableRef = ref(null)

  const columns = [
    { title: '序号', dataIndex: 'index', valueType: 'indexBorder', width: 64 },
    { title: '集合编号', dataIndex: 'no', search: true, copyable: true, width: 140 },
    { title: '集合名称', dataIndex: 'name', search: true, ellipsis: true },
    { title: '内容体裁', dataIndex: 'type', search: true, valueEnum: ContentTypeEnum, width: 140 },
    { title: '筛选方式', dataIndex: 'fs', search: true, valueEnum: FilterMethodEnum, width: 120 },
    {
      title: '内容量',
      dataIndex: 'num',
      search: true,
      valueType: 'digit',
      sorter: true,
      width: 110,
      fieldProps: { placeholder: '最低内容量' }
    },
    { title: '创建时间', dataIndex: 'createTime', valueType: 'dateTime', sorter: true, width: 180 },
    { title: '状态', dataIndex: 'status', search: true, valueEnum: PublishStatusEnum, width: 100 },
    { title: '操作', dataIndex: 'action', key: 'action', width: 140, fixed: 'right' }
  ]

  const handleCreate = async () => {
    await mockCreateSearchItem()
    message.success('新建集合成功')
    tableRef.value?.reloadAndRest()
  }

  const handleToggleStatus = async (record) => {
    await mockToggleSearchItemStatus(record.no)
    message.success(
      record.status === PublishStatusEnum.ONLINE ? '已下线该集合' : '已重新上线该集合'
    )
    tableRef.value?.reload()
  }

  const handleDelete = (record) => {
    Modal.confirm({
      title: '删除确认',
      content: `确定删除集合「${record.name}」吗？`,
      okText: '确定',
      centered: true,
      async onOk() {
        await mockDeleteSearchItems([record.no])
        message.success('删除成功')
        tableRef.value?.reload()
      }
    })
  }

  const handleBatchDelete = (keys, cleanSelected) => {
    Modal.confirm({
      title: '批量删除确认',
      content: `确定批量删除已选中的 ${keys.length} 条记录吗？`,
      okText: '确定',
      centered: true,
      async onOk() {
        await mockDeleteSearchItems(keys)
        message.success(`已删除 ${keys.length} 条记录`)
        cleanSelected()
        tableRef.value?.reload()
      }
    })
  }
</script>

<template>
  <ProTable
    ref="tableRef"
    header-title="查询表格"
    row-key="no"
    columns-state-key="search-list"
    :columns="columns"
    :request="mockFetchSearchList"
    :row-selection="{}"
  >
    <template #extraR>
      <a-button
        type="primary"
        @click="handleCreate"
      >
        新建
      </a-button>
      <a-button>批量导入</a-button>
      <a-button>导出</a-button>
    </template>

    <template #alertOption="{ selectedRowKeys, onCleanSelected }">
      <a @click="handleBatchDelete(selectedRowKeys, onCleanSelected)">批量删除</a>
    </template>

    <template #headerCell="{ column, title }">
      <template v-if="column.key === 'name'">
        <i class="i-carbon-data-collection inline-block v-sub" />
        {{ title }}
      </template>
    </template>

    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'type'">
        <div class="flex items-center">
          <img
            :src="ContentTypeEnum.raw(record.type)?.icon"
            class="mr6px w16px h16px"
            alt=""
          />
          <span>{{ ContentTypeEnum.label(record.type) }}</span>
        </div>
      </template>

      <template v-if="column.key === 'action'">
        <span>
          <a @click="handleToggleStatus(record)">
            {{ record.status === PublishStatusEnum.ONLINE ? '下线' : '上线' }}
          </a>
          <a-divider type="vertical" />
          <a
            class="text-red-500"
            @click="handleDelete(record)"
          >
            删除
          </a>
        </span>
      </template>
    </template>
  </ProTable>
</template>
