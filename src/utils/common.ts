import dayjs from 'dayjs'
import cloneDeep from 'lodash/cloneDeep'

import { getCookie } from './auth'

export const deepClone = (value: unknown): unknown => cloneDeep(value)
const thisYear = `${dayjs().get('year')}`

/**
 * 通过Object的toString方法获取对象类型
 * @author tangyufeng
 * @date 2019-10-24
 * @param {*} obj
 * @returns
 */
export const getType = (obj: unknown): string => {
  return Object.prototype.toString
    .call(obj)
    .replace(/\[object|\]|\s/g, '')
    .toLowerCase()
}

/**
 * 字符转小写
 * @author tangyufeng
 * @date 2019-10-24
 * @param {String} params
 * @returns {String} 小写后的字符串
 * @memberof Service
 */
export const toLowerCase = (params: string): string => {
  if (!isString(params)) {
    throw new Error(`${params} toLowerCase is no a String`)
  }
  return params.toLowerCase()
}
// 类型判断
export const isArray = (value: unknown): boolean => getType(value) === 'array'
export const isPlainObj = (value: unknown): boolean => getType(value) === 'object'
export const isString = (value: unknown): boolean => getType(value) === 'string'
export const isNumber = (value: unknown): boolean => getType(value) === 'number'
export const isBoolean = (value: unknown): boolean => getType(value) === 'boolean'
export const isRegExp = (value: unknown): boolean => getType(value) === 'regexp'
export const isFormData = (value: unknown): boolean => getType(value) === 'formdata'
export const isPlainNumber = (value: unknown): boolean => isNumber(value) && !isNaN(value as number)
export const isNestType = (value: unknown): boolean => isArray(value) || isPlainObj(value)
export const isNullObj = (value: unknown): boolean => isPlainObj(value) && JSON.stringify(value) === '{}'
export const isJSONStr = (value: unknown): boolean =>
  isString(value) && ((value as string).startsWith('{') || (value as string).startsWith('['))
export const isNoValue = (value: unknown): boolean => {
  return ['', null, undefined].includes(value as any)
}
export const isPromise = (p: any) => {
  return p && Object.prototype.toString.call(p) === '[object Promise]'
}

export const typeError = (functionName: string, position: string, type: string): void => {
  console.error(
    `DLTool ${functionName} params ${position} Cannot handle type:${type}, pleace cheched your code, thank!`,
  )
}
/**
 * 对象合并
 * @param  {object} oldObj 老对象
 * @param  {object} currentObj 新的对象
 */
export const mergeData = (oldObj: any, currentObj: any): any => {
  const oldObjType = getType(oldObj)
  const currentObjType = getType(currentObj)
  if (oldObjType !== 'object') {
    typeError('mergeData', 'One', oldObjType)
    return false
  }
  if (currentObjType !== 'object') {
    typeError('mergeData', 'Two', currentObjType)
    return false
  }
  for (const currentObjKey in currentObj) {
    // eslint-disable-next-line no-prototype-builtins
    if (!currentObj.hasOwnProperty(currentObjKey)) {
      continue
    }
    const keyType = getType(currentObj[currentObjKey])
    const oldObjVal = oldObj[currentObjKey]
    const currentObjVal = currentObj[currentObjKey]
    // TODO: 目前只支持到ie9
    if (keyType === 'array') {
      oldObj[currentObjKey] = deepClone(currentObjVal)
    } else if (keyType === 'object' && getType(oldObjVal) === 'object') {
      oldObj[currentObjKey] = mergeData(oldObjVal, currentObjVal)
    } else if (keyType === 'object') {
      oldObj[currentObjKey] = deepClone(currentObjVal)
    } else {
      oldObj[currentObjKey] = currentObjVal
    }
  }
  return oldObj
}
/**
 * 日期格式化
 * @param  {string|number|null|undefined|''} value 值
 * @param  {string} targetFormat? 目标格式
 * @param  {} valueFormat='YYYYMMDD' 值格式(默认：YYYYMMDD)
 * @returns string
 */
