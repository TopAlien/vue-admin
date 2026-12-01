import Layout from '@/layout/index.vue'

const BASE_URL = '/list'

export default [
  {
    path: BASE_URL,
    component: Layout,
    name: 'List',
    meta: {
      title: '列表',
      isGroup: true,
      icon: 'i-carbon-ibm-cloud-transit-gateway'
    },
    children: [
      {
        path: `${BASE_URL}/search`,
        name: 'List-Search',
        component: () => import('@/pages/list/search-list/index.vue'),
        meta: {
          title: '查询表格',
          icon: 'i-carbon-list'
        }
      },
      {
        path: `${BASE_URL}/editable`,
        name: 'List-Editable',
        component: () => import('@/pages/list/editable-table/index.vue'),
        meta: {
          title: '行内编辑表格',
          icon: 'i-carbon-rocket'
        }
      },
      {
        path: `${BASE_URL}/polling`,
        name: 'List-Polling',
        component: () => import('@/pages/list/polling-table/index.vue'),
        meta: {
          title: '轮询监控表格',
          icon: 'i-carbon-activity'
        }
      },
      {
        path: `${BASE_URL}/light`,
        name: 'List-Light',
        component: () => import('@/pages/list/light-table/index.vue'),
        meta: {
          title: '轻量筛选报表',
          icon: 'i-carbon-filter'
        }
      },
      {
        path: `${BASE_URL}/split`,
        name: 'List-Split',
        component: () => import('@/pages/list/split-table/index.vue'),
        meta: {
          title: '左右联动表格',
          icon: 'i-carbon-split-screen'
        }
      },
      {
        path: `${BASE_URL}/nested`,
        name: 'List-Nested',
        component: () => import('@/pages/list/nested-table/index.vue'),
        meta: {
          title: '嵌套子表格',
          icon: 'i-carbon-tree-view'
        }
      },
      {
        path: `${BASE_URL}/manual`,
        name: 'List-Manual',
        component: () => import('@/pages/list/manual-table/index.vue'),
        meta: {
          title: '手动触发与防抖',
          icon: 'i-carbon-touch-interaction'
        }
      },
      {
        path: `${BASE_URL}/value-type`,
        name: 'List-ValueType',
        component: () => import('@/pages/list/value-type-table/index.vue'),
        meta: {
          title: 'ValueType 展厅',
          icon: 'i-carbon-catalog'
        }
      },
      {
        path: `${BASE_URL}/card`,
        name: 'List-Card',
        component: () => import('@/pages/list/card-list/index.vue'),
        meta: {
          title: '卡片表格',
          icon: 'i-carbon-list-boxes'
        }
      }
    ]
  }
]
