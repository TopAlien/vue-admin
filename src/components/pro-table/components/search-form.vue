<script setup>
  import { computed, ref, watch } from 'vue'
  import dayjs from 'dayjs'

  const props = defineProps({
    /** 可用于搜索的标准化列配置 */
    columns: {
      type: Array,
      default: () => []
    },
    /** 筛选表单布局类型：'query'（栅格查询栏） | 'light'（单行轻量筛选条） */
    filterType: {
      type: String,
      default: 'query'
    },
    /** 默认是否折叠多余筛选项（仅 query 模式生效） */
    defaultCollapsed: {
      type: Boolean,
      default: true
    },
    /** 折叠状态下默认展示的筛选项数量 */
    collapseCount: {
      type: Number,
      default: 3
    },
    /** 查询按钮加载态 */
    loading: {
      type: Boolean,
      default: false
    },
    /** 表单标签宽度 */
    labelWidth: {
      type: [Number, String],
      default: 78
    }
  })

  const emit = defineEmits(['submit', 'reset'])

  const collapsed = ref(props.defaultCollapsed)
  const formState = ref({})

  const getColumnFieldName = (col) => {
    if (col.searchName) return col.searchName
    if (Array.isArray(col.dataIndex)) return col.dataIndex.join('.')
    return col.dataIndex || col.key
  }

  const buildInitialValues = () => {
    const initial = {}
    props.columns.forEach((col) => {
      const field = getColumnFieldName(col)
      if (field) {
        initial[field] = col.initialValue ?? undefined
      }
    })
    return initial
  }

  watch(
    () => props.columns,
    () => {
      const defaults = buildInitialValues()
      Object.keys(defaults).forEach((key) => {
        if (!(key in formState.value)) {
          formState.value[key] = defaults[key]
        }
      })
    },
    { immediate: true }
  )

  const isLightMode = computed(() => props.filterType === 'light')

  const canCollapse = computed(
    () => !isLightMode.value && props.columns.length > props.collapseCount
  )

  const visibleColumns = computed(() => {
    if (!canCollapse.value || !collapsed.value) {
      return props.columns
    }
    return props.columns.slice(0, props.collapseCount)
  })

  const getSelectOptions = (col) => {
    if (col.valueEnum?.items) {
      return col.valueEnum.items
    }
    if (Array.isArray(col.fieldProps?.options)) {
      return col.fieldProps.options
    }
    return []
  }

  const isSelectField = (col) => {
    return col.valueType === 'select' || Boolean(col.valueEnum?.items)
  }

  const normalizeFieldValue = (col, val) => {
    if (dayjs.isDayjs(val)) {
      return col.valueType === 'dateTime' ? val.format('YYYY-MM-DD HH:mm:ss') : val.format('YYYY-MM-DD')
    }
    if (Array.isArray(val) && val.every((item) => dayjs.isDayjs(item))) {
      return val.map((item) =>
        col.valueType === 'dateTime' ? item.format('YYYY-MM-DD HH:mm:ss') : item.format('YYYY-MM-DD')
      )
    }
    return val
  }

  const getCleanedValues = () => {
    const result = {}
    const colMap = new Map(props.columns.map((col) => [getColumnFieldName(col), col]))

    Object.entries(formState.value).forEach(([key, rawVal]) => {
      if (rawVal === undefined || rawVal === null || rawVal === '') return
      if (Array.isArray(rawVal) && !rawVal.length) return

      const col = colMap.get(key)
      const val = col ? normalizeFieldValue(col, rawVal) : rawVal

      // 支持列级 transform 函数（如将日期区间拆分为 startTime / endTime）
      const transformFn = col?.transform || (typeof col?.search === 'object' ? col.search.transform : null)
      if (typeof transformFn === 'function') {
        const transformed = transformFn(val, key)
        if (transformed && typeof transformed === 'object') {
          Object.assign(result, transformed)
          return
        }
      }

      result[key] = val
    })
    return result
  }

  const hasActiveFilter = computed(() => Object.keys(getCleanedValues()).length > 0)

  const handleSubmit = () => {
    emit('submit', getCleanedValues())
  }

  const handleLightChange = () => {
    if (isLightMode.value) {
      handleSubmit()
    }
  }

  const handleReset = () => {
    formState.value = buildInitialValues()
    emit('reset', getCleanedValues())
  }

  const labelStyle = computed(() => ({
    width: typeof props.labelWidth === 'number' ? `${props.labelWidth}px` : props.labelWidth
  }))

  defineExpose({
    getValues: getCleanedValues,
    resetFields: handleReset
  })
</script>

