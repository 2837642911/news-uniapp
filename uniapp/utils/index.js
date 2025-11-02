/**
 * 工具函数集合
 */

import dayjs from "dayjs";

/**
 * 格式化日期
 * @param {Date|string|number} date 日期
 * @param {string} format 格式
 * @returns {string}
 */
export function formatDate(date, format = "YYYY-MM-DD HH:mm:ss") {
  if (!date) return "";
  return dayjs(date).format(format);
}

/**
 * 格式化相对时间
 * @param {Date|string|number} date 日期
 * @returns {string}
 */
export function formatRelativeTime(date) {
  if (!date) return "";

  const now = dayjs();
  const target = dayjs(date);
  const diff = now.diff(target, "second");

  if (diff < 60) {
    return "刚刚";
  } else if (diff < 3600) {
    return `${Math.floor(diff / 60)}分钟前`;
  } else if (diff < 86400) {
    return `${Math.floor(diff / 3600)}小时前`;
  } else if (diff < 2592000) {
    return `${Math.floor(diff / 86400)}天前`;
  } else {
    return target.format("YYYY-MM-DD");
  }
}

/**
 * 防抖函数
 * @param {Function} fn 函数
 * @param {number} delay 延迟时间
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

/**
 * 节流函数
 * @param {Function} fn 函数
 * @param {number} delay 延迟时间
 * @returns {Function}
 */
export function throttle(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    if (!timer) {
      timer = setTimeout(() => {
        fn.apply(this, args);
        timer = null;
      }, delay);
    }
  };
}

/**
 * 显示加载提示
 * @param {string} title 提示文字
 */
export function showLoading(title = "加载中...") {
  uni.showLoading({
    title,
    mask: true,
  });
}

/**
 * 隐藏加载提示
 */
export function hideLoading() {
  uni.hideLoading();
}

/**
 * 显示成功提示
 * @param {string} title 提示文字
 */
export function showSuccess(title = "操作成功") {
  uni.showToast({
    title,
    icon: "success",
    duration: 2000,
  });
}

/**
 * 显示错误提示
 * @param {string} title 提示文字
 */
export function showError(title = "操作失败") {
  uni.showToast({
    title,
    icon: "none",
    duration: 2000,
  });
}