export const dateFormat = (
  value: string | number | null | undefined | '',
  targetFormat?: string,
  valueFormat = 'YYYYMMDD',
): string => {
  if (isNoValue(value)) {
    return '--'
  }
  // if (isNumber(value)) {
  //   value = `${value}`;
  // }
  return dayjs(value).format(targetFormat || valueFormat)
}

/**
 * 是否是今年
 * @param  {string|number|null|undefined|''} value 值
 * @returns boolean
 */
export const isThisYear = (value: string | number | null | undefined | ''): boolean => {
  if (isNoValue(value)) {
    return false
  }
  if (isNumber(value)) {
    value = `${value}`
  }
  return (value as string).startsWith(thisYear)
}
/**
 * @description: 格式化收益率
 * @param {string} value
 * @param {boolean} showSymbol  是否展示+号
 * @param {boolean} isExpand  是否扩大100倍，因为是比例。
 * @param {boolean} isPercent  %。
 * @return {*}
 */
export const incFormat = (
  value: string | number | null | undefined | '',
  showSymbol?: boolean,
  isExpand?: boolean,
  withPercent?: boolean = true,
): string => {
  if (isNoValue(value)) {
    return '--'
  }
  if (isString(value)) {
    if (/[0-9]+(\.[0-9]+)?/.test(value as string)) {
      value = Number(value)
    } else {
      return '0.00%'
    }
  }
  if (isExpand) {
    value = (value as number) * 100
  }
  value = (value as number).toFixed(2)
  let incFormatStr = Number(value) > 0 && showSymbol ? `+${value}%` : `${value}%`
  if (incFormatStr === '-0.00%') {
    incFormatStr = '0.00%'
  }
  return withPercent ? incFormatStr : incFormatStr.replaceAll('%', '')
}

/**
 * @description: 格式化收益率保留四位小数
 * @param {string} value
 * @param {boolean} showSymbol  是否展示+号
 * @param {boolean} isExpand  是否扩大100倍，因为是比例。
 * @param {boolean} isPercent  %。
 * @return {*}
 */
export const incFormat4 = (
  value: string | number | null | undefined | '',
  showSymbol?: boolean,
  isExpand?: boolean,
  withPercent?: boolean = true,
): string => {
  if (isNoValue(value)) {
    /* return '0.0000%' */
    return '--'
  }
  if (isString(value)) {
    if (/[0-9]+(\.[0-9]+)?/.test(value as string)) {
      value = Number(value)
    } else {
      return '0.0000%'
    }
  }
  if (isExpand) {
    value = (value as number) * 100
  }
  value = (value as number).toFixed(4)
  let incFormatStr = Number(value) > 0 && showSymbol ? `+${value}%` : `${value}%`
  if (incFormatStr === '-0.0000%') {
    incFormatStr = '0.0000%'
  }
  return withPercent ? incFormatStr : incFormatStr.replaceAll('%', '')
}

export const incFormatNoPer = (value: string | number | null | undefined | ''): string => {
  if (isNoValue(value)) {
    /* return '0.00%' */
    return '--'
  }
  if (isString(value)) {
    if (/[0-9]+(\.[0-9]+)?/.test(value as string)) {
      value = Number(value)
    } else {
      return '0.00'
    }
  }
  value = (value as number).toFixed(2)
  let incFormatStr = Number(value) > 0 ? `+${value}` : `${value}`
  if (incFormatStr === '-0.00') {
    incFormatStr = '0.00'
  }
  return incFormatStr
}

// 为收益率添加正号
export const addPlusWithPositive = (value: any) => {
  // value = incFormat(value)
  if (value[0] !== '-' && value !== '0.00%') {
    value = `+${value}`
  }
  return value
}
/**
 * 收益率格式化1 增加正负号
 * @param  {string|number|null|undefined|''} value 值
 * @returns string
 */
export const incFormat1 = (value: string | number | null | undefined | ''): string => {
  if (isNoValue(value)) {
    return '--'
  }
  if (isString(value)) {
    if (/[0-9]+(\.[0-9]+)?/.test(value as string)) {
      value = Number(value)
    } else {
      return '--'
    }
  }
  let incFormatStr = `${(value as number).toFixed(2)}%`
  if (Number(value) > 0) {
    incFormatStr = `+${(value as number).toFixed(2)}%`
  } else if (Number(value) === 0) {
    incFormatStr = '0.00%'
  }
  return incFormatStr
}

