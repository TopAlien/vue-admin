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
          import('@iconify-json/carbon/icons.json', { with: { type: 'json' } }).then((i) => i.default)
      }
    })
  ],
  safelist
})
