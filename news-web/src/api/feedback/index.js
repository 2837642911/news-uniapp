import request from '@/utils/request'

// 获取个人反馈列表
export function getProfileFeedbackApi(params = {}) {
  return request({
    url: '/sys/feedback/profile',
    method: 'get',
    params: {
      pageNum: 1,
      pageSize: 10,
      ...params
    }
  })
}

// 添加反馈
export function addFeedbackApi(data) {
  return request({
    url: '/sys/feedback/add',
    method: 'post',
    data
  })
}