const isLegalParams = (param: unknown) =>
  (isNumber(param) && !isNaN(param as number)) || (isString(param) && !isNaN(Number(param)))
/**
 * @param  {Number|String} value
 */
export const format2Zh = (value: string | number) => {
  // if (!isLegalParams(value)) {
  //   throw new Error('format2Zh 不支持当前数据类型的千分位转换')
  // }
  const val = Number(value)
  if (val > 100000000) {
    return `${(val / 100000000).toFixed(2)}亿`
  }
  if (val > 10000) {
    return `${(val / 10000).toFixed(2)}万`
  }
  if (val > 1000) {
    return `${(val / 1000).toFixed(2)}千`
  }
  return val
}

export const addScript = (url: string, option: any) => {
  if (getType(url) === 'object') {
    option = url
  }
  const script = document.createElement('script')
  if (getType(url) === 'string') {
    script.src = url
  }
  if (getType(option) === 'object') {
    Object.keys(option).forEach((key) => {
      ;(script as any)[key] = option[key]
    })
  }
  document.body.appendChild(script)
}

export const addScriptPromise = (url: string) => {
  return new Promise((resolve, reject) => {
    addScript(url, {
      onload: () => {
        resolve(null)
      },
      onerror: () => {
        reject(new Error('script 加载失败'))
      },
    })
  })
}

/**
 * 千分位
 * @param  {String} value 值
 * @param {Boolean} showSymbol 显示+号
 * @param  {String} replaceStr 代替字符
 * @param  {String}  isInt是否整数，默认不是
 */
export const assets = (value: any, showSymbol?: any, replaceStr?: any, isInt = false) => {
  if (isNoValue(value)) {
    return '--'
  }
  if (value !== value) {
    // 是NaN
    return 0.0
  }
  if (getType(value) === 'string' && value.includes('*')) {
    return value
  }
  value = Number(value)
  // 如果不是整数就保留两位小数Number.isInteger(value)
  if (isInt) {
    value = value.toFixed(0)
  } else {
    value = value.toFixed(2)
  }

  if (value === '-0.0') {
    return '0.00'
  }

  if (value == 'NaN' || value !== value) {
    const nullStr = replaceStr || '0.00'
    return nullStr
  }
  let [target, pointtarget] = value.split('.')
  const positiveNum = Number(value) > 0 && showSymbol
  target = target
    .split('')
    .reverse()
    .map((d: any, i: number, arr: any[]) =>
      (i + 1) % 3 === 0 && i !== arr.length - 1 && arr[i + 1] !== '-' ? `,${d}` : d,
    )
    .reverse()
    .join('')
  if (pointtarget) {
    return positiveNum ? `+${target}.${pointtarget}` : `${target}.${pointtarget}`
  }
  return positiveNum ? `+${target}` : target
}
/**
 * @description:空对象赋值
 * @param {any} source
 * @param {any} target
 * @return {*}
 */
export const setData = (source: any, target: any) => {
  if (typeof source === 'object' && source !== null) {
    Object.entries(source).forEach(([key, value]) => {
      if (!isNoValue(value)) {
        target[key] = value
      }
    })
  }
}
/**
 * @description:获取今天周几
 * @param {string} str
 * @return {*}
 */
export const getNowWeek = () => {
  const dayMark = dayjs().day()
  const arr = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return arr[dayMark]
}
/* 获取日期对应的 周几 */
const weekDayList = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
export const getWeek = (dateStr: string) => {
  if (!dateStr) return ''
  const targetDay = dayjs(dateStr.toString(), 'YYYYMMDD')
  return weekDayList[targetDay.get('day')]
}

export const getNowDate = (targetFormat = 'YYYY-MM-DD') => {
  return dayjs().format(targetFormat)
}
/**
 * 字符串数组排序工具：数字/字母开头在前，中文按拼音排序在后
 * @param arr 待排序的字符串数组
 * @param options 配置项（可选）
 * @param options.ignoreCase 是否忽略字母大小写（默认：false）
 * @param options.locale 中文排序的语言标识（默认：'zh-CN'）
 * @returns 排序后的数组
 */
