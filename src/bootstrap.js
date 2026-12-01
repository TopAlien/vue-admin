import router from '@/router/index.js'
import { NOT_FOUND_ROUTE } from '@/router/routes.js'
import config from '@/config/index.js'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import useDynamicRouterStore from '@/store/dynamic-router.js'
import useUserInfoStore from '@/store/user-info.js'
import { scrollToByEl } from '@/utils/index.js'
import { getToken, setLockPas, getLockPas } from '@/utils/storage.js'
import { setRouteEmitter } from '@/utils/router-listener.js'

/** 登录页路径 */
const LOGIN_PATH = '/login'

// 初始化默认锁屏密码
if (!getLockPas()) {
  setLockPas()
}

NProgress.configure({ showSpinner: false })

router.beforeEach(async (to) => {
  NProgress.start()

  document.title = to.meta?.title || config.title

  const token = getToken()

  if (!token) {
    if (to.path === LOGIN_PATH) {
      return true
    }
    return {
      path: LOGIN_PATH,
      query: { redirect: to.fullPath },
      replace: true
    }
  }

  if (to.path === LOGIN_PATH) {
    return { path: '/', replace: true }
  }

  const dynamicRouter = useDynamicRouterStore()
  if (!dynamicRouter.syncRoutes) {
    try {
      await dynamicRouter.getUserRoutes()

      const resultRoutes = await dynamicRouter.generator()
      const routesToRegister = [...resultRoutes, NOT_FOUND_ROUTE]

      routesToRegister.forEach((route) => {
        if (!route.name || !router.hasRoute(route.name)) {
          router.addRoute(route)
        }
      })

      dynamicRouter.recordAddedRoutes(routesToRegister)
      dynamicRouter.syncRoutes = true

      // 动态路由注册完成后重新触发当前路径匹配
      return { path: to.fullPath, replace: true }
    } catch {
      const userInfo = useUserInfoStore()
      userInfo.logout()
      return {
        path: LOGIN_PATH,
        query: { redirect: to.fullPath },
        replace: true
      }
    }
  }

  return true
})

router.afterEach((to) => {
  setRouteEmitter(to)
  scrollToByEl({ el: '.content_wrap' })
  NProgress.done()
})

router.onError(() => {
  NProgress.done()
})
