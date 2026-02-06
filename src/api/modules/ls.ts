import { request } from '@/utils/request'

import url from './url'

export default {
  async promotionAnalysisOverviewList(params: any) {
    return request.post({
      url: url.xhs.promotionAnalysisOverviewList,
      params,
    })
  },
}
