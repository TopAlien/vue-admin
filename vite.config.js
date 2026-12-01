import { defineConfig } from 'vite'
import path from 'node:path'
import vue from '@vitejs/plugin-vue'
import { envParse } from 'vite-plugin-env-parse'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers'

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src')
    }
  },
  plugins: [
    vue(),
    envParse(),
    UnoCSS(),
    AutoImport({
      imports: ['vue', { dayjs: [['default', 'dayjs']] }],
      dts: 'auto-imports.d.ts',
      dtsMode: 'overwrite',
      eslintrc: {
        enabled: true,
        filepath: './eslint-auto-imports.mjs',
        globalsPropValue: 'readonly'
      }
    }),
    Components({
      dirs: ['src/components'],
      resolvers: [
        AntDesignVueResolver({
          importStyle: false // css in js
        })
      ]
    })
  ],
  server: {
    warmup: {
      clientFiles: ['./index.html']
    }
  },
  css: {
    preprocessorOptions: {
      less: {
        modifyVars: {
          hack: `true; @import (reference) "${path.resolve(import.meta.dirname, 'src/styles/variables.less')}";`
        },
        javascriptEnabled: true
      }
    }
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-vue',
              test: /[\\/]node_modules[\\/](vue|vue-router|pinia|@vueuse)[\\/]/,
              priority: 30
            },
            {
              name: 'vendor-antd',
              test: /[\\/]node_modules[\\/](ant-design-vue|@ant-design)[\\/]/,
              priority: 25
            },
            {
              name: 'vendor-echarts',
              test: /[\\/]node_modules[\\/](echarts|zrender)[\\/]/,
              priority: 20
            },
            {
              name: 'vendor-office',
              test: /[\\/]node_modules[\\/](xlsx|jszip|file-saver)[\\/]/,
              priority: 15
            },
            {
              name: 'vendor-editor',
              test: /[\\/]node_modules[\\/](codemirror|codemirror-editor-vue3)[\\/]/,
              priority: 15
            },
            {
              // 文件预览器的 Prism 语言扩展需在核心初始化后按需加载，此处分组只包含 PDF.js。
              name: 'vendor-pdf',
              test: /[\\/]node_modules[\\/]pdfjs-dist[\\/]/,
              priority: 15
            }
          ]
        }
      }
    }
  }
})
