import request from '@/utils/request'

// 获取评论列表
export function getCommentsApi(params) {
  return request({
    url: '/api/comment/list',
    method: 'get',
    params: {
      ...params
    }
  })
}

// 添加评论
export function addCommentApi(data) {
  return request({
    url: '/api/comment/add',
    method: 'post',
    data
  })
}


// 获取我的评论
export function getMyCommentsApi(params) {
  return request({
    url: '/api/user/comment',
    method: 'get',
    params
  })
}
