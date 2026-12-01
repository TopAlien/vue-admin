import Layout from '@/layout/index.vue'

const BASE_URL = '/chart'

export default [
  {
    path: BASE_URL,
    component: Layout,
    name: 'Chart',
    meta: {
      title: '图表',
      isGroup: true,
      icon: 'i-carbon-chart-combo'
    },
    children: [
      {
        path: `${BASE_URL}/bar`,
        name: 'Chart_Bar',
        component: () => import('@/pages/charts/bar/index.vue'),
        meta: {
          title: '柱状图',
          icon: 'i-carbon-chart-bar'
        }
      },
      {
        path: `${BASE_URL}/line`,
        name: 'Chart_Line',
        component: () => import('@/pages/charts/line/index.vue'),
        meta: {
          title: '折线图',
          icon: 'i-carbon-chart-line'
        }
      },
      {
        path: `${BASE_URL}/pie`,
        name: 'Chart_Pie',
        component: () => import('@/pages/charts/pie/index.vue'),
        meta: {
          title: '饼图',
          icon: 'i-carbon-chart-pie'
        }
      },
      {
        path: `${BASE_URL}/radar`,
        name: 'Chart_Radar',
        component: () => import('@/pages/charts/radar/index.vue'),
        meta: {
          title: '雷达图与漏斗',
          icon: 'i-carbon-chart-radar'
        }
      },
      {
        path: `${BASE_URL}/gauge`,
        name: 'Chart_Gauge',
        component: () => import('@/pages/charts/gauge/index.vue'),
        meta: {
          title: '实时仪表盘',
          icon: 'i-carbon-meter'
        }
      },
      {
        path: `${BASE_URL}/heatmap`,
        name: 'Chart_Heatmap',
        component: () => import('@/pages/charts/heatmap/index.vue'),
        meta: {
          title: '热力图与日历',
          icon: 'i-carbon-grid'
        }
      }
    ]
  }
]
