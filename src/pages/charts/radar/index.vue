<script setup>
  import { onMounted, onUnmounted, ref } from 'vue'
  import { useEventListener } from '@vueuse/core'
  import echarts from '@/lib/echarts.js'

  const radarRef = ref(null)
  const funnelRef = ref(null)
  let instances = []

  const radarOption = {
    tooltip: {},
    legend: { bottom: 0, data: ['研发中心', '产品中心'] },
    radar: {
      radius: '62%',
      indicator: [
        { name: '工程质量', max: 100 },
        { name: '交付效率', max: 100 },
        { name: '系统稳定性', max: 100 },
        { name: '性能优化', max: 100 },
        { name: '文档规范', max: 100 },
        { name: '安全合规', max: 100 }
      ]
    },
    series: [
      {
        type: 'radar',
        areaStyle: { opacity: 0.2 },
        data: [
          { value: [92, 86, 95, 88, 80, 91], name: '研发中心' },
          { value: [78, 92, 84, 75, 94, 86], name: '产品中心' }
        ]
      }
    ]
  }

  const funnelOption = {
    tooltip: { trigger: 'item', formatter: '{b}: {c}%' },
    legend: { bottom: 0 },
    series: [
      {
        name: '转化漏斗',
        type: 'funnel',
        left: '12%',
        top: 24,
        bottom: 48,
        width: '76%',
        minSize: '20%',
        maxSize: '100%',
        sort: 'descending',
        gap: 4,
        label: { show: true, position: 'inside', formatter: '{b} {c}%' },
        data: [
          { value: 100, name: '访问落地页' },
          { value: 72, name: '点击注册' },
          { value: 48, name: '完成认证' },
          { value: 29, name: '创建项目' },
          { value: 16, name: '付费转化' }
        ]
      }
    ]
  }

  onMounted(() => {
    const radar = echarts.init(radarRef.value, 'walden')
    radar.setOption(radarOption)

    const funnel = echarts.init(funnelRef.value, 'walden')
    funnel.setOption(funnelOption)

    instances = [radar, funnel]
  })

  useEventListener(window, 'resize', () => {
    instances.forEach((chart) => chart.resize())
  })

  onUnmounted(() => {
    instances.forEach((chart) => chart.dispose())
    instances = []
  })
</script>

<template>
  <div class="header_title">雷达图与业务转化漏斗</div>

  <a-row :gutter="[16, 16]">
    <a-col
      :xs="24"
      :lg="12"
    >
      <a-card
        size="small"
        title="团队工程能力六维雷达图"
      >
        <div
          ref="radarRef"
          class="h-420px w-full"
        />
      </a-card>
    </a-col>
    <a-col
      :xs="24"
      :lg="12"
    >
      <a-card
        size="small"
        title="用户增长全链路转化漏斗"
      >
        <div
          ref="funnelRef"
          class="h-420px w-full"
        />
      </a-card>
    </a-col>
  </a-row>
</template>
