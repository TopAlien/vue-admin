<script setup>
  import LayoutSide from './sider/index.vue'
  import Header from '@/layout/header/index.vue'
  import useTabsStore from '@/store/tabs.js'

  const tabsStore = useTabsStore()
</script>

<template>
  <Header />
  <div class="flex">
    <div>
      <LayoutSide />
    </div>

    <div class="content_wrap flex-1 min-w-0">
      <div class="scroll_content">
        <router-view v-slot="{ Component, route }">
          <KeepAlive :max="12">
            <component
              :is="Component"
              :key="`${route.fullPath}-${tabsStore.refreshStamp}`"
            />
          </KeepAlive>
        </router-view>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
  .content_wrap {
    height: calc(100vh - @header-height);
    overflow: auto;
    background: @main-bg;
  }

  .scroll_content {
    min-height: calc(100vh - 84px);
    box-sizing: border-box;
    margin: 12px;
    padding: 16px;
    overflow: auto;
    background-color: white;
    border-radius: 6px;
  }
</style>
