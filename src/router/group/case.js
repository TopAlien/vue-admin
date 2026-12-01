import Layout from '@/layout/index.vue'

const BASE_URL = '/case'

export default [
  {
    path: BASE_URL,
    component: Layout,
    name: 'Case',
    meta: {
      title: '案例',
      isGroup: true,
      icon: 'i-carbon-location-heart'
    },
    children: [
      {
        path: `${BASE_URL}/chunk-upload`,
        name: 'Case-ChunkUpload',
        component: () => import('@/pages/case/chunk-upload/index.vue'),
        meta: {
          title: '分片断点续传',
          icon: 'i-carbon-cloud-upload'
        }
      },
      {
        path: `${BASE_URL}/virtual-list`,
        name: 'Case-VirtualList',
        component: () => import('@/pages/case/virtual-list/index.vue'),
        meta: {
          title: '十万级虚拟列表',
          icon: 'i-carbon-flash'
        }
      },
      {
        path: `${BASE_URL}/request-race`,
        name: 'Case-RequestRace',
        component: () => import('@/pages/case/request-race/index.vue'),
        meta: {
          title: '请求竞态与并发池',
          icon: 'i-carbon-network-4'
        }
      },
      {
        path: `${BASE_URL}/image-compress`,
        name: 'Case-ImageCompress',
        component: () => import('@/pages/case/image-compress/index.vue'),
        meta: {
          title: 'Canvas 图片压缩',
          icon: 'i-carbon-image-search'
        }
      },
      {
        path: `${BASE_URL}/config-diff`,
        name: 'Case-ConfigDiff',
        component: () => import('@/pages/case/config-diff/index.vue'),
        meta: {
          title: '配置 Diff 对比',
          icon: 'i-carbon-compare'
        }
      },
      {
        path: `${BASE_URL}/iso-no`,
        name: 'IsoNo',
        component: () => import('@/pages/case/tab/index.vue'),
        meta: {
          title: '非同源Tab',
          icon: 'i-carbon-data-check'
        }
      }
    ]
  }
]