export const sortWithNumberLetterFirst = (
  arr: string[],
  options?: {
    ignoreCase?: boolean
    locale?: string
  },
): string[] => {
  const { ignoreCase = false, locale = 'zh-CN' } = options || {}

  // 判断首字符是否为数字或字母（包含大小写）
  const isLetterOrNumber = (char: string): boolean => {
    if (!char) return false
    // 正则匹配：0-9、a-z、A-Z
    return /^[0-9a-zA-Z]$/.test(char)
  }

  // 复制原数组避免修改原数据（纯函数）
  return [...arr].sort((a, b) => {
    // 获取首字符
    const firstCharA = a.charAt(0)
    const firstCharB = b.charAt(0)

    // 判断是否为数字/字母，赋予权重（0：数字/字母，1：中文）
    const typeA = isLetterOrNumber(firstCharA) ? 0 : 1
    const typeB = isLetterOrNumber(firstCharB) ? 0 : 1

    // 第一步：按类型权重排序（数字/字母在前，中文在后）
    if (typeA !== typeB) {
      return typeA - typeB
    }

    // 第二步：同类型内排序
    if (typeA === 0) {
      // 数字/字母排序：根据配置决定是否忽略大小写
      const aStr = ignoreCase ? a.toLowerCase() : a
      const bStr = ignoreCase ? b.toLowerCase() : b
      return aStr.localeCompare(bStr)
    }
    // 中文排序：按指定语言的拼音排序
    return a.localeCompare(b, locale)
  })
}
/**
 * 扩展：支持对象数组的排序（根据对象的某个字符串属性排序）
 * @param arr 待排序的对象数组
 * @param key 对象的字符串属性名
 * @param options 配置项（同 sortWithNumberLetterFirst）
 * @returns 排序后的对象数组
 */
export const sortObjectArrayWithKey = <T extends Record<string, any>>(
  arr: T[],
  key: keyof T,
  options?: {
    ignoreCase?: boolean
    locale?: string
  },
): T[] => {
  if (!arr.length || !key) return [...arr]

  // 复用字符串排序逻辑
  const sortedKeys = sortWithNumberLetterFirst(
    arr.map((item) => item[key] as string),
    options,
  )

  // 根据排序后的属性值映射回原对象数组（保持原对象引用）
  return sortedKeys.map((keyVal) => arr.find((item) => item[key] === keyVal) as T)
}

/* 判断设别类型 */
export function judgeClient() {
  const u = navigator.userAgent
  const isAndroid = u.indexOf('Android') > -1 || u.indexOf('Adr') > -1 // 判断是否是 android终端
  const isIOS = !!u.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/) // 判断是否是 iOS终端
  // true,false

  if (isAndroid) {
    return 'Android'
  }
  if (isIOS) {
    return 'IOS'
  }
  return 'PC'
}
/* base64 -> blob */
export function data2Blob(dataUrl: string) {
  const arr: any = dataUrl.split(',')
  const mime: string = arr[0].match(/:(.*?);/)[1]
  const bstr = atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  return new Blob([u8arr], { type: mime })
}
/* blob -> file */
export function blob2File(dataUrl: any, fileName: string) {
  const theBlob: any = data2Blob(dataUrl)
  theBlob.lastModifiedDate = new Date()
  theBlob.name = fileName
  return theBlob
}
/* 判断是不是移动端设备 */
export function isMobile() {
  return /Mobi|Android|iPhone/i.test(navigator.userAgent)
}

// 基金经理取第一个
export function sliceOneString(str: string) {
  if (!str) {
    return ''
  }
  return str.split(',')[0]
}

// 时间只取时分
export function timeToHM(time: string) {
  if (time) {
    return dayjs(time).format('HH:mm')
  }
  return ''
}

// // 20220929
// export const timeBefore = (value: string | number, num: number) => {
//   return dayjs(value).subtract(num, 'year').format('YYYYMMDD')
// }

