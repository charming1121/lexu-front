import { useDebounceFn } from '@vueuse/core'
import dayjs from 'dayjs'
import { MessagePlugin, PageInfo, SortInfo } from 'tdesign-vue-next'

import { getCookie } from '@/utils/auth'
import { downloadExcel, getHref, isArray } from '@/utils/common'
// 获取表格数据
export const useTable = (method: Function, requestConfig = {}) => {
  // 1分页条件
  const pagination = ref({
    current: 1,
    pageSize: 10,
    total: 0,
  })
  // 筛选条件
  const searchForm = ref({}) as any
  // 排序条件
  const sort = ref<any>({
    // orderBy: undefined,
    // orderType: undefined,
  })
  // 筛选
  const filterValue = ref<any>({})
  // 控制当前是前端分页还是后端分页
  const mockPage = ref(false)
  // 控制重置请求方法
  const initMethod = ref(method)
  const rewriteMethod = (item: Function) => {
    initMethod.value = item
  }
  // 制定当前分页的字段

  // 处理参数
  const initProParams = () => {
    const reqParams: any = {
      ...searchForm.value,
      ...filterValue.value,
      pageNum: pagination.value.current,
      pageSize: pagination.value.pageSize,
      // ...sort.value,
    }
    if (sort.value.sortBy) {
      const { sortBy, descending } = sort.value
      reqParams.orderBy = sortBy
      reqParams.orderType = descending ? 'DESC' : 'ASC'
    }

    return reqParams
  }
  const processParams = ref()
  processParams.value = initProParams

  // 1.3 新增处理表单函数
  const processParamsFn = (func: Function) => {
    processParams.value = func
  }

  // 1.3新增 更新时间
  const updatedTime = computed(() => {
    if (data.value?.length) {
      const { saveUpdatetime, saveCreatetime, updatedTime, updateTime, createTime, time } = data.value[0]
      return saveUpdatetime || saveCreatetime || updatedTime || updateTime || createTime || time || '--'
    }
    return '数据列表更新中，请耐心等待完成'
  })

  // 1.3新增 成功回调
  const successFn = shallowRef()
  const setSuccessFn = (func: Function) => {
    successFn.value = func
  }

  // FIX: 是否需要报错提示
  const needErr = ref(true)

  const dataLoading = ref(false)
  const data = ref([])
  const hasErr = ref()
  // 需要自定义
  const remoteTable = async (reqParams?: any, func?: Function) => {
    //
    if (!initMethod.value) return
    dataLoading.value = true
    data.value = []
    pagination.value.total = 0
    const [err, res] = await initMethod.value(reqParams, requestConfig)
    hasErr.value = err

    if (!err) {
      if (!mockPage.value) {
        const body = res.data
        data.value = body?.records || body.list
        pagination.value.total = body.total
      } else {
        data.value = res.body
        pagination.value.total = data.value.length
      }

      func?.(res)
    } else {
      MessagePlugin.error(err?.errMessage || err?.msg || '请求失败')
    }
    dataLoading.value = false
  }
  // 替换remoteTable
  let fetchTime = new Date().getTime()
  const remotePage = async (func?: Function) => {
    fetchTime = new Date().getTime()
    const nowTime = fetchTime
    if (!initMethod.value) return
    dataLoading.value = true
    // data.value = []
    pagination.value.total = 0
    const reqParams = processParams.value()

    const [err, res] = await initMethod.value(
      {
        ...reqParams,
      },
      requestConfig,
    )
    hasErr.value = err
    console.log('>>>>', fetchTime, nowTime)
    if (fetchTime !== nowTime) {
      dataLoading.value = false
      return
    }
    if (!err) {
      if (!mockPage.value) {
        const body = res.data || res.body || res
        data.value = body?.records || body.list || body
        // 兼容支付宝-流量阵地-标签榜单
        pagination.value.total = body.total ?? 10
      } else {
        data.value = res.body
        pagination.value.total = data.value.length
      }
      //
      // 过滤没有null的代码
      if (isArray(data.value)) {
        data.value = data.value?.filter((item) => {
          if (item) return item
        })
      }
      //
      // 货架监控 天天基金
      if (mockPage.value && !sort?.value?.sortBy) {
        data.value = data?.value?.concat()?.sort((a, b) => b.userAccessCount - a.userAccessCount)
      }
      func?.(res)
      successFn.value?.(res, reqParams)
    } else {
      data.value = []
      if (err?.code === 'ERR_CANCELED') return
      if (needErr.value) {
        MessagePlugin.error(err?.errMessage || err?.msg || '请求失败')
      } else {
        console.error(err?.errMessage || err?.msg || '请求失败')
      }
    }
    dataLoading.value = false
  }

  // ========== 根据remotePage来的

  // 表单筛选
  const queryPage = useDebounceFn(() => {
    remotePage()
  }, 300)
  const resetPage = () => {
    pagination.value.current = 1
    queryPage()
  }

  // 排序
  // :sort="sort"
  // @sort-change="sortChange"
  const sortChange = (val: SortInfo, options?: any) => {
    // sort.value.orderBy = val.sortBy
    // sort.value.orderType = val.descending ? 'DESC' : 'ASC'
    sort.value = { ...val }
    if (!mockPage.value) {
      queryPage()
    } else {
      data.value = data.value
        .concat()
        .sort((a, b) =>
          sort.value.descending
            ? b[sort.value.sortBy] - a[sort.value.sortBy]
            : a[sort.value.sortBy] - b[sort.value.sortBy],
        )
    }
  }
  // 分页
  // :pagination="pagination"
  // @page-change="rehandlePageChange"
  const rehandlePageChange = (pageInfo: PageInfo) => {
    // 页码变化
    if (pageInfo.current === pageInfo.previous) {
      pageInfo.current = 1
    }
    pagination.value.current = pageInfo.current
    pagination.value.pageSize = pageInfo.pageSize
    if (!mockPage.value) {
      queryPage()
    }
  }

  // 筛选
  // :filter-value="filterValue"
  // @filter-change="onFilterChange"
  const onFilterChange = (filters, ctx) => {
    filterValue.value = {
      ...filters,
    }
    pagination.value.current = 1
    queryPage()
  }

  const setFilters = () => {
    filterValue.value = {}
  }

  // 选中行
  // :selected-row-keys="selectedRowKeys"
  // @select-change="rehandleSelectChange"
  const selectedRowKeys = ref([]) as any
  const selectedRowData = ref([])
  const rehandleSelectChange = (value, ctx) => {
    selectedRowKeys.value = value
    selectedRowData.value = ctx.selectedRowData
  }

  // ==========下载

  return {
    dataLoading,
    data,
    hasErr,
    pagination,
    mockPage, // 当前是前端分页还是后端分页
    sort,
    filterValue,
    searchForm,
    processParams,
    remoteTable,
    remotePage, // remoteTable升级
    rewriteMethod,
    queryPage,
    resetPage,
    rehandlePageChange,
    sortChange,
    onFilterChange,
    setFilters,
    processParamsFn,
    updatedTime,
    setSuccessFn,
    selectedRowKeys,
    selectedRowData,
    rehandleSelectChange,
    needErr,
  }
}

