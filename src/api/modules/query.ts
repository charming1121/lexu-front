import { request } from '@/utils/request'

import url from './url'

/**
 * 生成BaseAuth参数
 * @param channel 渠道标识
 * @returns BaseAuth对象
 */
function generateBaseAuth(channel: string = 'huitianfu') {
  const timestamp = Date.now()
  // TODO: sign签名生成逻辑需要根据实际业务规则实现
  // 这里暂时使用固定值，后续需要替换为实际的签名生成算法
  const sign = 'ABDWG'
  const version = '1.0.0'

  return {
    channel,
    version,
    timestamp,
    sign,
  }
}

export default {
  /**
   * 查询内容列表（实际接口）
   * @param params 请求参数
   * @returns 内容列表
   */
  async contentList(params: any) {
    const baseAuth = generateBaseAuth(params.channel)
    
    // 确保pageNum和pageSize是数字类型
    const pageNum = Number(params.pageNum) || 1
    const pageSize = Number(params.pageSize) || 8
    
    const requestParams: Record<string, any> = {
      ...baseAuth,
      pageNum,
      pageSize,
      materialType: params.materialType || '',
      platform: params.platform || '', // 渠道：antfortune、wechat、xiaohongshu
      publisherName: params.publisherName || '',
      publishTimeStart: params.publishTimeStart || '',
      publishTimeEnd: params.publishTimeEnd || '',
    }

    // 关键：按帖子ID查询详情/封面
    if (params.articleId) {
      requestParams.articleId = params.articleId
    }
    // 可选：按媒体类型过滤（image/video）
    if (params.mediaType) {
      requestParams.mediaType = params.mediaType
    }
    
    // 打印请求参数，便于调试
    console.log('发送请求参数:', requestParams)
    
    return request.post(
      {
        url: url.query.contentList,
        params: requestParams,
      },
      {
        apiUrl: '', // 使用空字符串，通过Vite代理访问
        isJoinPrefix: false,
      },
    )
  },

  /**
   * 查询内容材料列表
   * @param params 请求参数
   * @returns 材料列表
   */
  async materialList(params: any) {
    const baseAuth = generateBaseAuth(params.channel)
    const requestParams = {
      ...baseAuth,
      pageNum: params.pageNum || 1,
      pageSize: params.pageSize || 8,
      materialType: params.materialType || '',
      platform: params.platform || '',
      publisherName: params.publisherName || '',
      publishTimeStart: params.publishTimeStart || '',
      publishTimeEnd: params.publishTimeEnd || '',
    }
    return request.post(
      {
        url: url.query.materialList,
        params: requestParams,
      },
      {
        apiUrl: '', // 使用空字符串，通过Vite代理访问
        isJoinPrefix: false,
      },
    )
  },

  /**
   * 查询内容标签列表
   * @param params 请求参数
   * @returns 标签列表
   */
  async tagList(params: any = {}) {
    const baseAuth = generateBaseAuth(params.channel)
    return request.get(
      {
        url: url.query.tagList,
        params: {
          ...baseAuth,
          ...params,
        },
      },
      {
        apiUrl: '', // 使用空字符串，通过Vite代理访问
        isJoinPrefix: false,
      },
    )
  },

  /**
   * 查询相关机构列表
   * @param params 请求参数
   * @returns 机构列表
   */
  async publisherList(params: any = {}) {
    const baseAuth = generateBaseAuth(params.channel)
    return request.get(
      {
        url: url.query.publisherList,
        params: {
          ...baseAuth,
          ...params,
        },
      },
      {
        apiUrl: '', // 使用空字符串，通过Vite代理访问
        isJoinPrefix: false,
      },
    )
  },

  /**
   * 查询文章帖子列表（主要通过 articleId 进行页面内容查询）
   * @param params 请求参数
   * @returns 文章列表
   */
  async articleList(params: any) {
    const baseAuth = generateBaseAuth(params.channel)
    const pageNum = Number(params.pageNum) || 1
    const pageSize = Number(params.pageSize) || 8

    const requestParams: Record<string, any> = {
      ...baseAuth,
      pageNum,
      pageSize,
      platform: params.platform || '',
      publisherName: params.publisherName || '',
      contentCarrier: params.contentCarrier || '',
      tag: params.tag || '',
      sw1: params.sw1 || '',
    }

    if (params.articleId) {
      requestParams.articleId = params.articleId
    }
    if (params.publishTimeStart) {
      requestParams.publishTimeStart = params.publishTimeStart
    }
    if (params.publishTimeEnd) {
      requestParams.publishTimeEnd = params.publishTimeEnd
    }

    return request.post(
      {
        url: url.query.articleList,
        params: requestParams,
      },
      {
        apiUrl: '',
        isJoinPrefix: false,
      },
    )
  },
}