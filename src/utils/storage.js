// =========================================================================
// 本地存储键名常量
// =========================================================================

/** 锁屏状态存储键 */
const LOCK_KEY = 'lock_screen'

/** 锁屏密码存储键 */
const LOCK_PAS_KEY = 'lock_pas'

/** 用户登录令牌存储键 */
const TOKEN_KEY = 'tk'

/** 当前登录用户信息存储键 */
const USER_INFO_KEY = 'usi'

/** 默认锁屏密码 */
const DEFAULT_LOCK_PASSWORD = '123456'

// =========================================================================
// 内部安全解析工具
// =========================================================================

/**
 * 安全解析 localStorage 中的 JSON 字符串，防止本地数据损坏导致应用白屏
 */
const safeJsonParse = (rawValue, fallback) => {
  if (!rawValue) return fallback
  try {
    return JSON.parse(rawValue) ?? fallback
  } catch {
    return fallback
  }
}

// =========================================================================
// 锁屏与密码存取
// =========================================================================

export const setLock = (isLock) => {
  localStorage.setItem(LOCK_KEY, JSON.stringify(Boolean(isLock)))
}

export const getLock = () => {
  return Boolean(safeJsonParse(localStorage.getItem(LOCK_KEY), false))
}

export const setLockPas = (pas = DEFAULT_LOCK_PASSWORD) => {
  localStorage.setItem(LOCK_PAS_KEY, pas)
}

export const getLockPas = () => {
  return localStorage.getItem(LOCK_PAS_KEY)
}

// =========================================================================
// Token 与用户信息存取
// =========================================================================

export const setToken = (token) => {
  localStorage.setItem(TOKEN_KEY, token)
}

export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY)
}

export const removeToken = () => {
  localStorage.removeItem(TOKEN_KEY)
}

export const setUserInfo = (userInfo) => {
  localStorage.setItem(USER_INFO_KEY, JSON.stringify(userInfo || {}))
}

export const getUserInfo = () => {
  return safeJsonParse(localStorage.getItem(USER_INFO_KEY), {})
}

export const removeUserInfo = () => {
  localStorage.removeItem(USER_INFO_KEY)
}
