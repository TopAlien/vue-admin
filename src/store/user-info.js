import { ref } from 'vue'
import { defineStore } from 'pinia'
import router from '@/router/index.js'
import useDynamicRouterStore from '@/store/dynamic-router.js'
import useSideMenuStore from '@/store/side-menu.js'
import { removeRouteListener } from '@/utils/router-listener.js'
import { getUserInfo, removeToken, removeUserInfo, setToken, setUserInfo } from '@/utils/storage.js'

const useUserInfoStore = defineStore('userInfo', () => {
  const userInfo = ref(getUserInfo())

  const login = (profile = { name: 'Ealien', age: 18 }, token = 'asdasd') => {
    userInfo.value = profile
    setUserInfo(profile)
    setToken(token)
  }

  const logout = () => {
    const dynamicRouter = useDynamicRouterStore()
    const sideMenu = useSideMenuStore()

    removeToken()
    removeUserInfo()
    userInfo.value = {}
    removeRouteListener()
    dynamicRouter.resetRoutes(router)
    sideMenu.reset()
  }

  return {
    userInfo,
    login,
    logout
  }
})

export default useUserInfoStore
