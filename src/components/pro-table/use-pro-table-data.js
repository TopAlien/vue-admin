import { useDebounceFn } from '@vueuse/core'
import { cloneDeep, isObject } from 'lodash-es'

/** 默认每页条数 */
export const DEFAULT_PAGE_SIZE = 10

/** 定时轮询最小间隔（毫秒），与官方 ProTable 一致设为 2000ms */
const MIN_POLLING_INTERVAL_MS = 2000

export function useProTableData(props, attrs, emit, query) {
  const { activeMenuKey, toolbarSearchConfig, toolbarKeyword, searchValues } = query

  const isManagedMode = computed(() => typeof props.request === 'function')

  const innerDataSource = ref([])
  const innerLoading = ref(false)
  const lastSorter = ref({})
  const lastFilters = ref({})

  const innerPagination = ref({
    current: isObject(props.pagination) ? props.pagination.current || 1 : 1,
    pageSize: isObject(props.pagination) ? props.pagination.pageSize || DEFAULT_PAGE_SIZE : DEFAULT_PAGE_SIZE,
    total: isObject(props.pagination) ? props.pagination.total || 0 : 0
  })

  let requestSeq = 0
  let pollingTimer = null
  let disposed = false

  const clearPollingTimer = () => {
    if (pollingTimer !== null) {
      clearTimeout(pollingTimer)
      pollingTimer = null
    }
  }

  const getActivePollingInterval = () => {
    const raw = typeof props.polling === 'function' ? props.polling(innerDataSource.value) : props.polling
    const ms = Number(raw)
    if (!ms || Number.isNaN(ms) || ms <= 0) return 0
    return Math.max(ms, MIN_POLLING_INTERVAL_MS)
  }

  const isPollingActive = computed(() => isManagedMode.value && getActivePollingInterval() > 0)

  const getMergedParams = () => {
    const menuParamName = props.toolbar?.menu?.paramName
    const menuPatch = menuParamName && activeMenuKey.value !== undefined ? { [menuParamName]: activeMenuKey.value } : {}

    const keywordPatch =
      toolbarSearchConfig.value && toolbarKeyword.value.trim()
        ? { [toolbarSearchConfig.value.name]: toolbarKeyword.value.trim() }
        : {}

    const rawParams = {
      ...props.params,
      ...menuPatch,
      ...keywordPatch,
      ...searchValues.value,
      ...(props.pagination === false
        ? {}
        : {
            current: innerPagination.value.current,
            pageSize: innerPagination.value.pageSize
          })
    }

    return typeof props.beforeSearchSubmit === 'function' ? props.beforeSearchSubmit(rawParams) : rawParams
  }

  const scheduleNextPoll = () => {
    clearPollingTimer()
    const interval = getActivePollingInterval()
    if (!isManagedMode.value || !interval) return

    pollingTimer = setTimeout(() => {
      executeFetch()
    }, interval)
  }

  const executeFetch = async () => {
    if (disposed || !isManagedMode.value) return

    clearPollingTimer()
    const currentSeq = ++requestSeq
    innerLoading.value = true

    try {
      const requestParams = getMergedParams()
      const response = await props.request(requestParams, lastSorter.value, lastFilters.value)

      if (currentSeq !== requestSeq) return

      let nextList = []
      if (Array.isArray(response)) {
        nextList = response
        innerPagination.value.total = response.length
      } else if (response && typeof response === 'object') {
        nextList = response.data ?? []
        innerPagination.value.total = typeof response.total === 'number' ? response.total : nextList.length
      }

      innerDataSource.value = typeof props.postData === 'function' ? props.postData(nextList) : nextList

      emit('load', innerDataSource.value)
    } catch (error) {
      if (currentSeq === requestSeq) {
        emit('requestError', error)
      }
    } finally {
      if (currentSeq === requestSeq) {
        innerLoading.value = false
        scheduleNextPoll()
      }
    }
  }

  const triggerFetch = useDebounceFn(executeFetch, () => (props.debounceTime > 0 ? props.debounceTime : 0))

  watch(
    () => props.polling,
    () => {
      if (getActivePollingInterval() > 0) {
        scheduleNextPoll()
      } else {
        clearPollingTimer()
      }
    }
  )

  watch(
    () => props.params,
    () => {
      if (!isManagedMode.value) return
      reloadFromFirstPage()
    },
    { deep: true }
  )

  const mergedDataSource = computed(() => {
    const rawList = isManagedMode.value ? innerDataSource.value : (props.dataSource ?? attrs['data-source'] ?? [])
    if (!isManagedMode.value && typeof props.postData === 'function') {
      return props.postData(rawList)
    }
    return rawList
  })

  const mergedLoading = computed(() =>
    isManagedMode.value ? innerLoading.value : (props.loading ?? attrs.loading ?? false)
  )

  const mergedPagination = computed(() => {
    if (props.pagination === false) return false

    const userPagination = isObject(props.pagination) ? props.pagination : {}
    const base = {
      showQuickJumper: true,
      showSizeChanger: true,
      showTotal: (total) => `共计 ${total} 条`,
      ...userPagination
    }

    if (isManagedMode.value) {
      return {
        ...base,
        current: innerPagination.value.current,
        pageSize: innerPagination.value.pageSize,
        total: innerPagination.value.total
      }
    }

    return base
  })

  const handleTableChange = (paginationInfo, filters, sorter, extra) => {
    emit('change', paginationInfo, filters, sorter, extra)

    if (!isManagedMode.value) return

    if (paginationInfo) {
      innerPagination.value.current = paginationInfo.current
      innerPagination.value.pageSize = paginationInfo.pageSize
    }
    lastFilters.value = filters || {}
    lastSorter.value = sorter || {}
    triggerFetch()
  }

  const reload = () => {
    if (isManagedMode.value) {
      return executeFetch()
    }
    emit('reload')
  }

  const resetPage = () => {
    innerPagination.value.current = 1
  }

  const reloadFromFirstPage = () => {
    resetPage()
    triggerFetch()
  }

  const replaceRow = (rowIndex, row) => {
    if (rowIndex < 0) return

    if (isManagedMode.value) {
      const next = [...innerDataSource.value]
      next[rowIndex] = cloneDeep(row)
      innerDataSource.value = next
    } else if (Array.isArray(props.dataSource)) {
      const next = [...props.dataSource]
      next[rowIndex] = cloneDeep(row)
      emit('update:dataSource', next)
    }
  }

  const removeRow = (rowIndex) => {
    if (rowIndex < 0) return

    if (isManagedMode.value) {
      innerDataSource.value = innerDataSource.value.filter((_, index) => index !== rowIndex)
      innerPagination.value.total = Math.max(0, innerPagination.value.total - 1)
    } else if (Array.isArray(props.dataSource)) {
      emit(
        'update:dataSource',
        props.dataSource.filter((_, index) => index !== rowIndex)
      )
    }
  }

  onScopeDispose(() => {
    // 让卸载前发出的请求失效，避免响应返回后更新数据或重新安排轮询。
    disposed = true
    requestSeq++
    triggerFetch.cancel()
    clearPollingTimer()
  })

  return {
    isManagedMode,
    isPollingActive,
    mergedDataSource,
    mergedLoading,
    mergedPagination,
    getMergedParams,
    handleTableChange,
    reload,
    reloadFromFirstPage,
    resetPage,
    replaceRow,
    removeRow
  }
}
