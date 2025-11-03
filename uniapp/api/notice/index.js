import request from "@/utils/request";

// 获取通知列表
export function getNoticeApi(params) {
  return request({
    url: "/api/notice/getNotice",
    method: "GET",
    data: params || {
      pageNum: 1,
      pageSize: 10,
    },
  });
}

// 获取通知详情
export function getNoticeDetailApi(id) {
  return request({
    url: `/api/notice/getNoticeDetail/${id}`,
    method: "GET",
  });
}
