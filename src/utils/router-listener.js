/**
 * 单独监听路由会浪费渲染性能，使用发布订阅模式进行统一分发管理
 */
import mitt from 'mitt'

const emitter = mitt()

/** 路由变更事件名 */
const ROUTE_CHANGE_EVENT = 'ROUTE_CHANGE'

let latestRoute = null

export function setRouteEmitter(to) {
  latestRoute = to
  emitter.emit(ROUTE_CHANGE_EVENT, to)
}

export function listenerRouteChange(handler, immediate = true) {
  emitter.on(ROUTE_CHANGE_EVENT, handler)
  if (immediate && latestRoute) {
    handler(latestRoute)
  }
}

/**
 * 卸载路由监听；传入 handler 时仅解绑对应回调，未传则清空全部监听与缓存路由
 */
export function removeRouteListener(handler) {
  if (handler) {
    emitter.off(ROUTE_CHANGE_EVENT, handler)
    return
  }
  emitter.off(ROUTE_CHANGE_EVENT)
  latestRoute = null
}
