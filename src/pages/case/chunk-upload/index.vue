<script setup>
  import { computed, ref } from 'vue'
  import { message } from 'ant-design-vue'
  import { ChunkStatusEnum } from '@/utils/enum.js'

  /** 单个分片大小：512KB */
  const CHUNK_SIZE_BYTES = 512 * 1024

  const maxConcurrency = ref(3)
  const fileInfo = ref(null)
  const fileHash = ref('')
  const hashing = ref(false)
  const isUploading = ref(false)
  const isPaused = ref(false)
  const chunks = ref([])
  const uploadedHashSet = ref(new Set())

  const completedCount = computed(
    () => chunks.value.filter((item) => item.status === ChunkStatusEnum.SUCCESS).length
  )

  const totalPercent = computed(() =>
    chunks.value.length ? Math.round((completedCount.value / chunks.value.length) * 100) : 0
  )

  const computeSha256 = async (file) => {
    const buffer = await file.arrayBuffer()
    const digest = await crypto.subtle.digest('SHA-256', buffer)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }

  const prepareFile = async (file) => {
    isUploading.value = false
    isPaused.value = false
    fileInfo.value = { name: file.name, size: file.size }
    hashing.value = true

    const hash = await computeSha256(file)
    fileHash.value = hash
    hashing.value = false

    const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE_BYTES))
    const isInstantHit = uploadedHashSet.value.has(hash)

    chunks.value = Array.from({ length: totalChunks }, (_, idx) => ({
      index: idx,
      size: Math.min(CHUNK_SIZE_BYTES, file.size - idx * CHUNK_SIZE_BYTES),
      status: isInstantHit ? ChunkStatusEnum.SUCCESS : ChunkStatusEnum.PENDING
    }))

    if (isInstantHit) {
      message.success('检测到服务端已存在相同文件哈希，触发极速秒传！')
    }
  }

  const handleBeforeUpload = (file) => {
    prepareFile(file)
    return false
  }

  const handleGenerateMockFile = () => {
    const mockSize = 12 * 1024 * 1024
    const buffer = new Uint8Array(mockSize)
    buffer[0] = 0x56
    buffer[1] = 0x55
    const mockFile = new File([buffer], 'demo-release-package-12MB.zip', {
      type: 'application/zip'
    })
    prepareFile(mockFile)
  }

  const uploadSingleChunk = async (chunk) => {
    chunk.status = ChunkStatusEnum.UPLOADING
    await new Promise((resolve) => setTimeout(resolve, 180 + Math.random() * 320))
    // 10% 概率模拟弱网分片失败，方便演示失败重试
    if (Math.random() < 0.1) {
      chunk.status = ChunkStatusEnum.ERROR
      return
    }
    chunk.status = ChunkStatusEnum.SUCCESS
  }

  const startUpload = async () => {
    if (!chunks.value.length) {
      message.warning('请先选择文件或生成模拟大文件')
      return
    }

    isUploading.value = true
    isPaused.value = false

    const pendingQueue = chunks.value.filter(
      (item) => item.status === ChunkStatusEnum.PENDING || item.status === ChunkStatusEnum.ERROR
    )

    let cursor = 0
    const runWorker = async () => {
      while (cursor < pendingQueue.length && !isPaused.value) {
        const currentChunk = pendingQueue[cursor++]
        await uploadSingleChunk(currentChunk)
      }
    }

    const workers = Array.from({ length: maxConcurrency.value }, () => runWorker())
    await Promise.all(workers)

    isUploading.value = false

    if (completedCount.value === chunks.value.length) {
      uploadedHashSet.value.add(fileHash.value)
      message.success('全部分片上传并合并完成！再次上传同一文件将触发秒传')
    } else if (!isPaused.value) {
      message.warning('部分分片上传失败，点击「继续 / 重试失败分片」即可断点续传')
    }
  }

  const handlePause = () => {
    isPaused.value = true
    isUploading.value = false
    message.info('已暂停上传，保留已完成分片进度')
  }
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-12px mb16px">
    <div class="header_title !mb0">大文件分片上传 · 断点续传 · 秒传</div>
    <a-space wrap>
      <span class="text-13px text-gray-500">最大并发数：</span>
      <a-input-number
        v-model:value="maxConcurrency"
        :min="1"
        :max="6"
        size="small"
        class="!w-70px"
      />
      <a-button @click="handleGenerateMockFile">生成 12MB 模拟文件</a-button>
      <a-upload
        :show-upload-list="false"
        :before-upload="handleBeforeUpload"
      >
        <a-button type="primary">选择本地文件</a-button>
      </a-upload>
    </a-space>
  </div>

  <a-card
    size="small"
    class="!mb16px"
  >
    <div class="flex flex-wrap items-center justify-between gap-12px mb12px">
      <div class="text-13px">
        <div>
          <strong>当前文件：</strong>{{ fileInfo ? fileInfo.name : '未选择' }}
          <span
            v-if="fileInfo"
            class="text-gray-400 ml8px"
          >
            ({{ (fileInfo.size / 1024 / 1024).toFixed(2) }} MB · 共 {{ chunks.length }} 片)
          </span>
        </div>
        <div class="mt4px text-gray-500 font-mono text-12px">
          SHA-256：{{ hashing ? '正在计算文件指纹...' : fileHash || '-' }}
        </div>
      </div>

      <a-space>
        <a-button
          type="primary"
          :disabled="!chunks.length || isUploading || totalPercent === 100"
          @click="startUpload"
        >
          {{ completedCount > 0 ? '继续 / 重试失败分片' : '开始分片上传' }}
        </a-button>
        <a-button
          danger
          :disabled="!isUploading"
          @click="handlePause"
        >
          暂停上传
        </a-button>
      </a-space>
    </div>

    <a-progress
      :percent="totalPercent"
      :status="totalPercent === 100 ? 'success' : 'active'"
    />
  </a-card>

  <!-- 分片状态可视化网格 -->
  <a-card
    size="small"
    title="分片上传状态矩阵"
  >
    <template #extra>
      <a-space size="middle">
        <span
          v-for="item in ChunkStatusEnum.items"
          :key="item.value"
          class="inline-flex items-center gap-4px text-12px text-gray-600"
        >
          <span
            class="inline-block w-10px h-10px rounded-sm"
            :style="{ backgroundColor: item.raw.color }"
          />
          {{ item.label }}
        </span>
      </a-space>
    </template>

    <div
      v-if="chunks.length"
      class="flex flex-wrap gap-6px"
    >
      <a-tooltip
        v-for="chunk in chunks"
        :key="chunk.index"
        :title="`分片 #${chunk.index + 1} · ${ChunkStatusEnum.label(chunk.status)}`"
      >
        <div
          class="w-34px h-28px rounded flex items-center justify-center text-11px font-mono transition-colors"
          :style="{
            backgroundColor: ChunkStatusEnum.raw(chunk.status)?.color,
            color: chunk.status === ChunkStatusEnum.PENDING ? '#6b7280' : '#ffffff'
          }"
        >
          {{ chunk.index + 1 }}
        </div>
      </a-tooltip>
    </div>

    <a-empty
      v-else
      description="点击上方「生成 12MB 模拟文件」或选择本地文件开始体验"
    />
  </a-card>
</template>
