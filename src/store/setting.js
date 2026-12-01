import { ref } from 'vue'
import { defineStore } from 'pinia'
import { getLock, setLock } from '@/utils/storage.js'

const useSettingStore = defineStore('setting', () => {
  const collapsed = ref(false)
  const openKeys = ref([])
  const selectedKeys = ref([])
  const lockScreen = ref(getLock())

  const toggleCollapsed = () => {
    collapsed.value = !collapsed.value
  }

  const changeMenuHighlight = (nextOpenKeys, nextSelectedKeys) => {
    openKeys.value = nextOpenKeys
    selectedKeys.value = nextSelectedKeys
  }

  const toggleLock = () => {
    lockScreen.value = !lockScreen.value
    setLock(lockScreen.value)
  }

  return {
    collapsed,
    openKeys,
    selectedKeys,
    lockScreen,
    toggleCollapsed,
    changeMenuHighlight,
    toggleLock
  }
})

export default useSettingStore
