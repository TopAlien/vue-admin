<script setup>
  import { onMounted, onUnmounted, ref } from 'vue'
  import { useEventListener } from '@vueuse/core'
  import echarts from '@/lib/echarts.js'

  const weekHeatRef = ref(null)
  const calendarHeatRef = ref(null)
  let instances = []

  const hours = Array.from({ length: 24 }, (_, i) => `${i}h`)
  const days = ['周日', '周六', '周五', '周四', '周三', '周二', '周一']

  const weekData = []
  for (let d = 0; d < 7; d++) {
    for (let h = 0; h < 24; h++) {
      const peak = h >= 9 && h <= 21 ? 6 : 1
      const val = Math.floor(((d + 1) * (h + 3) * 7) % 10) + peak
      weekData.push([h, d, Math.min(15, val)])
    }
  }

  const weekOption = {
    tooltip: {
      position: 'top',
      formatter: ({ value }) => `${days[value[1]]} ${hours[value[0]]}：活跃度 ${value[2]}`
    },
    grid: { height: '65%', top: 20, left: 56, right: 20 },
    xAxis: { type: 'category', data: hours, splitArea: { show: true } },
    yAxis: { type: 'category', data: days, splitArea: { show: true } },
    visualMap: {
      min: 0,
      max: 15,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: 4,
      inRange: { color: ['#eff6ff', '#93c5fd', '#3b82f6', '#1d4ed8'] }
    },
    series: [
      {
        name: '活跃度',
        type: 'heatmap',
        data: weekData,
        label: { show: false }
      }
    ]
  }

  // 生成 2026 年全年模拟贡献日历数据
  const generateCalendarData = () => {
    const start = new Date('2026-01-01').getTime()
    const end = new Date('2026-12-31').getTime()
    const dayMs = 24 * 3600 * 1000
    const res = []
    for (let t = start; t <= end; t += dayMs) {
      const date = new Date(t)
      const str = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      const count = (date.getDate() * 3 + date.getMonth() * 5) % 14
      res.push([str, count])
    }
    return res
  }

  const calendarOption = {
    tooltip: {
      formatter: ({ value }) => `${value[0]}：${value[1]} 次提交`
    },
    visualMap: {
      min: 0,
      max: 14,
      type: 'piecewise',
      orient: 'horizontal',
      left: 'center',
      bottom: 8,
      inRange: { color: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'] }
    },
    calendar: {
      top: 32,
      left: 48,
      right: 24,
      cellSize: ['auto', 16],
      range: '2026',
      itemStyle: { borderWidth: 2, borderColor: '#fff' },
      yearLabel: { show: false }
    },
    series: {
      type: 'heatmap',
      coordinateSystem: 'calendar',
      data: generateCalendarData()
    }
  }

  onMounted(() => {
    const weekChart = echarts.init(weekHeatRef.value)
    weekChart.setOption(weekOption)

    const calChart = echarts.init(calendarHeatRef.value)
    calChart.setOption(calendarOption)

    instances = [weekChart, calChart]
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
  <div class="header_title">用户活跃热力图与贡献日历</div>

  <a-card
    size="small"
    title="7 × 24 小时系统访问热力矩阵"
    class="!mb16px"
  >
    <div
      ref="weekHeatRef"
      class="h-320px w-full"
    />
  </a-card>

  <a-card
    size="small"
    title="2026 全年研发提交活跃日历（GitHub Contribution 风格）"
  >
    <div
      ref="calendarHeatRef"
      class="h-220px w-full"
    />
  </a-card>
</template>
