import { unref } from 'vue'
import { createFetch } from '@vueuse/core'
import { message } from 'ant-design-vue'
import router from '@/router/index.js'
import useUserInfoStore from '@/store/user-info.js'
import { getToken } from '@/utils/storage.js'

// =========================================================================
// 请求常量配置
// =========================================================================

/** 默认请求超时时间（毫秒） */
const REQUEST_TIMEOUT_MS = 15000

/** 业务成功状态码 */
const BUSINESS_SUCCESS_CODE = 200

/** 未授权 HTTP 状态码 */
const UNAUTHORIZED_STATUS = 401

/** HTTP 状态码对应提示文案 */
const HTTP_STATUS_MESSAGE = {
  200: '服务器成功返回请求的数据。',
  201: '新建或修改数据成功。',
  202: '一个请求已经进入后台排队（异步任务）。',
  204: '删除数据成功。',
  400: '发出的请求有错误，服务器没有进行新建或修改数据的操作。',
  401: '用户没有权限（令牌、用户名、密码错误）。',
  403: '用户得到授权，但是访问是被禁止的。',
  404: '发出的请求针对的是不存在的记录，服务器没有进行操作。',
  406: '请求的格式不可得。',
  410: '请求的资源被永久删除，且不会再得到的。',
  422: '当创建一个对象时，发生一个验证错误。',
  500: '服务器发生错误，请检查服务器。',
  502: '网关错误。',
  503: '服务不可用，服务器暂时过载或维护。',
  504: '网关超时。'
}

// =========================================================================
// URL Query 拼接工具
// =========================================================================

/**
 * 为 useFetch 拼接 Query String 参数，空对象不追加多余的 ? 或 &
 */
export const montageUrl = (originUrl, query) => {
  if (!query || typeof query !== 'object') return originUrl

  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, val]) => {
    if ((val ?? '') !== '') {
      params.append(key, String(val))
    }
  })

  const queryString = params.toString()
  if (!queryString) return originUrl

  const connector = originUrl.includes('?') ? '&' : '?'
  return `${originUrl}${connector}${queryString}`
}

// =========================================================================
// 统一请求实例
// =========================================================================

const useFetch = createFetch({
  baseUrl: import.meta.env.VITE_BASE_API,
  options: {
    timeout: REQUEST_TIMEOUT_MS,

    async beforeFetch(ctx) {
      const { options } = ctx
      options.headers = options.headers || {}

      const token = getToken()
      if (token) {
        options.headers.Authorization = `Bearer ${token}`
      }

      if (import.meta.env.VITE_APIFOX_TOKEN) {
        options.headers.apifoxToken = import.meta.env.VITE_APIFOX_TOKEN
      }

      const { params } = options
      if (params && typeof params !== 'string') {
        ctx.url = montageUrl(ctx.url, unref(params))
      }

      return ctx
    },

    async afterFetch(ctx) {
      if (!ctx.data || typeof ctx.data !== 'object') {
        return ctx
      }

      const { code, msg, data } = ctx.data

      if (code === BUSINESS_SUCCESS_CODE) {
        return { ...ctx, data }
      }

      if (code !== undefined && code !== BUSINESS_SUCCESS_CODE) {
        message.error(msg || '服务器错误！')
      }

      return ctx
    },

    async onFetchError(ctx) {
      const { response, error } = ctx

      // 用户主动取消请求不弹出错误提示
      if (error?.name === 'AbortError') {
        return ctx
      }

      if (response?.status === UNAUTHORIZED_STATUS) {
        const userInfo = useUserInfoStore()
        userInfo.logout()
        router.replace('/login')
      }

      message.error(HTTP_STATUS_MESSAGE[response?.status] || '服务器错误，请联系管理员！')
      return ctx
    }
  },
  fetchOptions: {
    mode: 'cors'
  }
})

export default useFetch
