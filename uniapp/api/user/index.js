import request from "@/utils/request";

/**
 * 更新个人资料
 * @param {*} data
 * @returns
 */
export function updateProfileApi(data) {
  return request({
    url: "/api/user/updateProfile",
    method: "PUT",
    data,
  });
}

/**
 * 修改密码
 * @param {*} data
 * @returns
 */
export function updatePwdApi(data) {
  return request({
    url: "/sys/user/updatePwd",
    method: "PUT",
    data,
  });
}

/**
 * 获取我的评论
 * @param {*} params
 * @returns
 */
export function getMyCommentsApi(params = {}) {
  return request({
    url: "/api/user/comment",
    method: "GET",
    data: params,
  });
}

/**
 * 获取我的回复
 * @param {*} params
 * @returns
 */
export function getMyRepliesApi(params = {}) {
  return request({
    url: "/api/user/myReply",
    method: "GET",
    data: params,
  });
}

/**
 * 删除我的评论
 * @param {*} ids 评论ID数组
 * @returns
 */
export function delMyCommentApi(ids) {
  return request({
    url: `/api/user/delMyComment/${ids.join(",")}`,
    method: "DELETE",
  });
}

/**
 * 获取我的历史记录
 * @param {*} params
 * @returns
 */
export function getMyHistoryApi(params = {}) {
  return request({
    url: "/api/user/history",
    method: "GET",
    data: params,
  });
}

/**
 * 获取我的收藏
 * @param {*} params
 * @returns
 */
export function getMyFavoriteApi(params = {}) {
  return request({
    url: "/api/user/favorite",
    method: "GET",
    data: params,
  });
}
