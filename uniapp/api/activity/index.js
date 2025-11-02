import request from "@/utils/request";

// 获取活动列表
export function getActivityListApi(params) {
  return request({
    url: "/api/activity/list",
    method: "GET",
    data: params,
  });
}

// 用户报名/取消报名活动
export function signUpAndCancelApi(activityId) {
  return request({
    url: `/api/activity/signUpAndCancel/${activityId}`,
    method: "POST",
  });
}

// 获取用户报名状态列表
export function getSignUpListApi(activityIds) {
  return request({
    url: "/api/activity/getSignUpList",
    method: "POST",
    data: activityIds,
  });
}
