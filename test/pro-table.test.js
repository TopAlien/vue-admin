/** @vitest-environment jsdom */

import { flushPromises, mount, shallowMount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ProTable from '@/components/pro-table/index.vue'

const tableProps = {
  search: false,
  options: false
}

let wrapper

function createDeferred() {
  let resolve
  let reject
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

afterEach(() => {
  if (wrapper?.exists()) wrapper.unmount()
  wrapper = undefined
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('ProTable 托管请求', () => {
  it('用最新请求的结果更新数据，忽略晚返回的旧结果', async () => {
    const first = createDeferred()
    const second = createDeferred()
    const request = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    wrapper = shallowMount(ProTable, { props: { ...tableProps, request, manualRequest: true } })
    await flushPromises()
    expect(request).not.toHaveBeenCalled()

    const firstReload = wrapper.vm.reload()
    const secondReload = wrapper.vm.reload()
    const latestRows = [{ id: 2, name: '最新记录' }]

    second.resolve({ data: latestRows, total: 20 })
    await secondReload
    first.resolve([{ id: 1, name: '旧记录' }])
    await firstReload

    expect(wrapper.vm.getDataSource()).toEqual(latestRows)
    expect(wrapper.emitted('load')).toEqual([[latestRows]])
  })

  it('忽略过期请求的错误，并透出当前请求的错误', async () => {
    const first = createDeferred()
    const second = createDeferred()
    const request = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    wrapper = shallowMount(ProTable, { props: { ...tableProps, request, manualRequest: true } })

    const firstReload = wrapper.vm.reload()
    const secondReload = wrapper.vm.reload()
    const currentError = new Error('current request failed')
    first.reject(new Error('stale request failed'))
    await firstReload
    expect(wrapper.emitted('requestError')).toBeUndefined()

    second.reject(currentError)
    await secondReload
    expect(wrapper.emitted('requestError')).toEqual([[currentError]])
  })

  it('参数变化后将分页重置为第一页，并合并防抖时间内的请求', async () => {
    vi.useFakeTimers()
    const request = vi.fn().mockResolvedValue([])
    const beforeSearchSubmit = vi.fn((params) => ({ ...params, source: 'test' }))
    const postData = vi.fn(() => [{ id: 3 }])
    wrapper = shallowMount(ProTable, {
      props: {
        ...tableProps,
        request,
        beforeSearchSubmit,
        postData,
        manualRequest: true,
        debounceTime: 300,
        pagination: { current: 3, pageSize: 20 }
      }
    })

    expect(wrapper.vm.getParams()).toEqual({ current: 3, pageSize: 20, source: 'test' })
    await wrapper.setProps({ params: { name: '第一次输入' } })
    await vi.advanceTimersByTimeAsync(150)
    await wrapper.setProps({ params: { name: '第二次输入' } })
    await vi.advanceTimersByTimeAsync(299)
    expect(request).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(request).toHaveBeenCalledExactlyOnceWith(
      { current: 1, pageSize: 20, name: '第二次输入', source: 'test' },
      {},
      {}
    )
    expect(postData).toHaveBeenCalledExactlyOnceWith([])
    expect(wrapper.vm.getDataSource()).toEqual([{ id: 3 }])
  })

  it('按配置轮询，并在卸载时清除已安排的轮询', async () => {
    vi.useFakeTimers()
    const request = vi.fn().mockResolvedValue([])
    wrapper = shallowMount(ProTable, { props: { ...tableProps, request, polling: 2000 } })

    await vi.advanceTimersByTimeAsync(0)
    expect(request).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1999)
    expect(request).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(request).toHaveBeenCalledTimes(2)

    wrapper.unmount()
    await vi.advanceTimersByTimeAsync(6000)
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('卸载后返回的请求不会重新启动轮询', async () => {
    vi.useFakeTimers()
    const inFlight = createDeferred()
    const request = vi.fn().mockReturnValueOnce(inFlight.promise).mockResolvedValue([])
    const onLoad = vi.fn()
    wrapper = shallowMount(ProTable, {
      props: { ...tableProps, request, polling: 2000, onLoad }
    })

    await vi.advanceTimersByTimeAsync(0)
    expect(request).toHaveBeenCalledTimes(1)
    wrapper.unmount()

    inFlight.resolve([{ id: 1 }])
    await vi.advanceTimersByTimeAsync(6000)
    expect(request).toHaveBeenCalledTimes(1)
    expect(onLoad).not.toHaveBeenCalled()
  })

  it('卸载时取消还未发出的防抖请求', async () => {
    vi.useFakeTimers()
    const request = vi.fn().mockResolvedValue([])
    wrapper = shallowMount(ProTable, {
      props: { ...tableProps, request, manualRequest: true, debounceTime: 300 }
    })
    await wrapper.setProps({ params: { name: '等待发出' } })

    wrapper.unmount()
    await vi.advanceTimersByTimeAsync(300)
    expect(request).not.toHaveBeenCalled()
  })

  it('按返回的数据计算轮询间隔，回调返回零后停止轮询', async () => {
    vi.useFakeTimers()
    const request = vi
      .fn()
      .mockResolvedValueOnce([{ id: 1, finished: false }])
      .mockResolvedValue([{ id: 1, finished: true }])
    const polling = (rows) => (rows[0]?.finished ? 0 : 2000)
    wrapper = shallowMount(ProTable, { props: { ...tableProps, request, polling } })

    await vi.advanceTimersByTimeAsync(6000)
    expect(request).toHaveBeenCalledTimes(2)
    expect(wrapper.vm.getDataSource()).toEqual([{ id: 1, finished: true }])
  })
})

describe('ProTable 行编辑', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addListener() {}, removeListener() {} }))
    // jsdom 不支持读取伪元素样式，表格只在这里用它测量滚动条宽度。
    const getElementStyle = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => getElementStyle(element))
  })

  it('保存失败时保留草稿，重试成功后才通知父组件更新数据', async () => {
    const original = { id: 1, name: '原始名称' }
    const error = new Error('save failed')
    const onSave = vi.fn().mockRejectedValueOnce(error).mockResolvedValueOnce(undefined)

    wrapper = mount(ProTable, {
      props: {
        ...tableProps,
        columns: [{ title: '名称', dataIndex: 'name' }],
        dataSource: [original],
        pagination: false,
        editable: { onSave }
      }
    })
    expect(wrapper.vm.startEditable(1)).toBe(true)
    await flushPromises()
    await wrapper.get('tbody input').setValue('修改后的名称')

    await expect(wrapper.vm.saveEditable(1)).rejects.toBe(error)
    expect(wrapper.get('tbody input').element.value).toBe('修改后的名称')
    expect(wrapper.vm.getDataSource()).toEqual([{ id: 1, name: '原始名称' }])
    expect(wrapper.emitted('update:dataSource')).toBeUndefined()

    await wrapper.vm.saveEditable(1)
    await flushPromises()
    expect(onSave).toHaveBeenLastCalledWith(1, { id: 1, name: '修改后的名称' }, original)
    expect(wrapper.emitted('update:dataSource')).toEqual([[[{ id: 1, name: '修改后的名称' }]]])
    expect(wrapper.find('tbody input').exists()).toBe(false)
  })

  it('托管模式保存后更新表格数据，并沿用分页序号', async () => {
    const request = vi.fn().mockResolvedValue({ data: [{ id: 1, name: '原始名称' }], total: 30 })
    wrapper = mount(ProTable, {
      props: {
        ...tableProps,
        columns: [
          { title: '序号', key: 'index', valueType: 'index' },
          { title: '名称', dataIndex: 'name' }
        ],
        request,
        manualRequest: true,
        pagination: { current: 2 },
        editable: true
      }
    })
    await wrapper.vm.reload()
    await flushPromises()
    expect(wrapper.get('tbody td').text()).toBe('11')

    expect(wrapper.vm.startEditable(1)).toBe(true)
    await flushPromises()
    await wrapper.get('tbody input').setValue('已保存名称')
    await wrapper.vm.saveEditable(1)
    await flushPromises()

    expect(wrapper.vm.getDataSource()).toEqual([{ id: 1, name: '已保存名称' }])
    expect(wrapper.get('tbody').text()).toContain('已保存名称')
    expect(wrapper.emitted('update:dataSource')).toBeUndefined()
    expect(request).toHaveBeenCalledTimes(1)
  })
})
