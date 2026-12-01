import { message } from 'ant-design-vue'
import { cloneDeep, isObject } from 'lodash-es'
import { EditableModeEnum } from '@/utils/enum.js'

export function useProTableEditing(props, resolveRowKey, { mergedDataSource, replaceRow, removeRow }) {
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

    const targetRow = customRecord || mergedDataSource.value.find((item, idx) => resolveRowKey(item, idx) === rowKey)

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

    const rowIndex = mergedDataSource.value.findIndex((item, idx) => resolveRowKey(item, idx) === rowKey)
    const originRow = rowIndex >= 0 ? mergedDataSource.value[rowIndex] : undefined

    await editableConfig.value?.onSave?.(rowKey, draft, originRow)

    replaceRow(rowIndex, draft)

    editingKeys.value = editingKeys.value.filter((key) => key !== rowKey)
    delete editingDraftMap.value[rowKey]
  }

  const deleteEditable = async (rowKey) => {
    const rowIndex = mergedDataSource.value.findIndex((item, idx) => resolveRowKey(item, idx) === rowKey)
    const originRow = rowIndex >= 0 ? mergedDataSource.value[rowIndex] : undefined

    await editableConfig.value?.onDelete?.(rowKey, originRow)

    removeRow(rowIndex)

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

  return {
    editingDraftMap,
    isRowEditing,
    startEditable,
    cancelEditable,
    saveEditable,
    deleteEditable,
    isColumnEditable
  }
}
