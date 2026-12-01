<script setup>
  import { message, Modal } from 'ant-design-vue'
  import RoleFormModal from './components/role-form-modal.vue'
  import useFetch from '@/hooks/use-fetch/index.js'
  import { useModal } from '@/hooks/use-modal/index.js'
  import { API_USER } from '@/service/user/index.js'
  import { EnableStatusEnum } from '@/utils/enum.js'

  const columns = [
    { title: 'ID', dataIndex: 'id' },
    { title: '角色名称', dataIndex: 'name' },
    { title: '权限覆盖率', dataIndex: 'cover' },
    { title: '角色状态', dataIndex: 'status', valueEnum: EnableStatusEnum },
    { title: '操作', dataIndex: 'action', key: 'action', width: '90px' }
  ]

  const { data, isFetching, execute } = useFetch(API_USER.roleList).json()

  const handleStatus = (record) => {
    const nextAction =
      record.status === EnableStatusEnum.ENABLED
        ? EnableStatusEnum.label(EnableStatusEnum.DISABLED)
        : EnableStatusEnum.label(EnableStatusEnum.ENABLED)

    Modal.confirm({
      title: '提示',
      content: `此操作将${nextAction}此角色，是否继续？`,
      okText: '确定',
      centered: true,
      onOk() {
        message.success(`${nextAction}成功`)
      }
    })
  }

  const modal = useModal({ title: '用户角色', width: '750px' })
  const handleRoleModal = (record) => {
    modal.open(RoleFormModal, {
      initForm: record,
      ok() {
        execute()
      }
    })
  }
</script>

<template>
  <ProTable
    header-title="角色管理"
    :columns="columns"
    :data-source="data"
    :loading="isFetching"
    @reload="execute"
  >
    <template #extraR>
      <a-button
        type="primary"
        @click="handleRoleModal"
      >
        新增角色
      </a-button>
    </template>

    <template #bodyCell="{ column, record }">
      <template v-if="column.dataIndex === 'action'">
        <span>
          <a @click="handleStatus(record)">
            {{
              record.status === EnableStatusEnum.ENABLED
                ? EnableStatusEnum.label(EnableStatusEnum.DISABLED)
                : EnableStatusEnum.label(EnableStatusEnum.ENABLED)
            }}
          </a>
          <a-divider type="vertical" />
          <a @click="handleRoleModal(record)">编辑</a>
        </span>
      </template>
    </template>
  </ProTable>
</template>