export function reBytesStr(str: string, len: number) {
  if (!str) return ''
  let num = 0
  let result = ''
  for (let i = 0; i < str.length; i++) {
    num += str.charCodeAt(i) > 255 ? 2 : 1 // 中文两个字节，英文一个字节
    if (num > len) {
      break
    } else {
      result = str.substring(0, i + 1)
    }
  }
  return result
}
/**
 * @description: 将 data与今天相差的时间格式化成 --->  2年又3月
 * @param {any} data
 * @return {*}
 */
export function formatYear(data: any) {
  data = dayjs().diff(data, 'day')
  // eslint-disable-next-line no-bitwise
  const yearC = ~~(data / 365)
  const dayC = data % 365
  return yearC > 0 ? `${yearC}年${dayC}天` : `${dayC}天`
}

// 关于经理图片得处理
export function formatImg(img: string) {
  let temp = ''
  if (!img) {
    temp = ''
  } else if (img.includes('http')) {
    temp = img
  } else if (img) {
    temp = `https://fund.cdollar.cn/resources/dl7-mc/image/${img}.png`
  }
  return temp
}
// https://fund.cdollar.cn/resources/logo/${companyIdThs}.png

// 保留2位小数
/**
 * @description: 保留几位小数
 * @param {any} n  数值
 * @param {number} length 保留几位
 * @return {*}
 */
export function save2dist(n: any, length = 1) {
  if (!n) {
    return 0.0
  }
  const rLength = length + 1

  const b = parseFloat(n).toFixed(rLength)
  return Number(b.substring(0, b.length - 1))
}
/**
 * @description: input限制只能输入小数点后两位
 * @param {any} value
 * @return {*}
 */
export function limitFormatNum(value: any) {
  if (isNoValue(value)) {
    return ''
  }
  return value?.toString().match(/^\d*(\.?\d{0,2})/g)[0]
}
export function limitReg(data: any) {
  return String(data).replace(/[^\a-\z\A-\Z0-9\u4E00-\u9FA5\、]/g, '')
}
export function diffDate(value: string) {
  if (!value) return '--'
  const dateNow = dayjs()
  const datePrev = dayjs(value)
  const minNum = dateNow.diff(datePrev, 'minute')
  const hourNum = dateNow.diff(datePrev, 'hour')
  const dayNum = dateNow.diff(datePrev, 'day')
  //
  if (dayNum > 7) {
    return dayjs(value).format('YYYY-MM-DD HH:mm')
  }
  if (dayNum > 0 && dayNum <= 7) {
    return `${dayNum}天前`
  }
  if (hourNum > 0 && dayNum === 0) {
    return `${hourNum}小时前`
  }
  if (minNum > 0 && hourNum === 0) {
    return `${minNum}分钟前`
  }
  return '刚刚'
}
/**
 * @description: 牛熊卡片底部的时间文字
 * @return {*}
 */
export function nxCardLabel(dataList: any[]) {
  if (!dataList?.length) {
    return []
  }
  let arr: any = []
  switch (dataList.length) {
    case 7:
      arr = [
        dayjs(dataList[1].startDate).format('YYYY/MM/DD'),
        dayjs(dataList[3].startDate).format('YYYY/MM/DD'),
        dayjs(dataList[5].startDate).format('YYYY/MM/DD'),
      ]
      break
    case 6:
      arr = [
        dayjs(dataList[1].startDate).format('YYYY/MM/DD'),
        dayjs(dataList[3].startDate).format('YYYY/MM/DD'),
        dayjs(dataList[5].startDate).format('YYYY/MM/DD'),
      ]
      break
    case 5:
      arr = [
        dayjs(dataList[1].startDate).format('YYYY/MM/DD'),
        dayjs(dataList[2].startDate).format('YYYY/MM/DD'),
        dayjs(dataList[4].startDate).format('YYYY/MM/DD'),
      ]
      break
    case 4:
      arr = [dayjs(dataList[1].startDate).format('YYYY/MM/DD'), dayjs(dataList[3].startDate).format('YYYY/MM/DD')]
      break
    case 3:
      arr = [dayjs(dataList[1].startDate).format('YYYY/MM/DD'), dayjs(dataList[2].startDate).format('YYYY/MM/DD')]
      break
    case 2:
      arr = [dayjs(dataList[1].startDate).format('YYYY/MM/DD')]
      break
    default:
      break
  }
  return arr
}

