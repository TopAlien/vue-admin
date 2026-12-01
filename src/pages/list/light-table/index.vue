<script setup>
  import { ref } from 'vue'
  import { mockFetchLightTable } from '@/mock/data.js'
  import { DepartmentEnum, PublishStatusEnum } from '@/utils/enum.js'

  const lastQuerySnapshot = ref({})

  const columns = [
    {
      title: '工号',
      dataIndex: 'empNo',
      valueType: 'code',
      width: 120,
      fixed: 'left'
    },
    {
      title: '成员姓名',
      dataIndex: 'memberName',
      search: true,
      width: 130,
      fixed: 'left',
      searchName: 'keyword',
      fieldProps: { placeholder: '搜索姓名 / 工号' }
    },
    {
      title: '所属部门',
      dataIndex: 'department',
      search: true,
      valueType: 'tag',
      valueEnum: DepartmentEnum,
      width: 140
    },
    {
      title: '下半年业绩明细（分组表头）',
      key: 'halfYearGroup',
      children: [
        {
          title: 'Q3 营收额',
          dataIndex: 'q3Revenue',
          valueType: 'money',
          width: 150
        },
        {
          title: 'Q4 营收额',
          dataIndex: 'q4Revenue',
          valueType: 'money',
          width: 150
        },
        {
          title: '下半年合计（postData 计算）',
          dataIndex: 'totalRevenue',
          valueType: 'money',
          width: 210
        }
      ]
    },
    {
      title: '目标达成率',
      dataIndex: 'completionRate',
      valueType: 'progress',
      width: 180
    },
    {
      title: '统计日期',
      dataIndex: 'joinDate',
      valueType: 'dateRange',
      search: true,
      width: 140,
      // 搜索时将日期区间数组拆分为后端约定的 startDate / endDate 字段
      transform: (val) => ({
        startDate: val[0],
        endDate: val[1]
      }),
      // 表格单元格展示单日文本
      customRender: ({ text }) => text
    },
    {
      title: '在岗状态',
      dataIndex: 'status',
      search: true,
      valueEnum: PublishStatusEnum,
      width: 120,
      fixed: 'right'
    }
  ]

  const beforeSearchSubmit = (params) => {
    const cleaned = { ...params }
    if (cleaned.keyword) {
      cleaned.keyword = String(cleaned.keyword).trim()
    }
    lastQuerySnapshot.value = cleaned
    return cleaned
  }

  const postData = (list) => {
    return list.map((item) => ({
      ...item,
      totalRevenue: (Number(item.q3Revenue) || 0) + (Number(item.q4Revenue) || 0)
    }))
  }
</script>

<template>
  <a-alert
    type="info"
    show-icon
    class="!mb12px"
  >
    <template #message>
      <span>
        当前请求参数快照（演示 LightFilter + 日期区间 <code>transform</code> +
        <code>beforeSearchSubmit</code>）：
      </span>
      <code class="ml8px text-12px bg-white px6px py2px rounded border border-blue-200">
        {{ JSON.stringify(lastQuerySnapshot) }}
      </code>
    </template>
  </a-alert>

  <ProTable
    header-title="轻量筛选与多级表头报表"
    sub-title="支持列设置左右固定列并持久化"
    tooltip="可在右上角【列设置】中点击图钉图标动态固定/取消固定任意列，刷新页面自动恢复"
    row-key="empNo"
    columns-state-key="light-group-table"
    bordered
    auto-scroll
    :scroll-x="1340"
    :search="{ filterType: 'light' }"
    :columns="columns"
    :request="mockFetchLightTable"
    :before-search-submit="beforeSearchSubmit"
    :post-data="postData"
  />
</template>
