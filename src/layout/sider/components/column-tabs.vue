<script setup>
  import { ref, computed, watch, onUnmounted } from 'vue'
  import { useRouter } from 'vue-router'
  import useSettingStore from '@/store/setting.js'
  import useSideMenuStore from '@/store/side-menu.js'
  import { getTabMenu, getRedirectPath } from '@/layout/sider/components/util.js'
  import { listenerRouteChange, removeRouteListener } from '@/utils/router-listener.js'

  const router = useRouter()
  const setting = useSettingStore()
  const sideMenu = useSideMenuStore()

  const tabMenu = computed(() => getTabMenu(router.getRoutes() || []))

  const handleTab = (it, isHighlight) => {
    const cPath = getRedirectPath(it)

    if (isHighlight || !cPath) return

    setting.changeMenuHighlight([], [])
    router.push({ path: cPath })

    if (setting.collapsed) {
      setting.toggleCollapsed()
    }
  }

  const curTabPath = ref('')

  const handleRouteChange = ({ path, matched }) => {
    curTabPath.value = matched[0]?.path

    // 展开 menu 并高亮当前菜单
    const nextOpenKeys = matched[1]?.path
      ? Array.from(new Set([...setting.openKeys, matched[1].path]))
      : setting.openKeys
    setting.changeMenuHighlight(nextOpenKeys, [path])
  }

  listenerRouteChange(handleRouteChange)

  onUnmounted(() => {
    removeRouteListener(handleRouteChange)
  })

  const changeSideMenus = () => {
    curTabPath.value && sideMenu.changeSide(tabMenu.value.find((it) => it.path === curTabPath.value))
  }

  watch(curTabPath, () => {
    changeSideMenus()
  })

  changeSideMenus()
</script>

<template>
  <div class="tabs_wrap">
    <div class="column_tabs">
      <div
        v-for="it in tabMenu"
        :class="{ tab_item: true, active_tab: curTabPath === it.path }"
        :key="it.path"
        @click="handleTab(it, curTabPath === it.path)"
      >
        <i :class="['block', it.meta.icon]" />
        <span class="column_title">{{ it.meta.title }}</span>
      </div>
    </div>
    <div
      v-if="sideMenu.onlyMenu"
      class="collapsed_btn"
      @click="setting.toggleCollapsed"
    >
      <i
        :class="[
          'block ma',
          setting.collapsed ? 'i-carbon-side-panel-open-filled' : 'i-carbon-side-panel-close-filled'
        ]"
      />
    </div>
    <div
      v-else
      class="collapsed_btn"
    />
  </div>
</template>

<style scoped lang="less">
  .collapsed_btn {
    width: 100%;
    height: 45px;
    text-align: center;
    background-color: rgb(35, 39, 45);
    color: white;
    cursor: pointer;
  }

  .column_tabs {
    height: calc(100vh - @header-height - 45px);
    width: 64px;
    overflow-y: auto;
    background-color: rgb(35, 39, 45);

    & .tab_item {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      width: 54px;
      height: 54px;
      color: white;
      margin: 5px auto 10px;
      font-size: 14px;
      cursor: pointer;

      &.active_tab,
      &:hover {
        background-color: @primary-color;
        border-radius: 5px;
      }
    }
  }

  .column_title {
    width: 100%;
    text-align: center;
    white-space: nowrap;
    padding-top: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .column_tabs::-webkit-scrollbar {
    width: 2px;
  }

  .column_tabs::-webkit-scrollbar-thumb {
    background: #cdd0d6;
  }
</style>
