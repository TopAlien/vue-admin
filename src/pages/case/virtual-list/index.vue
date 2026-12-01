<script setup>
  import { computed, ref } from 'vue'
  import { useVirtualList } from '@vueuse/core'
  import { DepartmentEnum, PublishStatusEnum } from '@/utils/enum.js'

  /** 模拟数据总条数：10 万条 */
  const TOTAL_ITEMS = 100000

  const departments = DepartmentEnum.values
  const statuses = PublishStatusEnum.values

  const allItems = Array.from({ length: TOTAL_ITEMS }, (_, idx) => ({
    id: idx + 1,
    code: `REC-${String(idx + 1).padStart(6, '0')}`,
    title: `高频日志流水记录 #${idx + 1}`,
    department: departments[idx % departments.length],
    status: statuses[idx % statuses.length],
    amount: (100 + ((idx * 37) % 9900)).toFixed(2)
  }))

  const keyword = ref('')
  const jumpIndex = ref(50000)

  const filteredList = computed(() => {
    const kw = keyword.value.trim().toLowerCase()
    if (!kw) return allItems
    return allItems.filter(
      (item) =>
        item.code.toLowerCase().includes(kw) ||
        item.title.toLowerCase().includes(kw) ||
        item.department.toLowerCase().includes(kw)
    )
  })

  const { list, containerProps, wrapperProps, scrollTo } = useVirtualList(filteredList, {
    itemHeight: 46,
    overscan: 8
  })

  const handleJump = () => {
    const target = Math.max(0, Math.min(filteredList.value.length - 1, (jumpIndex.value || 1) - 1))
    scrollTo(target)
  }
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-12px mb16px">
    <div class="header_title !mb0">十万级数据虚拟滚动列表（useVirtualList）</div>
    <a-space wrap>
      <a-tag color="blue">总数据：{{ filteredList.length.toLocaleString() }} 条</a-tag>
      <a-tag color="green">当前真实 DOM 节点：{{ list.length }} 行</a-tag>
    </a-space>
  </div>

  <div class="flex flex-wrap items-center justify-between gap-12px mb12px">
    <a-input-search
      v-model:value="keyword"
      allow-clear
      class="max-w-320px"
      placeholder="实时检索 100,000 条数据（编号/名称/部门）"
    />

    <a-space>
      <span class="text-13px text-gray-500">跳转到第</span>
      <a-input-number
        v-model:value="jumpIndex"
        :min="1"
        :max="filteredList.length || 1"
        class="!w-110px"
      />
      <a-button
        type="primary"
        @click="handleJump"
      >
        定位行
      </a-button>
    </a-space>
  </div>

  <div class="border border-gray-200 rounded overflow-hidden">
    <div class="grid grid-cols-12 px-16px py-10px bg-gray-50 border-b border-gray-200 text-13px font-600 text-gray-600">
      <div class="col-span-2">行号 / 编号</div>
      <div class="col-span-4">记录名称</div>
      <div class="col-span-2">所属部门</div>
      <div class="col-span-2">金额 (¥)</div>
      <div class="col-span-2">状态</div>
    </div>

    <div
      v-bind="containerProps"
      class="h-520px overflow-y-auto"
    >
      <div v-bind="wrapperProps">
        <div
          v-for="{ data, index } in list"
          :key="data.id"
          class="grid grid-cols-12 items-center px-16px border-b border-gray-100 hover:bg-blue-50/40 text-13px"
          style="height: 46px"
        >
          <div class="col-span-2 font-mono text-gray-500">#{{ index + 1 }} · {{ data.code }}</div>
          <div class="col-span-4 text-gray-800 truncate pr-8px">{{ data.title }}</div>
          <div class="col-span-2">
            <a-tag :color="DepartmentEnum.raw(data.department)?.color">
              {{ DepartmentEnum.label(data.department) }}
            </a-tag>
          </div>
          <div class="col-span-2 font-mono">¥{{ data.amount }}</div>
          <div class="col-span-2">
            <a-badge
              :color="PublishStatusEnum.raw(data.status)?.color"
              :text="PublishStatusEnum.label(data.status)"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