// 获取数据
interface DataType {
  [prop: string]: any
  list?: any[] // 数组
}
export const useFetch = (method: Function) => {
  const dataLoading = ref(false)
  const data = ref<DataType>({})
  const hasErr = ref()

  let apiMethod = method
  const rewriteFn = (func: Function) => {
    apiMethod = func
  }
  let successFn: Function
  const setSuccessFn = (func: Function) => {
    successFn = func
  }
  let errorFn: Function
  const setErrorFn = (func: Function) => {
    errorFn = func
  }
  let fineshFn: Function
  const setFineshFn = (func: Function) => {
    fineshFn = func
  }

  const requestConfig = ref({})
  const remoteData = async (reqParams: any, func?: Function) => {
    dataLoading.value = true
    const [err, res] = await apiMethod(reqParams, requestConfig.value)
    hasErr.value = err
    if (!err) {
      data.value = res.data || res.body || []
      func?.(res)
      successFn?.(res)
    } else {
      if (err?.code === 'ERR_CANCELED') return
      MessagePlugin.error(err?.msg || '操作失败')
      errorFn?.(err)
    }
    dataLoading.value = false
    fineshFn?.()
  }
  return {
    dataLoading,
    data,
    remoteData,
    hasErr,
    setSuccessFn,
    setErrorFn,
    setFineshFn,
    rewriteFn,
    requestConfig,
  }
}

