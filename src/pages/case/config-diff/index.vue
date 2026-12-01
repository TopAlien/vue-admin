<script setup>
  import { computed, ref } from 'vue'
  import { message } from 'ant-design-vue'

  const leftText = ref(
    JSON.stringify(
      {
        service: 'gateway-api',
        version: '2.4.0',
        timeoutMs: 10000,
        rateLimit: { enabled: true, maxQps: 500 },
        features: { canary: false, cache: true }
      },
      null,
      2
    )
  )

  const rightText = ref(
    JSON.stringify(
      {
        service: 'gateway-api',
        version: '2.5.0',
        timeoutMs: 15000,
        rateLimit: { enabled: true, maxQps: 1200 },
        features: { canary: true, cache: true, compression: 'brotli' }
      },
      null,
      2
    )
  )

  /**
   * 基于 LCS 的轻量行级 Diff 计算
   */
  const diffRows = computed(() => {
    const a = leftText.value.split('\n')
    const b = rightText.value.split('\n')
    const m = a.length
    const n = b.length

    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }

    const result = []
    let i = 0
    let j = 0
    while (i < m && j < n) {
      if (a[i] === b[j]) {
        result.push({ type: 'same', leftNo: i + 1, rightNo: j + 1, text: a[i] })
        i++
        j++
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        result.push({ type: 'removed', leftNo: i + 1, rightNo: '', text: a[i] })
        i++
      } else {
        result.push({ type: 'added', leftNo: '', rightNo: j + 1, text: b[j] })
        j++
      }
    }
    while (i < m) {
      result.push({ type: 'removed', leftNo: i + 1, rightNo: '', text: a[i++] })
    }
    while (j < n) {
      result.push({ type: 'added', leftNo: '', rightNo: j + 1, text: b[j++] })
    }
    return result
  })

  const diffStats = computed(() => ({
    added: diffRows.value.filter((r) => r.type === 'added').length,
    removed: diffRows.value.filter((r) => r.type === 'removed').length
  }))

  const handleFormatJson = () => {
    try {
      leftText.value = JSON.stringify(JSON.parse(leftText.value), null, 2)
      rightText.value = JSON.stringify(JSON.parse(rightText.value), null, 2)
      message.success('JSON 格式化完成')
    } catch {
      message.error('当前文本不是合法 JSON，无法自动格式化')
    }
  }
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-12px mb16px">
    <div class="header_title !mb0">配置版本 Diff 对比器</div>
    <a-space>
      <a-tag color="green">+{{ diffStats.added }} 新增行</a-tag>
      <a-tag color="red">-{{ diffStats.removed }} 删除行</a-tag>
      <a-button
        size="small"
        @click="handleFormatJson"
      >
        格式化 JSON
      </a-button>
    </a-space>
  </div>

  <a-row
    :gutter="[12, 12]"
    class="mb16px"
  >
    <a-col
      :xs="24"
      :lg="12"
    >
      <div class="text-12px text-gray-500 mb4px">旧版本配置 (v2.4.0)</div>
      <a-textarea
        v-model:value="leftText"
        :rows="8"
        class="font-mono text-12px"
      />
    </a-col>
    <a-col
      :xs="24"
      :lg="12"
    >
      <div class="text-12px text-gray-500 mb4px">新版本配置 (v2.5.0)</div>
      <a-textarea
        v-model:value="rightText"
        :rows="8"
        class="font-mono text-12px"
      />
    </a-col>
  </a-row>

  <div class="border border-gray-200 rounded overflow-hidden font-mono text-12px">
    <div class="px-12px py-8px bg-gray-50 border-b border-gray-200 font-sans font-500 text-gray-700">
      差异对比结果（Unified Diff）
    </div>
    <div class="max-h-340px overflow-y-auto">
      <div
        v-for="(row, idx) in diffRows"
        :key="idx"
        :class="[
          'flex items-start px-10px py-2px leading-20px whitespace-pre',
          row.type === 'added'
            ? 'bg-green-50 text-green-800'
            : row.type === 'removed'
              ? 'bg-red-50 text-red-800'
              : 'text-gray-700'
        ]"
      >
        <span class="w-36px text-right pr-8px text-gray-400 select-none shrink-0">
          {{ row.leftNo }}
        </span>
        <span class="w-36px text-right pr-8px text-gray-400 select-none shrink-0">
          {{ row.rightNo }}
        </span>
        <span class="w-18px select-none shrink-0 font-bold">
          {{ row.type === 'added' ? '+' : row.type === 'removed' ? '-' : ' ' }}
        </span>
        <span class="flex-1 overflow-x-auto">{{ row.text }}</span>
      </div>
    </div>
  </div>
</template>
