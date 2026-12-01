import { h, computed, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import config from '@/config/index.js'

const EMPTY_MENU = [{ label: '', key: '' }]

const generateMenus = (routerMap = []) => {
  const menus = []

  routerMap.forEach((item) => {
    const { title, hideInMenu, icon } = item.meta || {}
    if (hideInMenu) return

    const currentRouter = {
      label: title,
      key: item.path,
      icon: icon ? h('i', { class: icon }) : null
    }

    if (item.redirect) {
      currentRouter.redirect = item.redirect
    }

    if (item.children?.length) {
      currentRouter.children = generateMenus(item.children)
    }

    menus.push(currentRouter)
  })

  return menus
}

const useSideMenuStore = defineStore('sideMenu', () => {
  // 使用 shallowRef 避免 Vue 对菜单项中的图标 VNode 做深度响应式代理
  const menus = shallowRef(EMPTY_MENU)
  const menuMap = new Map()

  const onlyMenu = computed(() => {
    return config.onlyMenu
      ? menus.value.length > 1 || Boolean(menus.value[0]?.children?.length)
      : true
  })

  const changeSide = (side) => {
    if (!side) return

    if (!menuMap.has(side.path)) {
      menuMap.set(side.path, generateMenus(side.children))
    }

    menus.value = menuMap.get(side.path)
  }

  const reset = () => {
    menuMap.clear()
    menus.value = EMPTY_MENU
  }

  return {
    menus,
    onlyMenu,
    changeSide,
    reset
  }
})

export default useSideMenuStore
