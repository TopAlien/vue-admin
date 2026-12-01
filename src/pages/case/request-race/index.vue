<script setup>
  import { ref } from 'vue'
  import { RequestTaskStatusEnum } from '@/utils/enum.js'

  // =========================================================================
  // 演示 1：AbortController 请求竞态取消
  // =========================================================================

  const activeCategory = ref('hot')
  const raceResult = ref('点击上方不同分类快速切换，观察旧慢请求如何被自动取消')
  const raceLoading = ref(false)
  const raceLogs = ref([])
  let currentController = null

  const categories = [
    { key: 'hot', label: '热门推荐（慢 1800ms）', delay: 1800 },
    { key: 'latest', label: '最新发布（中 900ms）', delay: 900 },
    { key: 'selected', label: '精选专栏（快 300ms）', delay: 300 }
  ]

  const mockAbortableRequest = (category, signal) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        resolve(`【${category.label}】数据加载完成 (${new Date().toLocaleTimeString()})`)
      }, category.delay)

      signal.addEventListener('abort', () => {
        clearTimeout(timer)
        reject(new DOMException('Request aborted', 'AbortError'))
      })
    })

  const handleSwitchCategory = async (category) => {
    activeCategory.value = category.key

    if (currentController) {
      currentController.abort()
    }
    currentController = new AbortController()
    raceLoading.value = true
    raceLogs.value.unshift({
      time: new Date().toLocaleTimeString(),
      text: `发起请求：${category.label}`,
      type: 'info'
    })

    try {
      const res = await mockAbortableRequest(category, currentController.signal)
      raceResult.value = res
      raceLoading.value = false
      raceLogs.value.unshift({
        time: new Date().toLocaleTimeString(),
        text: `响应采纳：${category.label}`,
        type: 'success'
      })
    } catch (err) {
      if (err?.name === 'AbortError') {
        raceLogs.value.unshift({
          time: new Date().toLocaleTimeString(),
          text: `自动取消过期请求：${category.label}`,
          type: 'warning'
        })
      }
    }
  }

  // =========================================================================
  // 演示 2：并发限流请求池（Concurrency Pool）
  // =========================================================================

  const concurrencyLimit = ref(3)
  const poolRunning = ref(false)
  const tasks = ref(
    Array.from({ length: 12 }, (_, idx) => ({
      id: idx + 1,
      name: `同步报表接口 #${idx + 1}`,
      costMs: 400 + ((idx * 210) % 900),
      status: RequestTaskStatusEnum.WAITING
    }))
  )

  const runConcurrencyPool = async () => {
    poolRunning.value = true
    tasks.value.forEach((t) => (t.status = RequestTaskStatusEnum.WAITING))

    let cursor = 0
    const worker = async () => {
      while (cursor < tasks.value.length) {
        const task = tasks.value[cursor++]
        task.status = RequestTaskStatusEnum.RUNNING
        await new Promise((resolve) => setTimeout(resolve, task.costMs))
        task.status = RequestTaskStatusEnum.SUCCESS
      }
    }

    await Promise.all(Array.from({ length: concurrencyLimit.value }, () => worker()))
    poolRunning.value = false
  }
</script>

<template>
  <div class="header_title">请求竞态取消（AbortController）与并发池限流</div>

  <a-row :gutter="[16, 16]">
    <!-- 左：竞态取消 -->
    <a-col
      :xs="24"
      :lg="12"
    >
      <a-card
        title="1. 高频切换竞态取消演示"
        size="small"
      >
        <p class="text-13px text-gray-500">
          先点击「热门推荐（1800ms）」，再立即点击「精选专栏（300ms）」，旧慢请求会被自动
          <code>abort()</code>，不会覆盖最新结果。
        </p>

        <a-space
          wrap
          class="mb12px"
        >
          <a-button
            v-for="cat in categories"
            :key="cat.key"
            :type="activeCategory === cat.key ? 'primary' : 'default'"
            @click="handleSwitchCategory(cat)"
          >
            {{ cat.label }}
          </a-button>
        </a-space>

        <a-spin :spinning="raceLoading">
          <a-alert
            type="success"
            :message="raceResult"
            class="!mb12px"
          />
        </a-spin>

        <div class="max-h-240px overflow-y-auto bg-gray-50 p10px rounded text-12px font-mono flex flex-col gap-4px">
          <div
            v-for="(log, idx) in raceLogs"
            :key="idx"
            :class="
              log.type === 'warning'
                ? 'text-orange-500'
                : log.type === 'success'
                  ? 'text-green-600'
                  : 'text-gray-600'
            "
          >
            [{{ log.time }}] {{ log.text }}
          </div>
          <span
            v-if="!raceLogs.length"
            class="text-gray-400"
          >
            暂无请求日志...
          </span>
        </div>
      </a-card>
    </a-col>

    <!-- 右：并发限流队列 -->
    <a-col
      :xs="24"
      :lg="12"
    >
      <a-card
        title="2. 批量任务并发池限流"
        size="small"
      >
        <template #extra>
          <a-space>
            <span class="text-12px text-gray-500">并发上限</span>
            <a-input-number
              v-model:value="concurrencyLimit"
              :min="1"
              :max="6"
              size="small"
              class="!w-60px"
            />
            <a-button
              type="primary"
              size="small"
              :loading="poolRunning"
              @click="runConcurrencyPool"
            >
              启动 12 个并发任务
            </a-button>
          </a-space>
        </template>

        <div class="grid grid-cols-2 gap-8px">
          <div
            v-for="task in tasks"
            :key="task.id"
            class="flex items-center justify-between p8px rounded border border-gray-100 bg-gray-50/60 text-12px"
          >
            <span>{{ task.name }}</span>
            <a-badge
              :status="RequestTaskStatusEnum.raw(task.status)?.color"
              :text="RequestTaskStatusEnum.label(task.status)"
            />
          </div>
        </div>
      </a-card>
    </a-col>
  </a-row>
</template>
