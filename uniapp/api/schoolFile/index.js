import request from "@/utils/request";

// 获取文件列表
export function getFileListApi(params) {
  return request({
    url: "/api/schoolFile/list",
    method: "GET",
    data: params,
  });
}

// 检查下载权限
export function checkDownload(id) {
  return request({
    url: `/api/schoolFile/download/${id}`,
    method: "GET",
  });
}
