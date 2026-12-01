import { ref } from 'vue'
import { defineStore } from 'pinia'
import useFetch from '@/hooks/use-fetch/index.js'
import config from '@/config/index.js'
import { DYNAMIC_ROUTE } from '@/router/routes.js'
import { API_USER } from '@/service/user/index.js'

/** 路由权限比对字段 */
const ROUTE_MATCH_KEY = 'path'

const hasPermission = (routePathSet, route) => {
  return Boolean(route[ROUTE_MATCH_KEY]) && routePathSet.has(route[ROUTE_MATCH_KEY])
}

const filterAsyncRoutes = (routePathSet, systemRoutes) => {
  const result = []

  systemRoutes.forEach((route) => {
    const clonedRoute = { ...route }
    if (hasPermission(routePathSet, clonedRoute)) {
      if (clonedRoute.children?.length) {
        clonedRoute.children = filterAsyncRoutes(routePathSet, clonedRoute.children)
      }
      result.push(clonedRoute)
    }
  })

  return result
}

/**
 * 非破坏性提取权限路由路径集合，避免原地修改原始树结构
 */
const collectRoutePathSet = (routes, pathSet = new Set()) => {
  if (!Array.isArray(routes)) return pathSet

  routes.forEach((item) => {
    if (item?.[ROUTE_MATCH_KEY]) {
      pathSet.add(item[ROUTE_MATCH_KEY])
    }
    if (item?.children?.length) {
      collectRoutePathSet(item.children, pathSet)
    }
  })

  return pathSet
}

const useDynamicRouterStore = defineStore('dynamicRouter', () => {
  const syncRoutes = ref(false)
  const roleRoutes = ref([])
  const addedRouteNames = ref([])

  const generator = async () => {
    if (config.useDynamicRoute) {
      const routePathSet = collectRoutePathSet(roleRoutes.value)
      return filterAsyncRoutes(routePathSet, DYNAMIC_ROUTE)
    }
    return DYNAMIC_ROUTE
  }

  const getUserRoutes = async () => {
    if (!config.useDynamicRoute) return

    const { data, error } = await useFetch(API_USER.roleRoutes).json()
    if (error.value) {
      throw error.value
    }
    roleRoutes.value = data.value?.routes || []
  }

  const recordAddedRoutes = (routes) => {
    routes.forEach((route) => {
      if (route.name && !addedRouteNames.value.includes(route.name)) {
        addedRouteNames.value.push(route.name)
      }
    })
  }

  const resetRoutes = (router) => {
    addedRouteNames.value.forEach((name) => {
      if (router.hasRoute(name)) {
        router.removeRoute(name)
      }
    })
    addedRouteNames.value = []
    roleRoutes.value = []
    syncRoutes.value = false
  }

  return {
    syncRoutes,
    roleRoutes,
    addedRouteNames,
    generator,
    getUserRoutes,
    recordAddedRoutes,
    resetRoutes
  }
})

export default useDynamicRouterStore
