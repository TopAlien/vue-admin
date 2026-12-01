import { isFunction } from 'lodash-es'

export const scrollToByEl = (options = {}) => {
  const { x = 0, y = 0, el } = options

  if (!el) {
    throw new Error('scroll is by el, el is not defined!')
  }
  const scrollDom = document.querySelector(el)
  scrollDom?.scrollTo(x, y)
}

export const isVueComponent = (obj) => {
  if (!obj || typeof obj !== 'object') return false
  return isFunction(obj.render) || isFunction(obj.setup)
}
