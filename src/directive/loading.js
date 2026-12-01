const LOADING_ICON_HTML = `<span class="ant-btn-loading-icon"><span role="img" aria-label="loading" class="anticon anticon-loading anticon-spin"><svg focusable="false" data-icon="loading" width="1em" height="1em" fill="currentColor" aria-hidden="true" viewBox="0 0 1024 1024"><path d="M988 548c-19.9 0-36-16.1-36-36 0-59.4-11.6-117-34.6-171.3a440.45 440.45 0 00-94.3-139.9 437.71 437.71 0 00-139.9-94.3C629 83.6 571.4 72 512 72c-19.9 0-36-16.1-36-36s16.1-36 36-36c69.1 0 136.2 13.5 199.3 40.3C772.3 66 827 103 874 150c47 47 83.9 101.8 109.7 162.7 26.7 63.1 40.2 130.2 40.2 199.3.1 19.9-16 36-35.9 36z"></path></svg><!----></span></span>`

/** 默认防连点 loading 持续时长（毫秒） */
const DEFAULT_LOADING_DURATION_MS = 1500

const cleanupMap = new WeakMap()

/**
 * 通过自定义样式(global.less)，对 primary 类型按钮提供点击防抖 loading
 *
 * 用法：v-loading 或 v-loading="2000"
 */
export default {
  mounted(el, binding) {
    if (binding.value && typeof binding.value !== 'number') {
      console.error('自定义时间应为数字 例： v-loading="2000"')
      return
    }

    const originInnerHtml = el.innerHTML
    let timerId = null

    const handleClick = () => {
      if (el.disabled) return

      el.disabled = true
      el.innerHTML = `${LOADING_ICON_HTML}${originInnerHtml}`

      timerId = setTimeout(() => {
        el.innerHTML = originInnerHtml
        el.disabled = false
        timerId = null
      }, binding.value || DEFAULT_LOADING_DURATION_MS)
    }

    el.addEventListener('click', handleClick, false)

    cleanupMap.set(el, () => {
      el.removeEventListener('click', handleClick, false)
      if (timerId !== null) {
        clearTimeout(timerId)
        timerId = null
      }
    })
  },
  unmounted(el) {
    const cleanup = cleanupMap.get(el)
    if (cleanup) {
      cleanup()
      cleanupMap.delete(el)
    }
  }
}