<template>
  <!-- 轻量横向筛选模式（LightFilter） -->
  <div
    v-if="isLightMode"
    class="pro_table_light_filter flex flex-wrap items-center gap-12px mb16px"
  >
    <span class="text-13px text-gray-500 flex items-center gap-4px">
      <i class="i-carbon-filter inline-block" />
      筛选：
    </span>

    <template
      v-for="col in props.columns"
      :key="getColumnFieldName(col)"
    >
      <a-select
        v-if="isSelectField(col)"
        v-model:value="formState[getColumnFieldName(col)]"
        allow-clear
        size="middle"
        class="min-w-140px"
        :placeholder="col.title"
        :options="getSelectOptions(col)"
        v-bind="col.fieldProps"
        @change="handleLightChange"
      />
      <a-range-picker
        v-else-if="col.valueType === 'dateRange'"
        v-model:value="formState[getColumnFieldName(col)]"
        size="middle"
        v-bind="col.fieldProps"
        @change="handleLightChange"
      />
      <a-date-picker
        v-else-if="col.valueType === 'date' || col.valueType === 'dateTime'"
        v-model:value="formState[getColumnFieldName(col)]"
        size="middle"
        :placeholder="col.title"
        v-bind="col.fieldProps"
        @change="handleLightChange"
      />
      <a-input-number
        v-else-if="col.valueType === 'digit' || col.valueType === 'money'"
        v-model:value="formState[getColumnFieldName(col)]"
        size="middle"
        class="w-130px"
        :placeholder="col.title"
        v-bind="col.fieldProps"
        @change="handleLightChange"
      />
      <a-input
        v-else
        v-model:value="formState[getColumnFieldName(col)]"
        allow-clear
        size="middle"
        class="w-160px"
        :placeholder="col.title"
        v-bind="col.fieldProps"
        @press-enter="handleSubmit"
        @change="(e) => !e.target.value && handleLightChange()"
      />
    </template>

    <a-button
      v-if="hasActiveFilter"
      type="link"
      size="small"
      @click="handleReset"
    >
      清空筛选
    </a-button>
  </div>

  <!-- 标准栅格查询表单模式（QueryFilter） -->
  <div
    v-else
    class="pro_table_search"
  >
    <a-form
      :model="formState"
      :label-col="{ style: labelStyle }"
      @finish="handleSubmit"
    >
      <a-row :gutter="[16, 12]">
        <a-col
          v-for="col in visibleColumns"
          :key="getColumnFieldName(col)"
          :xs="24"
          :sm="12"
          :md="8"
          :xl="6"
        >
          <a-form-item
            :label="col.title"
            :name="getColumnFieldName(col)"
            class="!mb0"
          >
            <a-select
              v-if="isSelectField(col)"
              v-model:value="formState[getColumnFieldName(col)]"
              allow-clear
              :placeholder="`请选择${col.title}`"
              :options="getSelectOptions(col)"
              v-bind="col.fieldProps"
            />
            <a-date-picker
              v-else-if="col.valueType === 'date' || col.valueType === 'dateTime'"
              v-model:value="formState[getColumnFieldName(col)]"
              class="w-full"
              :show-time="col.valueType === 'dateTime'"
              :placeholder="`请选择${col.title}`"
              v-bind="col.fieldProps"
            />
            <a-range-picker
              v-else-if="col.valueType === 'dateRange'"
              v-model:value="formState[getColumnFieldName(col)]"
              class="w-full"
              v-bind="col.fieldProps"
            />
            <a-input-number
              v-else-if="col.valueType === 'digit' || col.valueType === 'money'"
              v-model:value="formState[getColumnFieldName(col)]"
              class="w-full"
              :placeholder="`请输入${col.title}`"
              v-bind="col.fieldProps"
            />
            <a-input
              v-else
              v-model:value="formState[getColumnFieldName(col)]"
              allow-clear
              :placeholder="`请输入${col.title}`"
              v-bind="col.fieldProps"
              @press-enter="handleSubmit"
            />
          </a-form-item>
        </a-col>

        <a-col
          :xs="24"
          :sm="12"
          :md="8"
          :xl="6"
          class="flex items-center justify-end ml-auto"
        >
          <a-space>
            <a-button @click="handleReset">重置</a-button>
            <a-button
              type="primary"
              :loading="loading"
              @click="handleSubmit"
            >
              查询
            </a-button>
            <a
              v-if="canCollapse"
              class="inline-flex items-center gap-4px text-13px select-none"
              @click="collapsed = !collapsed"
            >
              <span>{{ collapsed ? '展开' : '收起' }}</span>
              <i :class="collapsed ? 'i-carbon-chevron-down' : 'i-carbon-chevron-up'" />
            </a>
          </a-space>
        </a-col>
      </a-row>
    </a-form>
  </div>
</template>

<style scoped lang="less">
  .pro_table_search {
    padding-bottom: 16px;
    margin-bottom: 16px;
    border-bottom: 1px solid rgb(229, 230, 235);
  }

  .pro_table_light_filter {
    padding: 10px 14px;
    background-color: #fafafa;
    border: 1px solid #f0f0f0;
    border-radius: 6px;
  }
</style>