export function DateFormat(time: any, format: any) {
  if (!time) {
    return '--'
  }
  return dayjs(time).format(format)
}
/**
 * @description: 每年前三月，默认展示近一年  之后是今年来曲线。适用于基金详情，经理详情，基金对比。
 * @return {*}
 */
export function getCurDefaultTimeTag() {
  const now = dayjs() // 获取当前日期
  const month = now.month() + 1 // 获取当前月份
  if (month <= 3) {
    return {
      label: '近一年',
      value: 'YEAR',
    }
  }
  return {
    label: '今年来',
    value: 'THIS_YEAR',
  }
}
/**
 * @description: 下载文件
 * @return
 */
export function downloadExcel(response, title?: string) {
  // const blob = new Blob([response.data], { type: 'application/vnd.ms-excel;charset=utf-8' })
  const blob = new Blob([response.data], { type: response.headers['content-type'] })
  // 创建 URL 对象
  const url = window.URL.createObjectURL(blob)
  // 创建 a 标签并设置其 href 属性为 Blob URL
  const a = document.createElement('a')
  a.href = url
  a.download = decodeURI(response.headers['file-name'] || `${title}.xlsx`)
  // 模拟点击 a 标签触发下载
  document.body.appendChild(a)
  a.click()
  // 清理
  window.URL.revokeObjectURL(url)
  document.body.removeChild(a)
}

/**
 * @description: 格式化数据： 万展示
 * @return
 */
export const formatCount = (value: string | number) => {
  const val = Number(value)
  if (val >= 10000) {
    return `${(val / 10000).toFixed(2)}万`
  }
  return val
}
/**
 * @description: 数值按指定单位转换 + 千分位格式化 + 可选正负号展示
 * @param value 待格式化数值（支持字符串/数字/undefined/null）
 * @param isShow 是否展示单位，默认false
 * @param onlyConvertWhenEnough 是否仅当数值≥1个单位时才转换（默认true：不足不转换；false：强制转换）
 * @param unit 目标单位（支持 '千'/'万'/'亿'，默认无单位 万）
 * @param decimalDigits 保留小数位数（默认2位）
 * @param showSign 是否展示正负号（默认false：不展示；true：正数显示+，负数显示-）
 * @returns 格式化后的字符串（无效值返回 "--"）
 */
export const formatCountNoU = (
  value: string | number | undefined | null,
  isShow = false,
  onlyConvertWhenEnough = false,
  unit = '万',
  decimalDigits = 2,
  showSign = false,
): string => {
  if (value === undefined || value === null || value === '') {
    return '--'
  }

  const val = Number(value)
  if (isNaN(val)) {
    return '--'
  }

  const unitRatioMap: Record<string, number> = {
    千: 1000,
    万: 10000,
    亿: 100000000,
    '': 1,
  }

  const validUnit = unitRatioMap.hasOwnProperty(unit) ? unit : ''
  const ratio = unitRatioMap[validUnit]

  // 核心修复1：正确判断是否需要转换
  const shouldConvert = onlyConvertWhenEnough
    ? Math.abs(val) >= ratio // true：仅≥1单位才转换
    : true // false：强制转换（无论大小）
  const convertedVal = shouldConvert ? val / ratio : val // 按判断结果转换

  // 修复精度问题（toFixed可能产生的尾零和精度误差）
  const processedVal = Number(convertedVal.toFixed(decimalDigits))

  const [integerPart, decimalPart] = processedVal.toString().split('.')
  const isNegative = integerPart.startsWith('-')
  const pureInteger = isNegative ? integerPart.slice(1) : integerPart

  // 整数部分千分位格式化
  const thousandSeparated = pureInteger
    .split('')
    .reverse()
    .reduce((acc, curr, index) => {
      if (index !== 0 && index % 3 === 0) {
        return `${curr},${acc}`
      }
      return `${curr}${acc}`
    }, '')

  // 新增：处理正负号展示逻辑
  let sign = ''
  if (showSign) {
    if (isNegative) {
      sign = '-' // 负数显示 "-"
    } else if (processedVal > 0) {
      sign = '+' // 正数显示 "+"（0不显示符号）
    }
  }
  const finalInteger = `${sign}${thousandSeparated}` // 拼接符号和千分位整数

  // 拼接小数部分（补零到指定位数）
  let temp: string
  if (decimalPart) {
    const processedDecimal = decimalPart.padEnd(decimalDigits, '0').slice(0, decimalDigits)
    temp = `${finalInteger}.${processedDecimal}`
  } else {
    const decimalStr = decimalDigits > 0 ? `.${'0'.repeat(decimalDigits)}` : ''
    temp = `${finalInteger}${decimalStr}`
  }

  // 核心修复2：单位显示逻辑（转换时才显示，匹配isShow）
  const displayUnit = shouldConvert && isShow ? validUnit : ''
  return `${temp}${displayUnit}`
}

