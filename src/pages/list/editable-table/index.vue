<script setup>
  import { nextTick, ref } from 'vue'
  import { message } from 'ant-design-vue'
  import { DepartmentEnum, EditableModeEnum, EnableStatusEnum } from '@/utils/enum.js'

  const tableRef = ref(null)
  const editMode = ref(EditableModeEnum.SINGLE)

  const dataSource = ref([
    {
      id: 'PRJ-101',
      projectName: '统一网关鉴权升级',
      department: DepartmentEnum.TECH,
      budget: 128000,
      progress: 85,
      status: EnableStatusEnum.ENABLED
    },
    {
      id: 'PRJ-102',
      projectName: '设计系统组件库 2.0',
      department: DepartmentEnum.DESIGN,
      budget: 64000,
      progress: 60,
      status: EnableStatusEnum.ENABLED
    },
    {
      id: 'PRJ-103',
      projectName: '会员增长裂变中台',
      department: DepartmentEnum.OPERATION,
      budget: 95000,
      progress: 35,
      status: EnableStatusEnum.DISABLED
    },
    {
      id: 'PRJ-104',
      projectName: '智能客服知识库重构',
      department: DepartmentEnum.PRODUCT,
      budget: 152000,
      progress: 92,
      status: EnableStatusEnum.ENABLED
    }
  ])

  const columns = [
    {
      title: '项目编号',
      dataIndex: 'id',
      valueType: 'code',
      editable: false,
      width: 120
    },
    {
      title: '项目名称',
      dataIndex: 'projectName',
      width: 220,
      fieldProps: { placeholder: '请输入项目名称' }
    },
    {
      title: '所属部门',
      dataIndex: 'department',
      valueType: 'tag',
      valueEnum: DepartmentEnum,
      width: 150
    },
    {
      title: '立项预算',
      dataIndex: 'budget',
      valueType: 'money',
      width: 150,
      fieldProps: { min: 0, step: 1000 }
    },
    {
      title: '当前进度',
      dataIndex: 'progress',
      valueType: 'progress',
      width: 170,
      fieldProps: { min: 0, max: 100 }
    },
    {
      title: '状态',
      dataIndex: 'status',
      valueEnum: EnableStatusEnum,
      width: 120
    },
    {
      title: '操作',
      dataIndex: 'option',
      valueType: 'option',
      width: 130,
      fixed: 'right'
    }
  ]

  const handleAddRow = async () => {
    const newId = `PRJ-${Math.floor(200 + Math.random() * 799)}`
    const newRow = {
      id: newId,
      projectName: '新建立项项目',
      department: DepartmentEnum.TECH,
      budget: 50000,
      progress: 0,
      status: EnableStatusEnum.ENABLED
    }
    dataSource.value = [...dataSource.value, newRow]
    await nextTick()
    tableRef.value?.startEditable(newId, newRow)
  }

  const handleSaveRow = async (rowKey, editedRow) => {
    if (!editedRow.projectName?.trim()) {
      message.error('项目名称不能为空')
      throw new Error('Validation failed')
    }
    message.success(`已保存「${editedRow.projectName}」`)
  }

  const handleDeleteRow = async (rowKey, originRow) => {
    message.success(`已删除「${originRow?.projectName || rowKey}」`)
  }
</script>

<template>
  <ProTable
    ref="tableRef"
    v-model:data-source="dataSource"
    header-title="行内可编辑表格（EditableProTable）"
    sub-title="支持单行/多行实时编辑与自动匹配输入控件"
    tooltip="列配置 valueEnum 自动渲染下拉框，money/progress 自动渲染数字框，editable: false 锁定只读列"
    row-key="id"
    :search="false"
    :pagination="false"
    :columns="columns"
    :editable="{
      type: editMode,
      onSave: handleSaveRow,
      onDelete: handleDeleteRow
    }"
  >
    <template #extraL>
      <a-radio-group
        v-model:value="editMode"
        size="small"
        button-style="solid"
      >
        <a-radio-button
          v-for="item in EditableModeEnum.items"
          :key="item.value"
          :value="item.value"
        >
          {{ item.label }}
        </a-radio-button>
      </a-radio-group>
    </template>

    <template #extraR>
      <a-button
        type="primary"
        @click="handleAddRow"
      >
        + 新增一行
      </a-button>
    </template>
  </ProTable>

  <a-button
    type="dashed"
    block
    class="mt12px"
    @click="handleAddRow"
  >
    + 在底部添加一行数据并进入编辑态
  </a-button>

  <a-card
    size="small"
    title="实时受控数据源（v-model:data-source）预览"
    class="!mt16px"
  >
    <pre class="text-12px bg-gray-50 p12px rounded overflow-auto max-h-220px m0">{{
      JSON.stringify(dataSource, null, 2)
    }}</pre>
  </a-card>
</template>
