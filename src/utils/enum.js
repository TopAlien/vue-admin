import { Enum } from 'enum-plus'

// =========================================================================
// 表格组件枚举
// =========================================================================

/** ProTable 表格展示密度 */
export const TableDensityEnum = Enum({
  LARGE: { value: 'large', label: '宽松' },
  MIDDLE: { value: 'middle', label: '默认' },
  SMALL: { value: 'small', label: '紧凑' }
})

// =========================================================================
// 公共业务状态枚举
// =========================================================================

/** 通用启用/禁用状态（角色、菜单等） */
export const EnableStatusEnum = Enum({
  DISABLED: { value: 0, label: '禁用', color: 'red' },
  ENABLED: { value: 1, label: '启用', color: 'green' }
})

/** 内容集合上线状态 */
export const PublishStatusEnum = Enum({
  ONLINE: { value: '已上线', label: '已上线', color: 'green' },
  OFFLINE: { value: '已下线', label: '已下线', color: '#cccccc' }
})

/** 内容集合筛选方式 */
export const FilterMethodEnum = Enum({
  MANUAL: { value: '人工筛选', label: '人工筛选' },
  RULE: { value: '规则筛选', label: '规则筛选' }
})

/** 内容集合体裁类型 */
export const ContentTypeEnum = Enum({
  ARTICLE: {
    value: '图文',
    label: '图文',
    icon: 'https://p3-armor.byteimg.com/tos-cn-i-49unhts6dw/581b17753093199839f2e327e726b157.svg~tplv-49unhts6dw-image.image'
  },
  HORIZONTAL_VIDEO: {
    value: '横版短视频',
    label: '横版短视频',
    icon: 'https://p3-armor.byteimg.com/tos-cn-i-49unhts6dw/77721e365eb2ab786c889682cbc721c1.svg~tplv-49unhts6dw-image.image'
  },
  VERTICAL_VIDEO: {
    value: '竖版短视频',
    label: '竖版短视频',
    icon: 'https://p3-armor.byteimg.com/tos-cn-i-49unhts6dw/ea8b09190046da0ea7e070d83c5d1731.svg~tplv-49unhts6dw-image.image'
  }
})

/** 异步调度任务执行状态 */
export const TaskStatusEnum = Enum({
  RUNNING: { value: 'running', label: '执行中', status: 'processing', color: 'blue' },
  SUCCESS: { value: 'success', label: '已完成', status: 'success', color: 'green' },
  FAILED: { value: 'failed', label: '异常中断', status: 'error', color: 'red' },
  PENDING: { value: 'pending', label: '排队等待', status: 'default', color: 'default' }
})

/** 事项优先级等级 */
export const PriorityEnum = Enum({
  HIGH: { value: 'high', label: '高优 P0', color: 'red' },
  MEDIUM: { value: 'medium', label: '中优 P1', color: 'orange' },
  LOW: { value: 'low', label: '普通 P2', color: 'blue' }
})

/** 组织架构所属部门 */
export const DepartmentEnum = Enum({
  TECH: { value: '研发中心', label: '研发中心', color: 'geekblue' },
  PRODUCT: { value: '产品中心', label: '产品中心', color: 'purple' },
  DESIGN: { value: '体验设计部', label: '体验设计部', color: 'cyan' },
  OPERATION: { value: '增长运营部', label: '增长运营部', color: 'gold' }
})

/** 行内可编辑表格模式 */
export const EditableModeEnum = Enum({
  SINGLE: { value: 'single', label: '单行编辑' },
  MULTIPLE: { value: 'multiple', label: '多行同时编辑' }
})

/** 大文件分片上传切片状态 */
export const ChunkStatusEnum = Enum({
  PENDING: { value: 'pending', label: '待上传', color: '#e5e7eb' },
  UPLOADING: { value: 'uploading', label: '上传中', color: '#3b82f6' },
  SUCCESS: { value: 'success', label: '已完成', color: '#22c55e' },
  ERROR: { value: 'error', label: '失败', color: '#ef4444' }
})

/** 请求并发任务队列状态 */
export const RequestTaskStatusEnum = Enum({
  WAITING: { value: 'waiting', label: '排队中', color: 'default' },
  RUNNING: { value: 'running', label: '请求中', color: 'processing' },
  SUCCESS: { value: 'success', label: '已完成', color: 'success' },
  ABORTED: { value: 'aborted', label: '已取消', color: 'warning' }
})
