<script setup>
  import { ref } from 'vue'
  import { message } from 'ant-design-vue'
  import { DepartmentEnum, PriorityEnum } from '@/utils/enum.js'

  const currentStep = ref(0)
  const step1Ref = ref(null)
  const step2Ref = ref(null)
  const submitting = ref(false)

  const formData = ref({
    appName: 'vue-admin-gateway',
    version: 'v2.6.0',
    department: DepartmentEnum.TECH,
    priority: PriorityEnum.HIGH,
    description: '升级核心依赖与 ProTable 全家桶能力',
    env: 'prod',
    replicas: 4,
    enableCanary: true,
    canaryRatio: 20,
    approvers: [
      { role: '技术负责人', name: 'Ealien' },
      { role: '测试负责人', name: 'Nuomi' }
    ]
  })

  const stepItems = [
    { title: '基础发布信息', description: '应用与版本说明' },
    { title: '资源配额与审批流', description: '灰度比例与审批人' },
    { title: '确认提交', description: '完成发布单创建' }
  ]

  const addApprover = () => {
    formData.value.approvers.push({ role: '', name: '' })
  }

  const removeApprover = (index) => {
    formData.value.approvers.splice(index, 1)
  }

  const handleNext = async () => {
    if (currentStep.value === 0) {
      try {
        await step1Ref.value.validate()
        currentStep.value = 1
      } catch {
        // 表单校验未通过
      }
      return
    }

    if (currentStep.value === 1) {
      try {
        await step2Ref.value.validate()
        submitting.value = true
        await new Promise((resolve) => setTimeout(resolve, 400))
        submitting.value = false
        currentStep.value = 2
        message.success('发布审批单提交成功')
      } catch {
        submitting.value = false
      }
    }
  }

  const handleRestart = () => {
    currentStep.value = 0
  }
</script>

<template>
  <div class="header_title">分步审批表单（StepsForm）</div>

  <div class="max-w-760px mx-auto py-16px">
    <a-steps
      :current="currentStep"
      :items="stepItems"
      class="!mb32px"
    />

    <!-- 第 1 步 -->
    <a-form
      v-if="currentStep === 0"
      ref="step1Ref"
      :model="formData"
      :label-col="{ span: 5 }"
      :wrapper-col="{ span: 16 }"
    >
      <a-form-item
        label="应用名称"
        name="appName"
        :rules="[{ required: true, message: '请输入应用名称' }]"
      >
        <a-input v-model:value="formData.appName" />
      </a-form-item>

      <a-form-item
        label="发布版本号"
        name="version"
        :rules="[{ required: true, message: '请输入版本号' }]"
      >
        <a-input v-model:value="formData.version" />
      </a-form-item>

      <a-form-item
        label="所属部门"
        name="department"
        :rules="[{ required: true, message: '请选择所属部门' }]"
      >
        <a-select
          v-model:value="formData.department"
          :options="DepartmentEnum.items"
        />
      </a-form-item>

      <a-form-item
        label="优先级"
        name="priority"
      >
        <a-radio-group
          v-model:value="formData.priority"
          :options="PriorityEnum.items"
        />
      </a-form-item>

      <a-form-item
        label="变更说明"
        name="description"
        :rules="[{ required: true, message: '请填写变更说明' }]"
      >
        <a-textarea
          v-model:value="formData.description"
          :rows="3"
        />
      </a-form-item>

      <a-form-item :wrapper-col="{ offset: 5, span: 16 }">
        <a-button
          type="primary"
          @click="handleNext"
        >
          下一步
        </a-button>
      </a-form-item>
    </a-form>

    <!-- 第 2 步 -->
    <a-form
      v-else-if="currentStep === 1"
      ref="step2Ref"
      :model="formData"
      :label-col="{ span: 5 }"
      :wrapper-col="{ span: 16 }"
    >
      <a-form-item
        label="目标环境"
        name="env"
      >
        <a-segmented
          v-model:value="formData.env"
          :options="[
            { label: '开发环境 (dev)', value: 'dev' },
            { label: '预发环境 (staging)', value: 'staging' },
            { label: '生产环境 (prod)', value: 'prod' }
          ]"
        />
      </a-form-item>

      <a-form-item
        label="副本实例数"
        name="replicas"
      >
        <a-input-number
          v-model:value="formData.replicas"
          :min="1"
          :max="32"
        />
      </a-form-item>

      <a-form-item
        label="开启灰度发布"
        name="enableCanary"
      >
        <a-switch v-model:checked="formData.enableCanary" />
      </a-form-item>

      <a-form-item
        v-if="formData.enableCanary"
        label="灰度流量比例"
        name="canaryRatio"
      >
        <a-slider
          v-model:value="formData.canaryRatio"
          :marks="{ 10: '10%', 30: '30%', 50: '50%', 100: '100%' }"
        />
      </a-form-item>

      <a-form-item label="审批节点">
        <div
          v-for="(item, idx) in formData.approvers"
          :key="idx"
          class="flex items-center gap-8px mb8px"
        >
          <a-input
            v-model:value="item.role"
            placeholder="角色（如安全审计）"
          />
          <a-input
            v-model:value="item.name"
            placeholder="审批人姓名"
          />
          <a-button
            v-if="formData.approvers.length > 1"
            type="text"
            danger
            @click="removeApprover(idx)"
          >
            删除
          </a-button>
        </div>
        <a-button
          type="dashed"
          block
          @click="addApprover"
        >
          + 添加审批节点
        </a-button>
      </a-form-item>

      <a-form-item :wrapper-col="{ offset: 5, span: 16 }">
        <a-space>
          <a-button @click="currentStep = 0">上一步</a-button>
          <a-button
            type="primary"
            :loading="submitting"
            @click="handleNext"
          >
            确认并提交
          </a-button>
        </a-space>
      </a-form-item>
    </a-form>

    <!-- 第 3 步 -->
    <a-result
      v-else
      status="success"
      title="发布审批单已提交"
      :sub-title="`应用 ${formData.appName} (${formData.version}) 已进入 ${formData.env} 环境审批队列，共 ${formData.approvers.length} 个审批节点。`"
    >
      <template #extra>
        <a-button
          type="primary"
          @click="handleRestart"
        >
          再创建一单
        </a-button>
      </template>
    </a-result>
  </div>
</template>
