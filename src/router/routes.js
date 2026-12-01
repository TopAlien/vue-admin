import Layout from '@/layout/index.vue'
import HomeGroup from './group/home.js'
import ComGroup from './group/com.js'
import PluginGroup from './group/plugin.js'
import CaseGroup from './group/case.js'
import ListGroup from './group/list.js'
import FormGroup from './group/form.js'
import ExceptionGroup from './group/exception.js'
import ChartGroup from './group/chart.js'
import PrintGroup from './group/print.js'
import UserGroup from './group/user.js'
import SettingGroup from './group/setting.js'

/**
 * meta: { icon, hideInMenu, title }
 *
 * TIP: path 必须写完整路径，用于路由与侧边菜单高亮匹配
 */
export const BASE_ROUTE = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/login/index.vue'),
    meta: {
      title: '登录'
    }
  },
  ...HomeGroup,
  ...ExceptionGroup
]

/**
 * 404 兜底路由，需在动态路由全部挂载完成后再注册，避免刷新动态路由页面时先命中 404
 */
export const NOT_FOUND_ROUTE = {
  path: '/:path(.*)*',
  name: '404-page',
  component: Layout,
  meta: {
    title: '404页面找不到'
  },
  children: [
    {
      path: '/:path(.*)*',
      name: '404-child-page',
      component: () => import('@/pages/exception/404-page.vue'),
      meta: {
        title: '404页面找不到'
      }
    }
  ]
}

export const DYNAMIC_ROUTE = [
  ...ListGroup,
  ...FormGroup,
  ...CaseGroup,
  ...ChartGroup,
  ...PluginGroup,
  ...ComGroup,
  ...UserGroup,
  ...PrintGroup,
  ...SettingGroup
]
