import { defineConfig, presetWind3 } from 'unocss'
import presetIcons from '@unocss/preset-icons'
import safelist from './src/config/icons.js'

export default defineConfig({
  presets: [
    presetWind3(),
    presetIcons({
      scale: 1.2,
      collections: {
        carbon: () =>
          import('@iconify-json/carbon/icons.json', { with: { type: 'json' } }).then(
            (i) => i.default
          )
      }
    })
  ],
  content: {
    pipeline: {
      // UnoCSS 默认不扫描纯 .js 文件，显式纳入路由与配置文件以支持图标即时热更新
      include: [
        /\.(vue|svelte|[jt]sx|mdx?|astro|elm|php|phtml|html)($|\?)/,
        'src/router/**/*.js',
        'src/config/icons.js'
      ]
    }
  },
  safelist
})
