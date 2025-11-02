// 统一API入口文件
import * as articleAPI from "./article/index.js";
import * as authAPI from "./auth/index.js";
import * as noticeAPI from "./notice/index.js";

// 导出评论相关函数
export {
  getCommentsApi,
  addCommentApi,
  getMyCommentsApi,
} from "./comment/index.js";

export { articleAPI, authAPI, noticeAPI };
