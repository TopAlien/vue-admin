<script setup>
  import { computed, ref } from 'vue'
  import { message } from 'ant-design-vue'
  import { Enum } from 'enum-plus'
  import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
  import {
    archivePlugin,
    audioPlugin,
    fallbackPlugin,
    imagePlugin,
    officePlugin,
    pdfPlugin,
    textPlugin,
    videoPlugin
  } from '@open-file-viewer/core'
  import '@open-file-viewer/core/style.css'
  import { OpenFileViewer } from '@open-file-viewer/vue'

  // =========================================================================
  // 局部枚举与内置示例文件
  // =========================================================================

  /** 预览器外观主题 */
  const ViewerThemeEnum = Enum({
    LIGHT: { value: 'light', label: '浅色主题' },
    DARK: { value: 'dark', label: '深色主题' }
  })

  const SAMPLE_MARKDOWN = `# Open File Viewer 接入示例

> 当前项目已集成 \`@open-file-viewer/core\` 与 \`@open-file-viewer/vue\`，支持纯前端本地解析预览。

## 已启用预览插件
- **PDF**：基于 \`pdfjs-dist\` Worker 渲染
- **Office**：支持 \`.docx\` / \`.xlsx\` / \`.pptx\`
- **代码与文本**：Markdown、JSON、JS/TS、HTML、CSV 等
- **多媒体与压缩包**：图片、视频、音频、ZIP/TAR 压缩包目录浏览

\`\`\`js
import { OpenFileViewer } from '@open-file-viewer/vue'
import { pdfPlugin, officePlugin, imagePlugin, textPlugin } from '@open-file-viewer/core'
\`\`\`
`

  const SAMPLE_JSON = JSON.stringify(
    {
      name: 'vue-admin',
      viewer: '@open-file-viewer/vue',
      supportedFormats: ['pdf', 'docx', 'xlsx', 'pptx', 'md', 'json', 'png', 'mp4', 'zip'],
      lazyLoaded: true
    },
    null,
    2
  )

  const BUILTIN_SAMPLES = [
    {
      key: 'markdown',
      label: 'Markdown 文档',
      createSource: () => new File([SAMPLE_MARKDOWN], 'quick-start.md', { type: 'text/markdown' })
    },
    {
      key: 'json',
      label: 'JSON 配置',
      createSource: () =>
        new File([SAMPLE_JSON], 'project-config.json', { type: 'application/json' })
    },
    {
      key: 'image',
      label: '项目截图 (PNG)',
      createSource: () => '/img.png',
      fileName: 'dashboard-preview.png'
    }
  ]

  // =========================================================================
  // 预览插件与交互状态
  // =========================================================================

  const plugins = [
    pdfPlugin({ workerSrc: pdfWorkerUrl }),
    officePlugin({ pdf: { workerSrc: pdfWorkerUrl } }),
    imagePlugin(),
    textPlugin(),
    videoPlugin({ controlsList: 'nodownload' }),
    audioPlugin(),
    archivePlugin(),
    fallbackPlugin()
  ]

  const viewerTheme = ref(ViewerThemeEnum.LIGHT)
  const activeSampleKey = ref(BUILTIN_SAMPLES[0].key)
  const currentFile = ref(BUILTIN_SAMPLES[0].createSource())
  const currentFileName = ref('quick-start.md')
  const remoteUrl = ref('')

  const displayName = computed(() => {
    if (currentFile.value instanceof File) {
      return currentFile.value.name
    }
    return currentFileName.value || String(currentFile.value || '')
  })

  const handleSelectSample = (sample) => {
    activeSampleKey.value = sample.key
    currentFile.value = sample.createSource()
    currentFileName.value = sample.fileName || (currentFile.value instanceof File ? currentFile.value.name : '')
  }

  const handleBeforeUpload = (file) => {
    activeSampleKey.value = ''
    currentFile.value = file
    currentFileName.value = file.name
    message.success(`已加载本地文件：${file.name}`)
    return false
  }

  const handlePreviewUrl = () => {
    const target = remoteUrl.value.trim()
    if (!target) {
      message.warning('请输入可访问的文件 URL')
      return
    }
    activeSampleKey.value = ''
    currentFile.value = target
    currentFileName.value = target.split('/').pop()?.split('?')[0] || 'remote-file'
  }

  const handleViewerError = (error) => {
    message.error(error?.message || '文件预览失败，请检查文件格式或跨域访问权限')
  }
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-12px mb16px">
    <div class="flex items-center gap-8px">
      <span class="header_title !mb0">文件预览（Open File Viewer）</span>
      <a-tag color="blue">{{ displayName }}</a-tag>
    </div>

    <a-space wrap>
      <a-radio-group
        v-model:value="viewerTheme"
        size="small"
        button-style="solid"
      >
        <a-radio-button
          v-for="item in ViewerThemeEnum.items"
          :key="item.value"
          :value="item.value"
        >
          {{ item.label }}
        </a-radio-button>
      </a-radio-group>

      <a-upload
        :show-upload-list="false"
        :before-upload="handleBeforeUpload"
      >
        <a-button type="primary">
          <template #icon>
            <i class="i-carbon-upload inline-block v-sub mr4px" />
          </template>
          选择本地文件预览
        </a-button>
      </a-upload>
    </a-space>
  </div>

  <div class="flex flex-wrap items-center justify-between gap-12px mb16px p12px bg-gray-50 rounded border border-gray-200">
    <a-space wrap>
      <span class="text-13px text-gray-500">内置示例：</span>
      <a-button
        v-for="sample in BUILTIN_SAMPLES"
        :key="sample.key"
        size="small"
        :type="activeSampleKey === sample.key ? 'primary' : 'default'"
        @click="handleSelectSample(sample)"
      >
        {{ sample.label }}
      </a-button>
    </a-space>

    <a-input-search
      v-model:value="remoteUrl"
      allow-clear
      class="max-w-360px"
      placeholder="输入文件 URL（如 /vite.svg 或公网 PDF 地址）"
      enter-button="预览 URL"
      @search="handlePreviewUrl"
    />
  </div>

  <div class="file_viewer_stage">
    <OpenFileViewer
      :file="currentFile"
      :file-name="currentFileName"
      :plugins="plugins"
      :theme="viewerTheme"
      locale="zh-CN"
      height="680px"
      @error="handleViewerError"
    />
  </div>
</template>

<style scoped lang="less">
  .file_viewer_stage {
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    overflow: hidden;
  }
</style>
