import { ref } from 'vue'
import { defineStore } from 'pinia'

/** 固定不可关闭的首页路径 */
const HOME_PATH = '/home'

const useTabsStore = defineStore('tabs', () => {
  const visitedTabs = ref([
    {
      path: HOME_PATH,
      title: '首页',
      icon: 'i-carbon-cloud-monitoring',
      affix: true
    }
  ])

  const refreshStamp = ref(0)

  const addTab = (route) => {
    if (!route?.path || route.path === '/login' || route.name === '404-child-page') return
    if (visitedTabs.value.some((tab) => tab.path === route.path)) return

    visitedTabs.value.push({
      path: route.path,
      title: route.meta?.title || route.name || route.path,
      icon: route.meta?.icon || '',
      affix: route.path === HOME_PATH
    })
  }

  const closeTab = (path, currentPath, router) => {
    const index = visitedTabs.value.findIndex((tab) => tab.path === path)
    if (index === -1 || visitedTabs.value[index].affix) return

    visitedTabs.value.splice(index, 1)

    if (currentPath === path) {
      const fallback = visitedTabs.value[index] || visitedTabs.value[index - 1] || visitedTabs.value[0]
      if (fallback) {
        router.push(fallback.path)
      }
    }
  }

  const closeOthers = (path, router) => {
    visitedTabs.value = visitedTabs.value.filter((tab) => tab.affix || tab.path === path)
    router.push(path)
  }

  const closeLeft = (path) => {
    const index = visitedTabs.value.findIndex((tab) => tab.path === path)
    if (index <= 0) return
    visitedTabs.value = visitedTabs.value.filter((tab, idx) => tab.affix || idx >= index)
  }

  const closeRight = (path, currentPath, router) => {
    const index = visitedTabs.value.findIndex((tab) => tab.path === path)
    if (index === -1) return
    visitedTabs.value = visitedTabs.value.filter((tab, idx) => tab.affix || idx <= index)
    if (!visitedTabs.value.some((tab) => tab.path === currentPath)) {
      router.push(path)
    }
  }

  const closeAll = (router) => {
    visitedTabs.value = visitedTabs.value.filter((tab) => tab.affix)
    router.push(HOME_PATH)
  }

  const triggerRefresh = () => {
    refreshStamp.value++
  }

  return {
    visitedTabs,
    refreshStamp,
    addTab,
    closeTab,
    closeOthers,
    closeLeft,
    closeRight,
    closeAll,
    triggerRefresh
  }
})

export default useTabsStore
