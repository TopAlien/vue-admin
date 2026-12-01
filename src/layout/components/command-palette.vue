<script setup>
  import { computed, nextTick, ref, watch } from 'vue'
  import { useMagicKeys, whenever } from '@vueuse/core'
  import { useRouter } from 'vue-router'

  const router = useRouter()
  const open = ref(false)
  const keyword = ref('')
  const activeIndex = ref(0)
  const inputRef = ref(null)

  const { Meta_K, Ctrl_K } = useMagicKeys({
    passive: false,
    onEventFired(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
      }
    }
  })

  const openModal = async () => {
    open.value = true
    keyword.value = ''
    activeIndex.value = 0
    await nextTick()
    inputRef.value?.focus()
  }

  whenever(() => Meta_K.value || Ctrl_K.value, openModal)

  const allRoutes = computed(() =>
    router
      .getRoutes()
      .filter(
        (r) =>
          r.meta?.title &&
          !r.meta?.isGroup &&
          !r.meta?.hideInMenu &&
          r.path !== '/login' &&
          !r.path.includes(':path')
      )
      .map((r) => ({
        path: r.path,
        title: r.meta.title,
        icon: r.meta.icon || 'i-carbon-document'
      }))
  )

  const matchedRoutes = computed(() => {
    const kw = keyword.value.trim().toLowerCase()
    if (!kw) return allRoutes.value.slice(0, 12)
    return allRoutes.value.filter(
      (item) => item.title.toLowerCase().includes(kw) || item.path.toLowerCase().includes(kw)
    )
  })

  watch(matchedRoutes, () => {
    activeIndex.value = 0
  })

  const handleSelect = (item) => {
    if (!item) return
    open.value = false
    router.push(item.path)
  }

  const handleKeyDown = (event) => {
    const list = matchedRoutes.value
    if (!list.length) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      activeIndex.value = (activeIndex.value + 1) % list.length
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      activeIndex.value = (activeIndex.value - 1 + list.length) % list.length
    } else if (event.key === 'Enter') {
      event.preventDefault()
      handleSelect(list[activeIndex.value])
    }
  }
</script>

<template>
  <div
    class="cmd_trigger inline-flex items-center gap-8px px-10px py-4px rounded-full bg-gray-100 hover:bg-gray-200 cursor-pointer text-13px text-gray-500 select-none transition-colors"
    @click="openModal"
  >
    <i class="i-carbon-search inline-block text-14px" />
    <span>搜索菜单...</span>
    <kbd class="px-6px py-1px text-11px bg-white rounded border border-gray-300 text-gray-500">
      ⌘K
    </kbd>
  </div>

  <a-modal
    v-model:open="open"
    :footer="null"
    :closable="false"
    :width="520"
    :body-style="{ padding: '12px' }"
  >
    <a-input
      ref="inputRef"
      v-model:value="keyword"
      size="large"
      allow-clear
      placeholder="输入菜单名称或路由路径，回车直达..."
      @keydown="handleKeyDown"
    >
      <template #prefix>
        <i class="i-carbon-search text-gray-400" />
      </template>
    </a-input>

    <div class="mt10px max-h-340px overflow-y-auto flex flex-col gap-4px">
      <div
        v-for="(item, index) in matchedRoutes"
        :key="item.path"
        :class="[
          'flex items-center justify-between px-12px py-8px rounded cursor-pointer transition-colors',
          index === activeIndex ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50 text-gray-700'
        ]"
        @mouseenter="activeIndex = index"
        @click="handleSelect(item)"
      >
        <div class="flex items-center gap-8px">
          <i :class="[item.icon, 'inline-block text-15px']" />
          <span class="font-500">{{ item.title }}</span>
        </div>
        <span class="text-12px text-gray-400 font-mono">{{ item.path }}</span>
      </div>

      <a-empty
        v-if="!matchedRoutes.length"
        description="未找到匹配的菜单路由"
        class="!my-20px"
      />
    </div>

    <div class="mt10px pt8px border-t border-gray-100 flex items-center justify-between text-12px text-gray-400">
      <span>↑ ↓ 切换 · Enter 跳转 · Esc 关闭</span>
      <span>共 {{ matchedRoutes.length }} 项</span>
    </div>
  </a-modal>
</template>
