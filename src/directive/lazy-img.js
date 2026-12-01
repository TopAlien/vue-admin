import { useIntersectionObserver } from '@vueuse/core'

const observerStopMap = new WeakMap()

/**
 * 图片懒加载指令
 * 用法：v-lazyImg="'https://via.placeholder.com/250'"
 */
export default {
  mounted(el, binding) {
    const { stop } = useIntersectionObserver(
      el,
      ([{ isIntersecting }]) => {
        if (isIntersecting) {
          stop()
          observerStopMap.delete(el)
          el.src = binding.value
        }
      },
      { threshold: 0 }
    )
    observerStopMap.set(el, stop)
  },
  unmounted(el) {
    const stop = observerStopMap.get(el)
    if (stop) {
      stop()
      observerStopMap.delete(el)
    }
  }
}
