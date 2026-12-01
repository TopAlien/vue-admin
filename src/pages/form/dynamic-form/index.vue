<script setup>
  import { computed, ref, watch } from 'vue'
  import { onBeforeRouteLeave } from 'vue-router'
  import { Modal, message } from 'ant-design-vue'
  import { DepartmentEnum } from '@/utils/enum.js'

  /** 草稿自动暂存键 */
  const DRAFT_STORAGE_KEY = 'vue_admin_dynamic_form_draft'

  const createDefaultForm = () => ({
    title: '',
    department: DepartmentEnum.TECH,
    notifyMode: 'webhook',
    webhookUrl: '',
    emailList: '',
    items: [{ name: '云服务器 ECS', spec: '4C8G', count: 2, unitPrice: 380 }]
  })

  const loadDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY)
      return raw ? JSON.parse(raw) : createDefaultForm()
    } catch {
      return createDefaultForm()
    }
  }

  const formRef = ref(null)
  const formState = ref(loadDraft())
  const isDirty = ref(false)
  const lastSavedAt = ref('')

  watch(
    formState,
    (val) => {
      isDirty.value = true
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(val))
      lastSavedAt.value = new Date().toLocaleTimeString()
    },
    { deep: true }
  )

  const totalCost = computed(() =>
    formState.value.items.reduce(
      (sum, item) => sum + (Number(item.count) || 0) * (Number(item.unitPrice) || 0),
      0
    )
  )

  const addItem = () => {
    formState.value.items.push({ name: '', spec: '', count: 1, unitPrice: 100 })
  }

  const removeItem = (index) => {
    formState.value.items.splice(index, 1)
  }

  const handleSubmit = async () => {
    try {
      await formRef.value.validate()
      localStorage.removeItem(DRAFT_STORAGE_KEY)
      isDirty.value = false
      message.success(`提交成功！采购总预算 ¥${totalCost.value.toLocaleString()}`)
    } catch {
      // 校验未通过
    }
  }

  const handleClearDraft = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY)
    formState.value = createDefaultForm()
    isDirty.value = false
    lastSavedAt.value = ''
    message.info('已清空本地草稿')
  }

  // 路由离开拦截：表单存在未提交修改时二次确认
  onBeforeRouteLeave(
    () =>
      new Promise((resolve) => {
        if (!isDirty.value) {
          resolve(true)
          return
        }
        Modal.confirm({
          title: '离开页面提醒',
          content: '当前表单存在未提交的修改（已自动暂存草稿），确定离开当前页面吗？',
          okText: '确认离开',
          cancelText: '继续编辑',
          onOk: () => resolve(true),
          onCancel: () => resolve(false)
        })
      })
  )
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-12px mb16px">
    <div class="header_title !mb0">动态联动与防丢失表单</div>
    <a-space>
      <a-tag
        v-if="lastSavedAt"
        color="green"
      >
        草稿已自动暂存 ({{ lastSavedAt }})
      </a-tag>
      <a-tag
        v-if="isDirty"
        color="orange"
      >
        存在未提交变更（切换路由将触发拦截）
      </a-tag>
      <a-button
        size="small"
        @click="handleClearDraft"
      >
        清空草稿
      </a-button>
    </a-space>
  </div>

  <a-form
    ref="formRef"
    :model="formState"
    layout="vertical"
    class="max-w-880px"
  >
    <a-row :gutter="16">
      <a-col
        :xs="24"
        :md="12"
      >
        <a-form-item
          label="申请单标题"
          name="title"
          :rules="[{ required: true, message: '请输入申请单标题' }]"
        >
          <a-input
            v-model:value="formState.title"
            placeholder="例如：Q4 生产集群扩容申请"
          />
        </a-form-item>
      </a-col>
      <a-col
        :xs="24"
        :md="12"
      >
        <a-form-item
          label="申请部门"
          name="department"
        >
          <a-select
            v-model:value="formState.department"
            :options="DepartmentEnum.items"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-row :gutter="16">
      <a-col
        :xs="24"
        :md="8"
      >
        <a-form-item
          label="告警通知方式（联动切换）"
          name="notifyMode"
        >
          <a-radio-group v-model:value="formState.notifyMode">
            <a-radio value="webhook">Webhook 机器人</a-radio>
            <a-radio value="email">邮件抄送</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-col>
      <a-col
        :xs="24"
        :md="16"
      >
        <a-form-item
          v-if="formState.notifyMode === 'webhook'"
          label="Webhook 回调地址"
          name="webhookUrl"
          :rules="[{ required: true, message: '请输入 Webhook URL' }]"
        >
          <a-input
            v-model:value="formState.webhookUrl"
            placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/..."
          />
        </a-form-item>
        <a-form-item
          v-else
          label="抄送邮箱列表"
          name="emailList"
          :rules="[{ required: true, message: '请输入抄送邮箱' }]"
        >
          <a-input
            v-model:value="formState.emailList"
            placeholder="ops@company.com, lead@company.com"
          />
        </a-form-item>
      </a-col>
    </a-row>

    <a-divider orientation="left">资源采购明细（动态增减 + 自动汇总）</a-divider>

    <div
      v-for="(item, index) in formState.items"
      :key="index"
      class="flex flex-wrap items-center gap-10px mb10px p10px bg-gray-50 rounded"
    >
      <a-input
        v-model:value="item.name"
        class="!w-200px"
        placeholder="资源名称"
      />
      <a-input
        v-model:value="item.spec"
        class="!w-140px"
        placeholder="规格型号"
      />
      <a-input-number
        v-model:value="item.count"
        :min="1"
        addon-before="数量"
        class="!w-130px"
      />
      <a-input-number
        v-model:value="item.unitPrice"
        :min="0"
        addon-before="¥"
        class="!w-140px"
      />
      <span class="text-13px text-gray-600 font-500 min-w-100px">
        小计：¥{{ ((item.count || 0) * (item.unitPrice || 0)).toLocaleString() }}
      </span>
      <a-button
        v-if="formState.items.length > 1"
        type="text"
        danger
        @click="removeItem(index)"
      >
        移除
      </a-button>
    </div>

    <a-button
      type="dashed"
      block
      class="!mb16px"
      @click="addItem"
    >
      + 添加明细项
    </a-button>

    <div class="flex items-center justify-between pt12px border-t border-gray-100">
      <div class="text-16px font-600 text-gray-800">
        合计预算：<span class="text-blue-600">¥ {{ totalCost.toLocaleString() }}</span>
      </div>
      <a-button
        type="primary"
        size="large"
        @click="handleSubmit"
      >
        提交申请单
      </a-button>
    </div>
  </a-form>
</template>
