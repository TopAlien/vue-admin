<script setup>
  import Avatar from './components/avatar.vue'
  import Lock from './components/lock.vue'
  import CommandPalette from '@/layout/components/command-palette.vue'
  import TabsBar from '@/layout/components/tabs-bar.vue'
  import Logo from '@/layout/sider/components/logo.vue'
</script>

<template>
  <div class="content_header">
    <div class="logo_wrap w64px shrink-0">
      <Logo />
    </div>

    <TabsBar />

    <div class="flex items-center gap16px shrink-0 pl-8px">
      <CommandPalette />
      <Lock />
      <Avatar />
    </div>
  </div>
</template>

<style scoped lang="less">
  .content_header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: @header-height;
    box-shadow: @box-shadow;
  }

  .logo_wrap {
    height: @header-height;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: rgb(35, 39, 45);
  }
</style>
