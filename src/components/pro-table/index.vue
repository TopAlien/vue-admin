<script setup>
  import {
    Comment,
    Fragment,
    computed,
    defineComponent,
    h,
    nextTick,
    onMounted,
    onUnmounted,
    ref,
    useAttrs,
    watch
  } from 'vue'
  import {
    useClipboard,
    useDebounceFn,
    useEventListener,
    useFullscreen,
    useResizeObserver
  } from '@vueuse/core'
  import {
    Avatar,
    Badge,
    Divider,
    Image,
    Input,
    InputNumber,
    Popconfirm,
    Progress,
    Select,
    Tag,
    message
  } from 'ant-design-vue'
  import dayjs from 'dayjs'
  import { cloneDeep, isObject } from 'lodash-es'
  import { EditableModeEnum, TableDensityEnum } from '@/utils/enum.js'
  import SearchForm from './components/search-form.vue'
  import ColumnSetting from './components/column-setting.vue'

  defineOptions({
    inheritAttrs: false
  })

  // =========================================================================
  // 常量定义
  // =========================================================================

  /** 默认每页条数 */
  const DEFAULT_PAGE_SIZE = 10

  /** 窗口尺寸变化重算滚动高度防抖时间（毫秒） */
  const RESIZE_DEBOUNCE_MS = 120

  /** 区域滚动最小保底高度（像素） */
  const MIN_SCROLL_HEIGHT = 200

  /** 定时轮询最小间隔（毫秒），与官方 ProTable 一致设为 2000ms */
  const MIN_POLLING_INTERVAL_MS = 2000

  /** 内部占用的具名插槽，不透传给底层 a-table */
  const INTERNAL_SLOT_NAMES = new Set([
    'extraL',
    'extraR',
    'toolbar',
    'alertExtra',
    'alertOption'
  ])

  /** 已由 ProTable 接管的透传属性键，避免与底层 a-table 重复绑定 */
  const MANAGED_ATTR_KEYS = new Set([
    'data-source',
    'dataSource',
    'loading',
    'size',
    'scroll',
    'onChange'
  ])

  /** 默认工具栏配置 */
  const DEFAULT_TOOLBAR_OPTIONS = {
    reload: true,
    density: true,
    setting: true,
    fullScreen: true,
    search: false
  }

  // =========================================================================
  // Props / Emits / Slots
  // =========================================================================

  const attrs = useAttrs()
  const slots = defineSlots()

  const props = defineProps({
    /** 表格主标题 */
    headerTitle: {
      type: String,
      default: ''
    },
    /** 表格副标题 */
    subTitle: {
      type: String,
      default: ''
    },
    /** 标题右侧问号提示文案 */
    tooltip: {
      type: String,
      default: ''
    },
    /** 工具栏扩展配置（如 menu: { items, activeKey, paramName, onChange }） */
    toolbar: {
      type: Object,
      default: () => ({})
    },
    /** 分页配置，传 false 关闭分页 */
    pagination: {
      type: [Object, Boolean],
      default: () => ({
        total: 0,
        current: 1,
        pageSize: 10
      })
    },
    /** 标准列配置（{ title, dataIndex, valueType, valueEnum, search, editable, ... }） */
    columns: {
      type: Array,
      default: () => []
    },
    /** 受控数据源（支持 v-model:dataSource） */
    dataSource: {
      type: Array,
      default: undefined
    },
    /** 加载态（受控模式下生效） */
    loading: {
      type: Boolean,
      default: undefined
    },
    /** 托管数据请求函数：(params, sorter, filters) => Promise<{ data, total, success } | any[]> */
    request: {
      type: Function,
      default: undefined
    },
    /** 额外请求参数，变化时自动重置到第一页并重新加载 */
    params: {
      type: Object,
      default: () => ({})
    },
    /** 为 true 时挂载后不自动触发首次 request */
    manualRequest: {
      type: Boolean,
      default: false
    },
    /** 定时轮询间隔（毫秒）或动态计算函数 (dataSource) => number；<= 0 关闭轮询 */
    polling: {
      type: [Number, Function],
      default: 0
    },
    /** 请求防抖时长（毫秒） */
    debounceTime: {
      type: Number,
      default: 0
    },
    /** 请求发出前的参数格式化钩子：(params) => Record<string, any> */
    beforeSearchSubmit: {
      type: Function,
      default: undefined
    },
    /** 请求返回后的数据后处理钩子：(data) => any[] */
    postData: {
      type: Function,
      default: undefined
    },
    /** 查询表单配置：false 禁用；对象可传 { filterType: 'query' | 'light', defaultCollapsed, collapseCount, labelWidth } */
    search: {
      type: [Boolean, Object],
      default: true
    },
    /** 工具栏右侧功能开关，传 false 关闭整组工具栏 */
    options: {
      type: [Boolean, Object],
      default: true
    },
    /** 行内编辑配置：{ type: 'single' | 'multiple', editableKeys, onSave, onDelete, onCancel } */
    editable: {
      type: [Boolean, Object],
      default: false
    },
    /** 列设置本地持久化存储键 */
    columnsStateKey: {
      type: String,
      default: ''
    },
    /** 表格密度（large / middle / small） */
    size: {
      type: String,
      default: TableDensityEnum.MIDDLE
    },
    /** 行唯一键 */
    rowKey: {
      type: [String, Function],
      default: 'id'
    },
    /** 行选择配置 */
    rowSelection: {
      type: Object,
      default: undefined
    },
    /** 是否展示多选提示栏 */
    tableAlertRender: {
      type: Boolean,
      default: true
    },
    /** 空单元格默认占位文本 */
    columnEmptyText: {
      type: String,
      default: '-'
    },
    /** 开启区域滚动 */
    autoScroll: {
      type: Boolean,
      default: false
    },
    /** 兼容旧版区域滚动附加类名 */
    scrollAreaKey: {
      type: String,
      default: ''
    },
    /** 横向滚动宽度 */
    scrollX: {
      type: [Number, String],
      default: undefined
    },
    /** 区域滚动底部预留高度（像素） */
    extraBottom: {
      type: Number,
      default: 80
    }
  })

  const emit = defineEmits([
    'change',
    'reload',
    'submit',
    'reset',
    'load',
    'requestError',
    'update:dataSource'
  ])

  // =========================================================================
  // 模板引用与全屏
  // =========================================================================

  const wrapperRef = ref(null)
  const searchFormRef = ref(null)
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen(wrapperRef)
  const { copy } = useClipboard()

  const resolveRowKey = (record, index) => {
    if (typeof props.rowKey === 'function') {
      return props.rowKey(record, index)
    }
    return record?.[props.rowKey] ?? index
  }

  // =========================================================================
  // 表格密度、工具栏配置、快捷搜索与菜单 Tabs
  // =========================================================================

  const tableSize = ref(props.size)
  watch(
    () => props.size,
    (val) => {
      tableSize.value = val
    }
  )

  const toolbarOptions = computed(() => {
    if (props.options === false) return null
    return {
      ...DEFAULT_TOOLBAR_OPTIONS,
      ...(isObject(props.options) ? props.options : {})
    }
  })

  const toolbarSearchConfig = computed(() => {
    const raw = toolbarOptions.value?.search
    if (!raw) return null
    return isObject(raw)
      ? { name: raw.name || 'keyword', placeholder: raw.placeholder || '请输入关键词搜索' }
      : { name: 'keyword', placeholder: '请输入关键词搜索' }
  })

  const toolbarKeyword = ref('')
  const activeMenuKey = ref(props.toolbar?.menu?.activeKey ?? props.toolbar?.menu?.items?.[0]?.key)

  watch(
    () => props.toolbar?.menu?.activeKey,
    (val) => {
      if (val !== undefined) {
        activeMenuKey.value = val
      }
    }
  )

  // =========================================================================
  // 列配置标准化、搜索列提取与列设置持久化（含左右固定）
  // =========================================================================

  const normalizeColumns = (cols = []) => {
    if (!Array.isArray(cols)) return []
    return cols.map((col) => {
      const normalized = {
        ...col,
        key: col.key ?? (Array.isArray(col.dataIndex) ? col.dataIndex.join('.') : col.dataIndex)
      }
      if (Array.isArray(normalized.children) && normalized.children.length) {
        normalized.children = normalizeColumns(normalized.children)
      }
      return normalized
    })
  }

  const normalizedColumns = computed(() => normalizeColumns(props.columns))

  const searchColumns = computed(() => {
    if (props.search === false) return []
    return normalizedColumns.value.filter((col) => {
      if (col.hideInSearch) return false
      if (
        col.valueType === 'index' ||
        col.valueType === 'indexBorder' ||
        col.valueType === 'option'
      ) {
        return false
      }
      return Boolean(col.search)
    })
  })

  const searchConfig = computed(() => (isObject(props.search) ? props.search : {}))

  const getPersistedColumnState = () => {
    if (!props.columnsStateKey) return null
    try {
      const raw = localStorage.getItem(`pro_table_cols_${props.columnsStateKey}`)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  }

  const buildDefaultColumnState = () => {
    return normalizedColumns.value
      .filter((col) => col.key)
      .map((col) => ({
        key: col.key,
        title: col.title || col.key,
        visible: !col.hideInTable,
        fixed: col.fixed
      }))
  }

  const columnState = ref([])

  const syncColumnState = (useCache = true) => {
    const defaults = buildDefaultColumnState()
    const cached = useCache ? getPersistedColumnState() : null

    if (!Array.isArray(cached) || !cached.length) {
      columnState.value = defaults
      return
    }

    const defaultMap = new Map(defaults.map((item) => [item.key, item]))
    const merged = []

    cached.forEach((item) => {
      const current = defaultMap.get(item.key)
      if (current) {
        merged.push({
          ...current,
          visible: item.visible !== false,
          fixed: 'fixed' in item ? item.fixed : current.fixed
        })
        defaultMap.delete(item.key)
      }
    })

    defaultMap.forEach((item) => merged.push(item))
    columnState.value = merged
  }

  watch(normalizedColumns, () => syncColumnState(true), { immediate: true })

  watch(
    columnState,
    (val) => {
      if (!props.columnsStateKey) return
      try {
        localStorage.setItem(`pro_table_cols_${props.columnsStateKey}`, JSON.stringify(val))
      } catch {
        // 忽略隐私模式或配额不足异常
      }
    },
    { deep: true }
  )

  const handleResetColumns = () => {
    if (props.columnsStateKey) {
      localStorage.removeItem(`pro_table_cols_${props.columnsStateKey}`)
    }
    syncColumnState(false)
  }

  const displayColumns = computed(() => {
    const colMap = new Map(normalizedColumns.value.map((col) => [col.key, col]))
    const leftFixed = []
    const normalCols = []
    const rightFixed = []

    columnState.value.forEach((stateItem) => {
      if (!stateItem.visible) return
      const col = colMap.get(stateItem.key)
      if (!col) return

      const mergedCol = { ...col, fixed: stateItem.fixed }
      if (stateItem.fixed === 'left') {
        leftFixed.push(mergedCol)
      } else if (stateItem.fixed === 'right') {
        rightFixed.push(mergedCol)
      } else {
        normalCols.push(mergedCol)
      }
      colMap.delete(stateItem.key)
    })

    normalizedColumns.value.forEach((col) => {
      if (!col.key && !col.hideInTable) {
        normalCols.push(col)
      }
    })

    return [...leftFixed, ...normalCols, ...rightFixed]
  })

  // =========================================================================
  // request 托管数据源、防抖、数据钩子与定时轮询（polling）
  // =========================================================================

  const isManagedMode = computed(() => typeof props.request === 'function')

  const innerDataSource = ref([])
  const innerLoading = ref(false)
  const searchValues = ref({})
  const lastSorter = ref({})
  const lastFilters = ref({})

  const innerPagination = ref({
    current: isObject(props.pagination) ? props.pagination.current || 1 : 1,
    pageSize: isObject(props.pagination)
      ? props.pagination.pageSize || DEFAULT_PAGE_SIZE
      : DEFAULT_PAGE_SIZE,
    total: isObject(props.pagination) ? props.pagination.total || 0 : 0
  })

  let requestSeq = 0
  let pollingTimer = null

  const clearPollingTimer = () => {
    if (pollingTimer !== null) {
      clearTimeout(pollingTimer)
      pollingTimer = null
    }
  }

  const getActivePollingInterval = () => {
    const raw =
      typeof props.polling === 'function' ? props.polling(innerDataSource.value) : props.polling
    const ms = Number(raw)
    if (!ms || Number.isNaN(ms) || ms <= 0) return 0
    return Math.max(ms, MIN_POLLING_INTERVAL_MS)
  }

  const isPollingActive = computed(() => isManagedMode.value && getActivePollingInterval() > 0)

  const getMergedParams = () => {
    const menuParamName = props.toolbar?.menu?.paramName
    const menuPatch =
      menuParamName && activeMenuKey.value !== undefined
        ? { [menuParamName]: activeMenuKey.value }
        : {}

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

    return typeof props.beforeSearchSubmit === 'function'
      ? props.beforeSearchSubmit(rawParams)
      : rawParams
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
    if (!isManagedMode.value) return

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
        innerPagination.value.total =
          typeof response.total === 'number' ? response.total : nextList.length
      }

      innerDataSource.value =
        typeof props.postData === 'function' ? props.postData(nextList) : nextList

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

  const debouncedFetch = computed(() =>
    props.debounceTime > 0 ? useDebounceFn(executeFetch, props.debounceTime) : executeFetch
  )

  const triggerFetch = () => debouncedFetch.value()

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
      innerPagination.value.current = 1
      triggerFetch()
    },
    { deep: true }
  )

  const mergedDataSource = computed(() => {
    const rawList = isManagedMode.value
      ? innerDataSource.value
      : (props.dataSource ?? attrs['data-source'] ?? [])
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

  const handleMenuTabChange = (key) => {
    activeMenuKey.value = key
    props.toolbar?.menu?.onChange?.(key)
    if (isManagedMode.value) {
      innerPagination.value.current = 1
      triggerFetch()
    }
  }

  const handleToolbarKeywordSearch = () => {
    if (isManagedMode.value) {
      innerPagination.value.current = 1
      triggerFetch()
    } else {
      emit('submit', { [toolbarSearchConfig.value?.name || 'keyword']: toolbarKeyword.value })
    }
  }

  const handleSearchSubmit = (values) => {
    searchValues.value = values
    emit('submit', values)
    if (isManagedMode.value) {
      innerPagination.value.current = 1
      triggerFetch()
    }
  }

  const handleSearchReset = (values) => {
    searchValues.value = values
    toolbarKeyword.value = ''
    emit('reset', values)
    if (isManagedMode.value) {
      innerPagination.value.current = 1
      triggerFetch()
    }
  }

  const reload = () => {
    if (isManagedMode.value) {
      return executeFetch()
    }
    emit('reload')
  }

  const reloadAndRest = () => {
    innerPagination.value.current = 1
    clearSelected()
    return reload()
  }

  const reset = () => {
    toolbarKeyword.value = ''
    searchFormRef.value?.resetFields()
    if (!searchColumns.value.length) {
      handleSearchReset({})
    }
  }

  // =========================================================================
  // 行内编辑（EditableProTable 核心能力）
  // =========================================================================

  const editableConfig = computed(() => {
    if (!props.editable) return null
    return {
      type: EditableModeEnum.SINGLE,
      ...(isObject(props.editable) ? props.editable : {})
    }
  })

  const editingKeys = ref([])
  const editingDraftMap = ref({})

  const isRowEditing = (rowKey) => editingKeys.value.includes(rowKey)

  const startEditable = (rowKey, customRecord) => {
    if (!editableConfig.value) return false

    if (
      editableConfig.value.type === EditableModeEnum.SINGLE &&
      editingKeys.value.length > 0 &&
      !editingKeys.value.includes(rowKey)
    ) {
      message.warning('当前仅支持同时编辑一行，请先保存或取消正在编辑的行')
      return false
    }

    const targetRow =
      customRecord ||
      mergedDataSource.value.find((item, idx) => resolveRowKey(item, idx) === rowKey)

    if (!targetRow) return false

    editingDraftMap.value[rowKey] = cloneDeep(targetRow)
    if (!editingKeys.value.includes(rowKey)) {
      editingKeys.value.push(rowKey)
    }
    return true
  }

  const cancelEditable = (rowKey) => {
    const originRow = mergedDataSource.value.find((item, idx) => resolveRowKey(item, idx) === rowKey)
    editingKeys.value = editingKeys.value.filter((key) => key !== rowKey)
    delete editingDraftMap.value[rowKey]
    editableConfig.value?.onCancel?.(rowKey, originRow)
  }

  const saveEditable = async (rowKey) => {
    const draft = editingDraftMap.value[rowKey]
    if (!draft) return

    const rowIndex = mergedDataSource.value.findIndex(
      (item, idx) => resolveRowKey(item, idx) === rowKey
    )
    const originRow = rowIndex >= 0 ? mergedDataSource.value[rowIndex] : undefined

    await editableConfig.value?.onSave?.(rowKey, draft, originRow)

    // 更新本地数据源以保证即时反馈
    if (isManagedMode.value && rowIndex >= 0) {
      const next = [...innerDataSource.value]
      next[rowIndex] = cloneDeep(draft)
      innerDataSource.value = next
    } else if (!isManagedMode.value && Array.isArray(props.dataSource) && rowIndex >= 0) {
      const next = [...props.dataSource]
      next[rowIndex] = cloneDeep(draft)
      emit('update:dataSource', next)
    }

    editingKeys.value = editingKeys.value.filter((key) => key !== rowKey)
    delete editingDraftMap.value[rowKey]
  }

  const deleteEditable = async (rowKey) => {
    const rowIndex = mergedDataSource.value.findIndex(
      (item, idx) => resolveRowKey(item, idx) === rowKey
    )
    const originRow = rowIndex >= 0 ? mergedDataSource.value[rowIndex] : undefined

    await editableConfig.value?.onDelete?.(rowKey, originRow)

    if (isManagedMode.value && rowIndex >= 0) {
      innerDataSource.value = innerDataSource.value.filter((_, idx) => idx !== rowIndex)
      innerPagination.value.total = Math.max(0, innerPagination.value.total - 1)
    } else if (!isManagedMode.value && Array.isArray(props.dataSource) && rowIndex >= 0) {
      emit(
        'update:dataSource',
        props.dataSource.filter((_, idx) => idx !== rowIndex)
      )
    }

    editingKeys.value = editingKeys.value.filter((key) => key !== rowKey)
    delete editingDraftMap.value[rowKey]
  }

  const isColumnEditable = (column, text, record, index) => {
    if (!editableConfig.value) return false
    if (
      column.valueType === 'index' ||
      column.valueType === 'indexBorder' ||
      column.valueType === 'option' ||
      column.key === 'action'
    ) {
      return false
    }
    if (column.editable === false) return false
    if (typeof column.editable === 'function') {
      return column.editable(text, record, index)
    }
    return true
  }

  const renderEditableInput = (column, rowKey) => {
    const draft = editingDraftMap.value[rowKey]
    const field = column.dataIndex
    if (!draft || !field) return null

    if (column.valueType === 'select' || column.valueEnum?.items) {
      const options = column.valueEnum?.items || column.fieldProps?.options || []
      return h(Select, {
        value: draft[field],
        options,
        size: 'small',
        class: 'w-full min-w-100px',
        ...column.fieldProps,
        'onUpdate:value': (val) => {
          draft[field] = val
        }
      })
    }

    if (
      column.valueType === 'digit' ||
      column.valueType === 'money' ||
      column.valueType === 'percent' ||
      column.valueType === 'progress'
    ) {
      return h(InputNumber, {
        value: draft[field],
        size: 'small',
        class: 'w-full',
        ...column.fieldProps,
        'onUpdate:value': (val) => {
          draft[field] = val
        }
      })
    }

    return h(Input, {
      value: draft[field],
      size: 'small',
      ...column.fieldProps,
      'onUpdate:value': (val) => {
        draft[field] = val
      }
    })
  }

  // =========================================================================
  // 多选批量操作提示栏
  // =========================================================================

  const innerSelectedRowKeys = ref([])
  const innerSelectedRows = ref([])

  const selectedRowKeys = computed(() =>
    props.rowSelection?.selectedRowKeys ?? innerSelectedRowKeys.value
  )

  const clearSelected = () => {
    innerSelectedRowKeys.value = []
    innerSelectedRows.value = []
    props.rowSelection?.onChange?.([], [])
  }

  const mergedRowSelection = computed(() => {
    if (!props.rowSelection) return undefined
    return {
      ...props.rowSelection,
      selectedRowKeys: selectedRowKeys.value,
      onChange: (keys, rows) => {
        innerSelectedRowKeys.value = keys
        innerSelectedRows.value = rows
        props.rowSelection.onChange?.(keys, rows)
      }
    }
  })

  // =========================================================================
  // 区域滚动高度自动计算
  // =========================================================================

  const scrollHeight = ref()
  const enableAutoScroll = computed(() => props.autoScroll || Boolean(props.scrollAreaKey))

  const updateScrollHeight = () => {
    if (!enableAutoScroll.value) {
      scrollHeight.value = undefined
      return
    }

    const tbodyEl = wrapperRef.value?.querySelector('.ant-table-tbody')
    if (!tbodyEl) {
      scrollHeight.value = undefined
      return
    }

    const rect = tbodyEl.getBoundingClientRect()
    if (!rect.height && !rect.top) {
      scrollHeight.value = undefined
      return
    }

    scrollHeight.value = Math.max(
      Math.floor(window.innerHeight - rect.top - props.extraBottom),
      MIN_SCROLL_HEIGHT
    )
  }

  const debouncedUpdateScrollHeight = useDebounceFn(updateScrollHeight, RESIZE_DEBOUNCE_MS)

  useResizeObserver(wrapperRef, debouncedUpdateScrollHeight)
  useEventListener(window, 'resize', debouncedUpdateScrollHeight)

  const mergedScroll = computed(() => {
    const attrScroll = isObject(attrs.scroll) ? attrs.scroll : {}
    return {
      ...attrScroll,
      ...(scrollHeight.value ? { y: scrollHeight.value } : {}),
      ...(props.scrollX !== undefined ? { x: props.scrollX } : {})
    }
  })

  // =========================================================================
  // 声明式单元格渲染（valueType / valueEnum / copyable / editable）
  // =========================================================================

  const isEmptyVNodes = (vnodes) => {
    if (!Array.isArray(vnodes) || !vnodes.length) return true
    return vnodes.every((node) => {
      if (!node || node.type === Comment) return true
      if (node.type === Fragment) return isEmptyVNodes(node.children)
      return false
    })
  }

  const handleCopyText = async (text) => {
    await copy(String(text))
    message.success('复制成功')
  }

  const renderOptionCell = (rowKey, editing) => {
    if (editing) {
      return h('span', { class: 'inline-flex items-center' }, [
        h('a', { onClick: () => saveEditable(rowKey) }, '保存'),
        h(Divider, { type: 'vertical' }),
        h('a', { class: 'text-gray-500', onClick: () => cancelEditable(rowKey) }, '取消')
      ])
    }

    return h('span', { class: 'inline-flex items-center' }, [
      h('a', { onClick: () => startEditable(rowKey) }, '编辑'),
      h(Divider, { type: 'vertical' }),
      h(
        Popconfirm,
        {
          title: '确定删除此行数据吗？',
          onConfirm: () => deleteEditable(rowKey)
        },
        {
          default: () => h('a', { class: 'text-red-500' }, '删除')
        }
      )
    ])
  }

  const formatCellByValueType = (column, text, record, index) => {
    const { valueType, valueEnum } = column
    const rowKey = resolveRowKey(record, index)

    if (valueType === 'option') {
      return renderOptionCell(rowKey, isRowEditing(rowKey))
    }

    if (valueType === 'index' || valueType === 'indexBorder') {
      const current = mergedPagination.value ? mergedPagination.value.current || 1 : 1
      const pageSize = mergedPagination.value
        ? mergedPagination.value.pageSize || DEFAULT_PAGE_SIZE
        : DEFAULT_PAGE_SIZE
      const seq = (current - 1) * pageSize + index + 1

      if (valueType === 'indexBorder') {
        return h(
          'span',
          {
            class:
              'inline-flex items-center justify-center w-20px h-20px rounded-full text-12px font-medium',
            style: {
              backgroundColor: seq <= 3 ? '#314659' : '#f0f2f5',
              color: seq <= 3 ? '#ffffff' : 'rgba(0,0,0,0.85)'
            }
          },
          seq
        )
      }
      return seq
    }

    if (text === undefined || text === null || text === '') {
      return props.columnEmptyText
    }

    // 彩色标签模式（结合 enum-plus 或独立展示）
    if (valueType === 'tag') {
      const label = typeof valueEnum?.label === 'function' ? (valueEnum.label(text) ?? text) : text
      const rawMeta = typeof valueEnum?.raw === 'function' ? valueEnum.raw(text) : undefined
      return h(Tag, { color: rawMeta?.color || 'blue' }, () => String(label))
    }

    // 原生接入 enum-plus 实例
    if (valueEnum && typeof valueEnum.label === 'function') {
      const label = valueEnum.label(text) ?? text
      const rawMeta = typeof valueEnum.raw === 'function' ? valueEnum.raw(text) : undefined

      if (rawMeta?.color || rawMeta?.status) {
        return h(Badge, {
          color: rawMeta.color,
          status: rawMeta.status,
          text: String(label)
        })
      }
      return label
    }

    if (valueType === 'progress') {
      const percent = Math.min(100, Math.max(0, Number(text) || 0))
      return h(Progress, { percent, size: 'small' })
    }

    if (valueType === 'avatar') {
      return h(Avatar, { src: String(text), size: 'small' })
    }

    if (valueType === 'code') {
      return h(
        'code',
        { class: 'px-6px py-2px bg-gray-100 rounded text-12px font-mono text-pink-600' },
        String(text)
      )
    }

    if (valueType === 'date') {
      return dayjs(text).isValid() ? dayjs(text).format('YYYY-MM-DD') : text
    }

    if (valueType === 'dateTime') {
      return dayjs(text).isValid() ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : text
    }

    if (valueType === 'money') {
      const num = Number(text)
      return Number.isNaN(num)
        ? text
        : `¥${num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    }

    if (valueType === 'percent') {
      const num = Number(text)
      return Number.isNaN(num) ? text : `${num}%`
    }

    if (valueType === 'image') {
      return h(Image, { src: String(text), width: 40, height: 40 })
    }

    return text
  }

  const renderBuiltInCell = ({ column, text, record, index }) => {
    const rowKey = resolveRowKey(record, index)

    if (isRowEditing(rowKey) && isColumnEditable(column, text, record, index)) {
      const editor = renderEditableInput(column, rowKey)
      if (editor) return editor
    }

    const content = formatCellByValueType(column, text, record, index)

    if (column.copyable && text !== undefined && text !== null && text !== '') {
      return h('span', { class: 'inline-flex items-center gap-6px' }, [
        h('span', null, [content]),
        h('i', {
          class: 'i-carbon-copy cursor-pointer text-blue-500 hover:opacity-75 shrink-0',
          title: '点击复制',
          onClick: (event) => {
            event.stopPropagation()
            handleCopyText(text)
          }
        })
      ])
    }

    return content
  }

  const BodyCellRenderer = defineComponent({
    name: 'ProTableBodyCellRenderer',
    props: {
      slotProps: {
        type: Object,
        required: true
      }
    },
    setup(rendererProps) {
      return () => {
        const { column, text, record, index } = rendererProps.slotProps
        const rowKey = resolveRowKey(record, index)
        const editing = isRowEditing(rowKey)

        // 编辑态下普通可编辑列优先渲染编辑控件
        if (editing && isColumnEditable(column, text, record, index)) {
          const editor = renderEditableInput(column, rowKey)
          if (editor) return editor
        }

        if (slots.bodyCell) {
          const enrichedProps = {
            ...rendererProps.slotProps,
            rowKey,
            isEditable: editing,
            startEditable: () => startEditable(rowKey, record),
            saveEditable: () => saveEditable(rowKey),
            cancelEditable: () => cancelEditable(rowKey),
            deleteEditable: () => deleteEditable(rowKey)
          }
          const customNodes = slots.bodyCell(enrichedProps)
          if (!isEmptyVNodes(customNodes)) {
            return customNodes
          }
        }

        return renderBuiltInCell(rendererProps.slotProps)
      }
    }
  })

  const passthroughSlotNames = computed(() =>
    Object.keys(slots).filter((key) => !INTERNAL_SLOT_NAMES.has(key) && key !== 'bodyCell')
  )

  const hasBuiltInColumnRenderer = computed(
    () =>
      Boolean(editableConfig.value) ||
      displayColumns.value.some((col) => Boolean(col.valueEnum || col.valueType || col.copyable))
  )

  const shouldUseBodyCellSlot = computed(
    () => Boolean(slots.bodyCell) || hasBuiltInColumnRenderer.value
  )

  const showToolbar = computed(
    () =>
      Boolean(props.headerTitle) ||
      Boolean(props.toolbar?.menu?.items?.length) ||
      Boolean(slots.extraL) ||
      Boolean(slots.extraR) ||
      Boolean(slots.toolbar) ||
      Boolean(toolbarOptions.value)
  )

  const tableAttrs = computed(() =>
    Object.fromEntries(Object.entries(attrs).filter(([key]) => !MANAGED_ATTR_KEYS.has(key)))
  )

  // =========================================================================
  // 生命周期与实例方法暴露
  // =========================================================================

  onMounted(async () => {
    await nextTick()
    updateScrollHeight()
    if (isManagedMode.value && !props.manualRequest) {
      executeFetch()
    }
  })

  onUnmounted(() => {
    clearPollingTimer()
  })

  defineExpose({
    reload,
    reloadAndRest,
    reset,
    clearSelected,
    startEditable,
    cancelEditable,
    saveEditable,
    getParams: getMergedParams,
    getDataSource: () => mergedDataSource.value
  })
</script>

<template>
  <div
    ref="wrapperRef"
    :class="['pro_table_wrap', isFullscreen ? 'pro_table_fullscreen' : '']"
  >
    <!-- 查询表单（支持 QueryFilter 栅格模式与 LightFilter 轻量筛选条） -->
    <SearchForm
      v-if="searchColumns.length"
      ref="searchFormRef"
      :columns="searchColumns"
      :loading="mergedLoading"
      :filter-type="searchConfig.filterType || 'query'"
      :default-collapsed="searchConfig.defaultCollapsed ?? true"
      :collapse-count="searchConfig.collapseCount ?? 3"
      :label-width="searchConfig.labelWidth ?? 78"
      @submit="handleSearchSubmit"
      @reset="handleSearchReset"
    />

    <!-- 顶部工具栏（标题/副标题/提示、Menu Tabs、快捷搜索、操作区、刷新/密度/列设置/全屏） -->
    <div
      v-if="showToolbar"
      class="flex flex-wrap items-center justify-between gap-12px mb16px"
    >
      <div class="flex flex-wrap items-center gap-12px">
        <div
          v-if="headerTitle"
          class="flex items-center gap-6px"
        >
          <span class="text-16px font-500 text-gray-800">{{ headerTitle }}</span>
          <span
            v-if="subTitle"
            class="text-13px text-gray-400"
          >
            {{ subTitle }}
          </span>
          <a-tooltip
            v-if="tooltip"
            :title="tooltip"
          >
            <i class="i-carbon-information text-14px text-gray-400 cursor-help inline-block" />
          </a-tooltip>
        </div>

        <a-radio-group
          v-if="toolbar?.menu?.items?.length"
          :value="activeMenuKey"
          button-style="solid"
          size="middle"
          @change="(e) => handleMenuTabChange(e.target.value)"
        >
          <a-radio-button
            v-for="tab in toolbar.menu.items"
            :key="tab.key"
            :value="tab.key"
          >
            {{ tab.label }}
            <span
              v-if="tab.count !== undefined"
              class="ml-2px text-12px opacity-80"
            >
              ({{ tab.count }})
            </span>
          </a-radio-button>
        </a-radio-group>

        <a-space v-if="slots.extraL">
          <slot name="extraL" />
        </a-space>
      </div>

      <div class="flex flex-wrap items-center gap-8px ml-auto">
        <a-input-search
          v-if="toolbarSearchConfig"
          v-model:value="toolbarKeyword"
          allow-clear
          class="w-210px"
          :placeholder="toolbarSearchConfig.placeholder"
          @search="handleToolbarKeywordSearch"
        />

        <a-space v-if="slots.extraR || slots.toolbar">
          <slot name="extraR" />
          <slot name="toolbar" />
        </a-space>

        <a-divider
          v-if="(slots.extraR || slots.toolbar || toolbarSearchConfig) && toolbarOptions"
          type="vertical"
        />

        <div
          v-if="toolbarOptions"
          class="flex items-center gap-2px"
        >
          <a-tooltip
            v-if="toolbarOptions.reload"
            :title="isPollingActive ? '轮询刷新中（点击立即刷新）' : '刷新'"
          >
            <a-button
              type="text"
              size="small"
              class="!px-6px"
              @click="reload"
            >
              <i
                :class="[
                  'i-carbon-renew text-16px block',
                  isPollingActive ? 'animate-spin text-blue-500' : ''
                ]"
              />
            </a-button>
          </a-tooltip>

          <a-dropdown
            v-if="toolbarOptions.density"
            trigger="click"
            placement="bottomRight"
          >
            <a-tooltip title="密度">
              <a-button
                type="text"
                size="small"
                class="!px-6px"
              >
                <i class="i-carbon-row-expand text-16px block" />
              </a-button>
            </a-tooltip>
            <template #overlay>
              <a-menu
                :selected-keys="[tableSize]"
                @click="({ key }) => (tableSize = key)"
              >
                <a-menu-item
                  v-for="item in TableDensityEnum.items"
                  :key="item.value"
                >
                  {{ item.label }}
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>

          <ColumnSetting
            v-if="toolbarOptions.setting"
            v-model="columnState"
            @reset="handleResetColumns"
          />

          <a-tooltip
            v-if="toolbarOptions.fullScreen"
            :title="isFullscreen ? '退出全屏' : '全屏'"
          >
            <a-button
              type="text"
              size="small"
              class="!px-6px"
              @click="toggleFullscreen"
            >
              <i
                :class="[
                  isFullscreen ? 'i-carbon-minimize' : 'i-carbon-maximize',
                  'text-16px block'
                ]"
              />
            </a-button>
          </a-tooltip>
        </div>
      </div>
    </div>

    <!-- 多选批量操作提示栏 -->
    <a-alert
      v-if="tableAlertRender && mergedRowSelection && selectedRowKeys.length"
      type="info"
      show-icon
      class="!mb12px"
    >
      <template #message>
        <div class="flex items-center justify-between gap-12px">
          <div class="flex items-center gap-12px">
            <span>
              已选择 <strong class="text-blue-600">{{ selectedRowKeys.length }}</strong> 项
            </span>
            <slot
              name="alertExtra"
              :selected-row-keys="selectedRowKeys"
              :selected-rows="innerSelectedRows"
            />
            <a @click="clearSelected">取消选择</a>
          </div>
          <a-space v-if="slots.alertOption">
            <slot
              name="alertOption"
              :selected-row-keys="selectedRowKeys"
              :selected-rows="innerSelectedRows"
              :on-clean-selected="clearSelected"
            />
          </a-space>
        </div>
      </template>
    </a-alert>

    <!-- 底层 Ant Design Vue 表格 -->
    <a-table
      v-bind="tableAttrs"
      :class="['overflow-auto', props.scrollAreaKey]"
      :size="tableSize"
      :row-key="props.rowKey"
      :data-source="mergedDataSource"
      :loading="mergedLoading"
      :pagination="mergedPagination"
      :row-selection="mergedRowSelection"
      :columns="displayColumns"
      :scroll="mergedScroll"
      @change="handleTableChange"
    >
      <template
        v-if="shouldUseBodyCellSlot"
        #bodyCell="slotProps"
      >
        <BodyCellRenderer :slot-props="slotProps" />
      </template>

      <template
        v-for="key in passthroughSlotNames"
        :key="key"
        #[key]="slotProps"
      >
        <slot
          :name="key"
          v-bind="slotProps"
        />
      </template>
    </a-table>
  </div>
</template>

<style scoped lang="less">
  .pro_table_fullscreen {
    background-color: #ffffff;
    padding: 16px;
    overflow: auto;
  }
</style>
