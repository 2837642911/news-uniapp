import request from '@/utils/request.js'

export function getNoticeApi(params) {
  return request({
    url: '/api/notice/getNotice',
    method: 'get',
    params: params || {
      pageNum: 1,
      pageSize: 5
    }
  })
}

export function getNoticeDetailApi(id) {
  return request({
    url: `/api/notice/getNoticeDetail/${id}`,
    method: 'get'
  })
}