export const useHandleImg = (method: Function) => {
  const dataLoading = ref(false)
  const data = ref<String>('')
  const hasErr = ref(false)
  const getImg = async (reqParams: any) => {
    if (dataLoading.value) return
    dataLoading.value = true
    method(reqParams)
      .then((res) => {
        data.value = window.URL.createObjectURL(res.data)
      })
      .catch((err) => {
        console.log('解析失败', err)
        hasErr.value = true
      })
      .finally(() => {
        dataLoading.value = false
      })
  }

  return {
    dataLoading,
    data,
    getImg,
    hasErr,
  }
}
export const useDownFile = (method: Function) => {
  const dataLoading = ref(false)
  const data = ref<DataType>({})
  const hasErr = ref()
  const downloadFile = async (reqParams: any, title?: string) => {
    if (dataLoading.value) return
    dataLoading.value = true
    method(reqParams)
      .then((res) => {
        downloadExcel(res, title)
      })
      .catch((err) => {
        MessagePlugin.error(err.errMessage || err.msg || '下载失败')
      })
      .finally(() => {
        dataLoading.value = false
      })
  }

  return {
    dataLoading,
    data,
    downloadFile,
    hasErr,
  }
}

export const useCRUD = (apis: Record<string, any>) => {
  // 搜索表单
  const searchForm = ref({})
  // 分页信息
  const page = ref({
    pageSize: 10,
    pageNo: 1,
    total: 0,
  })
  // 表格加载loading
  const tableLoading = ref(false)
  // 表格数据
  const tableData = ref([])

  // 重置查询
  const reset = () => {
    page.value.pageNo = 1
    searchForm.value = {}
    queryPage()
  }

  // 分页查询 加了防抖
  const queryPage = useDebounceFn(() => {
    sendPageRequest()
  }, 300)

  /**
   * 发送分页查询请求
   */
  async function sendPageRequest() {
    tableLoading.value = true
    const data = await apis.pageFunc({ ...page.value, ...searchForm.value })
    tableLoading.value = false

    if (data) {
      page.value.total = data.total ? data.total : 0
      tableData.value = data.list ? data.list : []
    }
  }

  // 编辑or新增-表单弹窗标识
  const formVisible = ref(false)
  // 表单数据
  const formData = ref({})
  // 显示表单弹窗
  function showForm(item: Record<string, any>) {
    formData.value = { ...item }
    formVisible.value = true
  }

  /**
   * 保存数据 or 更新数据
   */
  async function saveData() {
    if (formData.value.id) {
      await apis.updateFunc(formData.value)
    } else {
      await apis.createFunc(formData.value)
    }
    formVisible.value = false
  }
  /**
   * 删除数据
   */
  async function deleteData(id: string) {
    await apis.delFunc(id)
  }
  // 导出变量 方法
  return {
    searchForm,
    tableLoading,
    page,
    tableData,
    formData,
    reset,
    queryPage,
    formVisible,
    showForm,
    saveData,
    deleteData,
  }
}

// 获取权限|是否是测试账号
export const usePagePermission = () => {
  // const userInfo = JSON.parse(getCookie('user') || '[]') as string[]
  const isTry = getCookie('isTry')
  const userDisable = computed(() => {
    // if (import.meta.env.VITE_OPEN_TRY === 'false' || !import.meta.env.VITE_OPEN_TRY) {
    //   return false
    // }
    const href = getHref()
    // const origin = getOrigin()
    // if (href?.includes(LINK_PRO)) return false
    return isTry == 1
  })
  const tryWarn = () => {
    MessagePlugin.closeAll()
    MessagePlugin.warning({
      content: '试用版功能限制，请升级正式版。',
      placement: 'top-right',
      closeBtn: true,
      duration: 4000,
    })
  }
  const backtrackWarn = () => {
    MessagePlugin.closeAll()
    MessagePlugin.warning({
      content: '超出范围日期，回溯数据请联系销售。',
      placement: 'top-right',
      closeBtn: true,
      duration: 4000,
    })
  }
  return { userDisable, tryWarn, backtrackWarn }
}
