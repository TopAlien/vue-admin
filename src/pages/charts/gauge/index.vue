<script setup>
  import { onMounted, onUnmounted, ref } from 'vue'
  import { useEventListener } from '@vueuse/core'
  import echarts from '@/lib/echarts.js'

  const cpuRef = ref(null)
  const memRef = ref(null)
  const scatterRef = ref(null)

  let cpuChart = null
  let memChart = null
  let scatterChart = null
  let timer = null

  const createGaugeOption = (title, value, color) => ({
    series: [
      {
        type: 'gauge',
        startAngle: 200,
        endAngle: -20,
        min: 0,
        max: 100,
        progress: { show: true, width: 14, itemStyle: { color } },
        axisLine: { lineStyle: { width: 14 } },
        axisTick: { show: false },
        splitLine: { length: 8, lineStyle: { width: 2, color: '#999' } },
        axisLabel: { distance: 18, color: '#999', fontSize: 11 },
        anchor: { show: true, size: 12, itemStyle: { borderWidth: 4, borderColor: color } },
        title: { show: true, offsetCenter: [0, '68%'], fontSize: 14, color: '#666' },
        detail: {
          valueAnimation: true,
          fontSize: 28,
          fontWeight: 'bold',
          offsetCenter: [0, '36%'],
          formatter: '{value}%'
        },
        data: [{ value, name: title }]
      }
    ]
  })

  const scatterData = Array.from({ length: 48 }, (_, idx) => [
    Math.round(10 + ((idx * 17) % 180)),
    Math.round(20 + ((idx * 29) % 340))
  ])

  const scatterOption = {
    tooltip: {
      trigger: 'item',
      formatter: ({ value }) => `并发数：${value[0]} QPS<br/>P99 耗时：${value[1]} ms`
    },
    grid: { left: 50, right: 24, top: 24, bottom: 40 },
    xAxis: { name: 'QPS', splitLine: { lineStyle: { type: 'dashed' } } },
    yAxis: { name: '耗时 (ms)', splitLine: { lineStyle: { type: 'dashed' } } },
    series: [
      {
        type: 'scatter',
        symbolSize: 12,
        itemStyle: { opacity: 0.78 },
        data: scatterData
      }
    ]
  }

  onMounted(() => {
    cpuChart = echarts.init(cpuRef.value, 'walden')
    memChart = echarts.init(memRef.value, 'walden')
    scatterChart = echarts.init(scatterRef.value, 'walden')

    cpuChart.setOption(createGaugeOption('CPU 实时负载', 46, '#2563eb'))
    memChart.setOption(createGaugeOption('内存占用率', 64, '#16a34a'))
    scatterChart.setOption(scatterOption)

    timer = setInterval(() => {
      const nextCpu = Math.round(25 + Math.random() * 55)
      const nextMem = Math.round(50 + Math.random() * 35)
      cpuChart?.setOption({ series: [{ data: [{ value: nextCpu, name: 'CPU 实时负载' }] }] })
      memChart?.setOption({ series: [{ data: [{ value: nextMem, name: '内存占用率' }] }] })
    }, 2000)
  })

  useEventListener(window, 'resize', () => {
    cpuChart?.resize()
    memChart?.resize()
    scatterChart?.resize()
  })

  onUnmounted(() => {
    if (timer !== null) {
      clearInterval(timer)
      timer = null
    }
    cpuChart?.dispose()
    memChart?.dispose()
    scatterChart?.dispose()
  })
</script>

<template>
  <div class="header_title">实时监控仪表盘与性能散点图</div>

  <a-row
    :gutter="[16, 16]"
    class="mb16px"
  >
    <a-col
      :xs="24"
      :lg="12"
    >
      <a-card
        size="small"
        title="CPU 集群负载（每 2s 动态刷新）"
      >
        <div
          ref="cpuRef"
          class="h-320px w-full"
        />
      </a-card>
    </a-col>
    <a-col
      :xs="24"
      :lg="12"
    >
      <a-card
        size="small"
        title="内存使用率（每 2s 动态刷新）"
      >
        <div
          ref="memRef"
          class="h-320px w-full"
        />
      </a-card>
    </a-col>
  </a-row>

  <a-card
    size="small"
    title="接口 QPS 与 P99 响应耗时散点分布"
  >
    <div
      ref="scatterRef"
      class="h-320px w-full"
    />
  </a-card>
</template>
