import request from "@/utils/request";

// 获取文件列表
export function getFileListApi(params) {
  return request({
    url: "/api/schoolFile/list",
    method: "get",
    params,
  });
}
export function checkDownload(id) {
  return request({
    url: `/api/schoolFile/download/${id}`,
    method: "get",
  });
}
// 文件下载（通过URL直接下载）
export function downloadFile(url) {
  window.open(url, "_blank");
}
