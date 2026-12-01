import Layout from '@/layout/index.vue'

const BASE_URL = '/form'

export default [
  {
    path: BASE_URL,
    component: Layout,
    name: 'Form',
    meta: {
      title: '表单',
      isGroup: true,
      icon: 'i-carbon-document-tasks'
    },
    children: [
      {
        path: `${BASE_URL}/step`,
        name: 'Form-Step',
        component: () => import('@/pages/form/step-form/index.vue'),
        meta: {
          title: '分步审批表单',
          icon: 'i-carbon-task-complete'
        }
      },
      {
        path: `${BASE_URL}/dynamic`,
        name: 'Form-Dynamic',
        component: () => import('@/pages/form/dynamic-form/index.vue'),
        meta: {
          title: '动态防丢失表单',
          icon: 'i-carbon-document-tasks'
        }
      }
    ]
  }
]
