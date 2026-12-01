<script setup>
  import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
  import { message } from 'ant-design-vue'

  const quality = ref(0.75)
  const scale = ref(100)
  const rotateDeg = ref(0)
  const outputFormat = ref('image/jpeg')

  const originUrl = ref('')
  const originSize = ref(0)
  const originDim = ref({ w: 0, h: 0 })

  const outputUrl = ref('')
  const outputSize = ref(0)
  const outputDim = ref({ w: 0, h: 0 })

  let loadedImage = null

  const compressionRatio = computed(() => {
    if (!originSize.value || !outputSize.value) return '0%'
    const saved = ((originSize.value - outputSize.value) / originSize.value) * 100
    return `${saved >= 0 ? '-' : '+'}${Math.abs(saved).toFixed(1)}%`
  })

  const formatSize = (bytes) => {
    if (!bytes) return '0 KB'
    return bytes > 1024 * 1024
      ? `${(bytes / 1024 / 1024).toFixed(2)} MB`
      : `${(bytes / 1024).toFixed(1)} KB`
  }

  const processCanvas = () => {
    if (!loadedImage) return

    const ratio = scale.value / 100
    const isSwapped = rotateDeg.value % 180 !== 0
    const drawW = Math.max(1, Math.round(loadedImage.naturalWidth * ratio))
    const drawH = Math.max(1, Math.round(loadedImage.naturalHeight * ratio))

    const canvas = document.createElement('canvas')
    canvas.width = isSwapped ? drawH : drawW
    canvas.height = isSwapped ? drawW : drawH

    const ctx = canvas.getContext('2d')
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.rotate((rotateDeg.value * Math.PI) / 180)
    ctx.drawImage(loadedImage, -drawW / 2, -drawH / 2, drawW, drawH)

    outputDim.value = { w: canvas.width, h: canvas.height }

    canvas.toBlob(
      (blob) => {
        if (!blob) return
        if (outputUrl.value) URL.revokeObjectURL(outputUrl.value)
        outputUrl.value = URL.createObjectURL(blob)
        outputSize.value = blob.size
      },
      outputFormat.value,
      quality.value
    )
  }

  const loadImageFromUrl = async (url, knownSize = 0) => {
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      loadedImage = img
      originDim.value = { w: img.naturalWidth, h: img.naturalHeight }
      processCanvas()
    }
    img.src = url
    originUrl.value = url

    if (knownSize) {
      originSize.value = knownSize
    } else {
      try {
        const res = await fetch(url)
        const blob = await res.blob()
        originSize.value = blob.size
      } catch {
        originSize.value = 0
      }
    }
  }

  const handleBeforeUpload = (file) => {
    const url = URL.createObjectURL(file)
    rotateDeg.value = 0
    scale.value = 100
    loadImageFromUrl(url, file.size)
    return false
  }

  const handleDownload = () => {
    if (!outputUrl.value) return
    const ext = outputFormat.value === 'image/webp' ? 'webp' : 'jpg'
    const link = document.createElement('a')
    link.href = outputUrl.value
    link.download = `compressed-image.${ext}`
    link.click()
    message.success('已导出压缩后的图片')
  }

  watch([quality, scale, rotateDeg, outputFormat], processCanvas)

  onMounted(() => {
    loadImageFromUrl('/img.png')
  })

  onUnmounted(() => {
    if (outputUrl.value) URL.revokeObjectURL(outputUrl.value)
  })
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-12px mb16px">
    <div class="header_title !mb0">前端 Canvas 图片压缩与旋转导出</div>
    <a-space>
      <a-upload
        accept="image/*"
        :show-upload-list="false"
        :before-upload="handleBeforeUpload"
      >
        <a-button>选择本地图片</a-button>
      </a-upload>
      <a-button
        type="primary"
        :disabled="!outputUrl"
        @click="handleDownload"
      >
        导出压缩图片
      </a-button>
    </a-space>
  </div>

  <a-card
    size="small"
    class="!mb16px"
  >
    <a-row
      :gutter="[20, 12]"
      align="middle"
    >
      <a-col
        :xs="24"
        :md="7"
      >
        <div class="text-12px text-gray-500 mb4px">压缩质量：{{ Math.round(quality * 100) }}%</div>
        <a-slider
          v-model:value="quality"
          :min="0.1"
          :max="1"
          :step="0.05"
        />
      </a-col>
      <a-col
        :xs="24"
        :md="7"
      >
        <div class="text-12px text-gray-500 mb4px">缩放比例：{{ scale }}%</div>
        <a-slider
          v-model:value="scale"
          :min="20"
          :max="100"
          :step="5"
        />
      </a-col>
      <a-col
        :xs="24"
        :md="5"
      >
        <div class="text-12px text-gray-500 mb4px">输出格式</div>
        <a-segmented
          v-model:value="outputFormat"
          size="small"
          :options="[
            { label: 'JPEG', value: 'image/jpeg' },
            { label: 'WebP', value: 'image/webp' }
          ]"
        />
      </a-col>
      <a-col
        :xs="24"
        :md="5"
      >
        <div class="text-12px text-gray-500 mb4px">旋转操作 ({{ rotateDeg }}°)</div>
        <a-space>
          <a-button
            size="small"
            @click="rotateDeg = (rotateDeg + 90) % 360"
          >
            顺时针 90°
          </a-button>
          <a-button
            size="small"
            @click="rotateDeg = 0"
          >
            重置
          </a-button>
        </a-space>
      </a-col>
    </a-row>
  </a-card>

  <a-row :gutter="[16, 16]">
    <a-col
      :xs="24"
      :lg="12"
    >
      <a-card
        size="small"
        :title="`原图 · ${formatSize(originSize)} (${originDim.w} × ${originDim.h})`"
      >
        <div class="h-360px flex items-center justify-center bg-gray-50 rounded overflow-hidden">
          <img
            v-if="originUrl"
            :src="originUrl"
            class="max-h-full max-w-full object-contain"
            alt="origin"
          />
        </div>
      </a-card>
    </a-col>
    <a-col
      :xs="24"
      :lg="12"
    >
      <a-card
        size="small"
        :title="`压缩后 · ${formatSize(outputSize)} (${outputDim.w} × ${outputDim.h})`"
      >
        <template #extra>
          <a-tag :color="outputSize <= originSize ? 'green' : 'orange'">
            体积变化 {{ compressionRatio }}
          </a-tag>
        </template>
        <div class="h-360px flex items-center justify-center bg-gray-50 rounded overflow-hidden">
          <img
            v-if="outputUrl"
            :src="outputUrl"
            class="max-h-full max-w-full object-contain"
            alt="compressed"
          />
        </div>
      </a-card>
    </a-col>
  </a-row>
</template>
