<script setup>
  import { computed } from 'vue'

  const props = defineProps({
    /** 列显隐、顺序与固定状态配置数组：[{ key, title, visible, fixed }] */
    modelValue: {
      type: Array,
      default: () => []
    }
  })

  const emit = defineEmits(['update:modelValue', 'reset'])

  const checkedCount = computed(() => props.modelValue.filter((item) => item.visible).length)

  const isAllChecked = computed(
    () => props.modelValue.length > 0 && checkedCount.value === props.modelValue.length
  )

  const isIndeterminate = computed(
    () => checkedCount.value > 0 && checkedCount.value < props.modelValue.length
  )

  const handleToggleAll = (event) => {
    const checked = event.target.checked
    emit(
      'update:modelValue',
      props.modelValue.map((item) => ({ ...item, visible: checked }))
    )
  }

  const handleToggleItem = (key, checked) => {
    emit(
      'update:modelValue',
      props.modelValue.map((item) => (item.key === key ? { ...item, visible: checked } : item))
    )
  }

  const handlePin = (key, direction) => {
    emit(
      'update:modelValue',
      props.modelValue.map((item) => {
        if (item.key !== key) return item
        return {
          ...item,
          fixed: item.fixed === direction ? undefined : direction
        }
      })
    )
  }

  const handleMove = (index, offset) => {
    const targetIndex = index + offset
    if (targetIndex < 0 || targetIndex >= props.modelValue.length) return

    const next = [...props.modelValue]
    const [moved] = next.splice(index, 1)
    next.splice(targetIndex, 0, moved)
    emit('update:modelValue', next)
  }
</script>

<template>
  <a-popover
    trigger="click"
    placement="bottomRight"
  >
    <template #title>
      <div class="flex items-center justify-between min-w-220px">
        <a-checkbox
          :checked="isAllChecked"
          :indeterminate="isIndeterminate"
          @change="handleToggleAll"
        >
          列展示 / 固定
        </a-checkbox>
        <a
          class="text-13px font-normal"
          @click="emit('reset')"
        >
          重置
        </a>
      </div>
    </template>

    <template #content>
      <div class="max-h-300px overflow-y-auto flex flex-col gap-6px">
        <div
          v-for="(item, index) in modelValue"
          :key="item.key"
          class="flex items-center justify-between gap-12px py-2px"
        >
          <a-checkbox
            :checked="item.visible"
            @change="(e) => handleToggleItem(item.key, e.target.checked)"
          >
            <span class="max-w-120px truncate inline-block align-bottom">{{ item.title }}</span>
          </a-checkbox>

          <div class="flex items-center gap-5px text-13px text-gray-400">
            <a-tooltip :title="item.fixed === 'left' ? '取消左固定' : '固定在列首'">
              <i
                class="i-carbon-pan-horizontal cursor-pointer hover:text-blue-500"
                :class="{ '!text-blue-600': item.fixed === 'left' }"
                @click="handlePin(item.key, 'left')"
              />
            </a-tooltip>
            <a-tooltip :title="item.fixed === 'right' ? '取消右固定' : '固定在列尾'">
              <i
                class="i-carbon-pin cursor-pointer hover:text-blue-500"
                :class="{ '!text-blue-600': item.fixed === 'right' }"
                @click="handlePin(item.key, 'right')"
              />
            </a-tooltip>
            <i
              class="i-carbon-arrow-up cursor-pointer hover:text-blue-500"
              :class="{ 'opacity-30 pointer-events-none': index === 0 }"
              title="上移"
              @click="handleMove(index, -1)"
            />
            <i
              class="i-carbon-arrow-down cursor-pointer hover:text-blue-500"
              :class="{ 'opacity-30 pointer-events-none': index === modelValue.length - 1 }"
              title="下移"
              @click="handleMove(index, 1)"
            />
          </div>
        </div>
      </div>
    </template>

    <a-tooltip title="列设置">
      <a-button
        type="text"
        size="small"
        class="!px-6px"
      >
        <i class="i-carbon-settings text-16px block" />
      </a-button>
    </a-tooltip>
  </a-popover>
</template>