/**
 * @description: 当前月 1月前 3月前 6月前 12月前
 * @return
 */
export const monthFirstDay = (value: string, num?: number) => {
  if (!num) {
    return dayjs(value).startOf('month').format('YYYY-MM-DD')
  }
  return dayjs(value).startOf('month').subtract(num, 'month').startOf('month').format('YYYY-MM-DD')
}

/**
 * @description: 格式化数据： 万展示，0展示不足1万
 * @param {string|number} value 需要格式化的数值
 * @return
 */
export const formatNum = (value: string | number) => {
  if (value > 0) {
    return `${value}万`
  }
  return '不足1万'
}

/**
 * @description: 格式化数据： 万展示
 * @param {string|number} value 需要格式化的数值
 * @return
 */
export const formatNumW = (value: number) => {
  const num: number = Number(value)?.toFixed(0)
  if (num >= 0 && num < 10000) {
    return num
  }
  if (num >= 10000 && num < 100000000) {
    return `${(num / 10000)?.toFixed(2)}万`
  }
  if (num >= 100000000) {
    return `${(num / 100000000)?.toFixed(2)}亿`
  }
  return '--'
}

/**
 * @description: 格式化数据： 万展示
 * @param {string|number} value 需要格式化的数值
 * @param {boolean} showSymbol 需要展示 + -
 * @return
 */
export const unitsToW = (value: number, showSymbol = false) => {
  let prefix = ''
  if (showSymbol && value > 0) {
    prefix = '+'
  } else if (showSymbol && value < 0) {
    prefix = '-'
  }
  if (showSymbol) {
    value = `${value}`?.replaceAll('-', '')
  }
  if (value >= 10000000) {
    value /= 10000000
    return `${prefix}${value.toFixed(2)}kw`
  }
  if (value >= 10000) {
    value /= 10000
    return `${prefix}${value.toFixed(2)}w`
  }
  if (value >= 1000) {
    value /= 1000
    return `${prefix}${value.toFixed(2)}k`
  }
  if (value > 0 && value < 1000) {
    // value = assets(value, false, '', true)
    return `${prefix}${value}`
  }
  return '--'
}

// s随机数
export const generateRandomString = () => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length: 6 }, () => characters[Math.floor(Math.random() * characters.length)], '').join('')
}

// tags处理
export const formatTag = (str: string) => {
  return str
    ?.replaceAll('<span>', '')
    ?.replaceAll('</span>', '')
    ?.replaceAll('[', '')
    ?.replaceAll(']', '')
    ?.replaceAll('|', '、')
    ?.replaceAll(',', '、')
    ?.replaceAll('，', '、')
    .split('、')
    .filter((item) => !!item)
}

export const getUserName = () => {
  const rawClient = getCookie('client')
  const clinetName = rawClient ? decodeURIComponent(rawClient) : ''
  const username = getCookie('username') || ''
  const text = `${clinetName} ${username}`.trim()
  if (!text || text.includes('undefined')) return ''
  return text
}
export const getHref = () => {
  const currentHref = location.href
  return currentHref
}
