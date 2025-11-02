import request from "@/utils/request";

/**
 * 登录
 * @param {*} data
 * @returns
 */
export function loginApi(data) {
  return request({
    url: "/auth/login",
    method: "post",
    data,
  });
}

/**
 * 退出登录
 * @returns
 */
export function logoutApi() {
  return request({
    url: "/auth/logout",
    method: "post",
  });
}

/**
 * 获取用户信息
 */
export function getUserInfoApi() {
  return request({
    url: "/auth/info",
    method: "get",
    data: {
      source: "uniapp",
    },
  });
}

/**
 * 发送邮箱验证码
 */
export function sendEmailCodeApi(email) {
  return request({
    url: "/api/sendEmailCode",
    method: "get",
    data: {
      email: email,
    },
  });
}
