<script setup>
  import { DepartmentEnum, PriorityEnum, TaskStatusEnum } from '@/utils/enum.js'

  const demoRows = [
    {
      id: 'VT-01',
      avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=Ealien',
      cover: 'https://p3-armor.byteimg.com/tos-cn-i-49unhts6dw/581b17753093199839f2e327e726b157.svg~tplv-49unhts6dw-image.image',
      code: 'PRO_TABLE_V2',
      department: DepartmentEnum.TECH,
      priority: PriorityEnum.HIGH,
      status: TaskStatusEnum.SUCCESS,
      amount: 128940.5,
      rate: 96.4,
      progress: 100,
      date: '2026-12-01',
      dateTime: '2026-12-01 15:20:30',
      remark: ''
    },
    {
      id: 'VT-02',
      avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=Nuomi',
      cover: 'https://p3-armor.byteimg.com/tos-cn-i-49unhts6dw/77721e365eb2ab786c889682cbc721c1.svg~tplv-49unhts6dw-image.image',
      code: 'ENUM_PLUS_3',
      department: DepartmentEnum.PRODUCT,
      priority: PriorityEnum.MEDIUM,
      status: TaskStatusEnum.RUNNING,
      amount: 45200,
      rate: 68.2,
      progress: 68,
      date: '2026-11-28',
      dateTime: '2026-11-28 09:45:12',
      remark: '支持点击右侧图标一键复制'
    },
    {
      id: 'VT-03',
      avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=Alice',
      cover: 'https://p3-armor.byteimg.com/tos-cn-i-49unhts6dw/ea8b09190046da0ea7e070d83c5d1731.svg~tplv-49unhts6dw-image.image',
      code: 'VITE_8_ROLLDOWN',
      department: DepartmentEnum.DESIGN,
      priority: PriorityEnum.LOW,
      status: TaskStatusEnum.FAILED,
      amount: 8900.25,
      rate: 25,
      progress: 25,
      date: '2026-11-15',
      dateTime: '2026-11-15 21:08:00',
      remark: null
    }
  ]

  const columns = [
    { title: '序号', dataIndex: 'index', valueType: 'indexBorder', width: 64, fixed: 'left' },
    { title: '头像 (avatar)', dataIndex: 'avatar', valueType: 'avatar', width: 110 },
    { title: '图片 (image)', dataIndex: 'cover', valueType: 'image', width: 110 },
    { title: '代码+复制 (code)', dataIndex: 'code', valueType: 'code', copyable: true, width: 185 },
    { title: '标签 (tag)', dataIndex: 'priority', valueType: 'tag', valueEnum: PriorityEnum, width: 120 },
    { title: '徽标 (valueEnum)', dataIndex: 'status', valueEnum: TaskStatusEnum, width: 135 },
    { title: '金额 (money)', dataIndex: 'amount', valueType: 'money', width: 140 },
    { title: '百分比 (percent)', dataIndex: 'rate', valueType: 'percent', width: 130 },
    { title: '进度条 (progress)', dataIndex: 'progress', valueType: 'progress', width: 170 },
    { title: '日期 (date)', dataIndex: 'date', valueType: 'date', width: 130 },
    { title: '时间 (dateTime)', dataIndex: 'dateTime', valueType: 'dateTime', width: 180 },
    { title: '空值占位 (emptyText)', dataIndex: 'remark', copyable: true, width: 200 }
  ]
</script>

<template>
  <ProTable
    header-title="ValueType 内置渲染全家桶"
    sub-title="开箱即用的声明式列格式化参考"
    tooltip="空单元格自动展示 columnEmptyText（本页自定义为「暂无」）"
    row-key="id"
    column-empty-text="暂无"
    bordered
    :scroll-x="1650"
    :search="false"
    :pagination="false"
    :columns="columns"
    :data-source="demoRows"
  />
</template>
