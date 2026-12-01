<script setup>
  import { computed, onMounted, ref } from 'vue'
  import { useEventListener } from '@vueuse/core'
  import { isObject } from 'lodash-es'
  import { setTableColumn, getScrollHeight } from '@/utils/table.js'

  const slots = defineSlots()

  const props = defineProps({
    pagination: {
      type: [Object, Boolean],
      default: () => ({
        total: 0,
        current: 1,
        pageSize: 10
      })
    },
    columns: {
      type: Array,
      default: () => []
    },
    // 存在时开启区域滚动，同一个页面多表格时设置可避免计算错误
    scrollAreaKey: {
      type: String,
      default: ''
    },
    scrollX: {
      type: Number
    },
    extraBottom: {
      type: Number,
      default: 80
    }
  })

  const columns = computed(() => setTableColumn(props.columns))

  const tableSlotNames = computed(() =>
    Object.keys(slots).filter((key) => key !== 'extraL' && key !== 'extraR')
  )

  const scrollHeight = ref()
  const updateScrollHeight = () => {
    if (props.scrollAreaKey) {
      scrollHeight.value = getScrollHeight(`.${props.scrollAreaKey} .ant-table-tbody`, props.extraBottom)
    }
  }

  onMounted(updateScrollHeight)
  useEventListener(window, 'resize', updateScrollHeight)
</script>

<template>
  <div
    v-if="slots.extraL || slots.extraR"
    class="flex justify-between mb16px"
  >
    <a-space>
      <slot name="extraL"><span></span></slot>
    </a-space>
    <a-space>
      <slot name="extraR"><span></span></slot>
    </a-space>
  </div>

  <a-table
    v-bind="$attrs"
    :class="['overflow-auto', props.scrollAreaKey]"
    size="middle"
    :pagination="
      isObject(pagination)
        ? {
            showQuickJumper: true,
            total: props.pagination.total,
            current: props.pagination.current,
            pageSize: props.pagination.pageSize,
            showTotal: (total) => `共计 ${total} 条`
          }
        : false
    "
    :columns="columns"
    :scroll="{
      y: scrollHeight,
      x: scrollX
    }"
  >
    <template
      v-for="key in tableSlotNames"
      :key="key"
      v-slot:[key]="slotProps"
    >
      <slot
        :name="key"
        v-bind="slotProps"
      />
    </template>
  </a-table>
</template>
