<script setup>
  import { watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import useTabsStore from '@/store/tabs.js'

  const route = useRoute()
  const router = useRouter()
  const tabsStore = useTabsStore()

  watch(
    () => route.path,
    () => {
      tabsStore.addTab(route)
    },
    { immediate: true }
  )

  const handleSelectTab = (path) => {
    if (path !== route.path) {
      router.push(path)
    }
  }

  const handleMenuAction = (action, tab) => {
    if (action === 'refresh') {
      if (tab.path !== route.path) router.push(tab.path)
      tabsStore.triggerRefresh()
    } else if (action === 'others') {
      tabsStore.closeOthers(tab.path, router)
    } else if (action === 'left') {
      tabsStore.closeLeft(tab.path)
    } else if (action === 'right') {
      tabsStore.closeRight(tab.path, route.path, router)
    } else if (action === 'all') {
      tabsStore.closeAll(router)
    }
  }
</script>

<template>
  <div class="tabs_bar flex items-center gap-6px overflow-x-auto px-12px flex-1 min-w-0">
    <a-dropdown
      v-for="tab in tabsStore.visitedTabs"
      :key="tab.path"
      :trigger="['contextmenu']"
    >
      <div
        :class="[
          'tab_pill inline-flex items-center gap-6px px-10px py-4px rounded text-13px cursor-pointer select-none shrink-0 transition-colors',
          route.path === tab.path ? 'tab_pill_active' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        ]"
        @click="handleSelectTab(tab.path)"
      >
        <i
          v-if="tab.icon"
          :class="[tab.icon, 'inline-block text-13px']"
        />
        <span>{{ tab.title }}</span>
        <i
          v-if="!tab.affix"
          class="i-carbon-close inline-block text-12px opacity-60 hover:opacity-100"
          @click.stop="tabsStore.closeTab(tab.path, route.path, router)"
        />
      </div>

      <template #overlay>
        <a-menu @click="({ key }) => handleMenuAction(key, tab)">
          <a-menu-item key="refresh">刷新当前页</a-menu-item>
          <a-menu-item key="others">关闭其他页签</a-menu-item>
          <a-menu-item key="left">关闭左侧页签</a-menu-item>
          <a-menu-item key="right">关闭右侧页签</a-menu-item>
          <a-menu-divider />
          <a-menu-item key="all">关闭全部页签</a-menu-item>
        </a-menu>
      </template>
    </a-dropdown>
  </div>
</template>

<style scoped lang="less">
  .tabs_bar {
    height: 100%;
  }

  .tab_pill_active {
    background-color: @primary-color;
    color: #ffffff;
  }
</style>
