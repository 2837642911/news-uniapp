<template>
  <div class="file-download-page">
    <!-- 搜索区域 -->
    <div class="search-section">
      <el-form ref="queryFormRef" :model="searchForm" :inline="true" class="query-form">
        <el-form-item label="文件分类" prop="categoryId">
          <el-select
            v-model="searchForm.categoryId"
            placeholder="选择文件分类"
            clearable
            class="search-select"
          >
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="文件类型" prop="ext">
          <el-select
            v-model="searchForm.ext"
            placeholder="请选择文件类型"
            clearable
            class="search-select"
          >
            <el-option
              v-for="type in fileTypes"
              :key="type.value"
              :label="type.label"
              :value="type.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="文件名" prop="name">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入文件名"
            clearable
            @keyup.enter="handleQuery"
            class="search-input"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon style="margin-right: 8px"><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetQuery">
            <el-icon style="margin-right: 8px"><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 文件预览弹窗 -->
    <el-dialog
      v-model="previewDialogVisible"
      title="文件预览"
      :width="`85%`"
      :before-close="handlePreviewDialogClose"
      destroy-on-close
      class="preview-dialog"
    >
      <div class="preview-content">
        <!-- 预览组件（直接渲染文件） -->
        <FilePreview
          :type="currentPreviewFile.type"
          :src="currentPreviewFile.url"
          height="650px"
          v-model="previewModel"
        />
      </div>
    </el-dialog>

    <!-- 文件列表区域 -->
    <div class="file-list">
      <div class="file-card" v-for="file in fileList" :key="file.id">
        <div class="card-header">
          <div class="file-info">
            <FileIcon :fileType="file.ext" size="24px" />
            <span class="file-name">{{ file.name }}</span>
          </div>
          <el-tag v-if="file.isStick === 1" type="success" size="small">置顶</el-tag>
        </div>
        <div class="card-meta">
          <p><span class="label">分类：</span>{{ getCategoryName(file.categoryId) }}</p>
          <p><span class="label">扩展名：</span>{{ file.ext }}</p>
          <p><span class="label">创建时间：</span>{{ formatDateTime(file.createTime) }}</p>
        </div>
        <!-- 新增「预览」按钮，与下载按钮并列 -->
        <div class="card-actions">
          <el-button
            v-if="file.ext.toLowerCase() !== 'doc'"
            type="text"
            @click="handlePreview(file)"
            class="preview-btn"
          >
            预览文件
          </el-button>
          <el-button type="text" @click="handleDownload(file)">下载文件</el-button>
        </div>
      </div>
    </div>

    <!-- 分页组件 -->
    <el-pagination
      v-model:current-page="pageNum"
      v-model:page-size="pageSize"
      :total="total"
      :page-sizes="[5, 10, 20, 50]"
      layout="total, sizes, prev, pager, next, jumper"
      class="pagination"
      @current-change="handlePageChange"
      @size-change="handleSizeChange"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
// 引入Element Plus组件（新增ElDialog、ElMessage、ElForm、ElFormItem、ElIcon）
import {
  ElSelect,
  ElOption,
  ElInput,
  ElButton,
  ElTag,
  ElPagination,
  ElDialog,
  ElMessage,
  ElForm,
  ElFormItem,
  ElIcon,
} from "element-plus";
import { Search, Refresh } from "@element-plus/icons-vue";

// 引入API和自定义组件（确保FilePreview路径与你的实际封装路径一致）
import { getFileListApi, downloadFile, checkDownload } from "@/api/schoolFile/index.js";
import { getCategoryAllApi } from "@/api/article/index.js";
import FileIcon from "@/components/FileIcon/index.vue";
import FilePreview from "@/components/FilePreview/index.vue"; // 引入封装的预览组件

// 工具库
import dayjs from "dayjs";

// ---------- 原有响应式数据 ----------
const searchForm = ref({
  name: "",
  categoryId: null,
  ext: null,
});
const categories = ref([]);
const fileList = ref([]);
const pageNum = ref(1);
const pageSize = ref(9);
const total = ref(0);

const fileTypes = ref([
  { label: "PDF", value: "pdf" },
  { label: "DOCX", value: "docx" },
  { label: "DOC", value: "doc" },
  { label: "XLSX", value: "xlsx" },
]);

// ---------- 新增：预览相关响应式数据 ----------
const previewDialogVisible = ref(false); // 预览弹窗显示状态
const currentPreviewFile = ref({ url: "", type: "" }); // 当前预览文件信息（地址+类型）

// v-model 绑定的预览状态
const previewModel = ref({
  status: "loading",
  loading: true,
  success: false,
  error: null,
  timestamp: null,
});

// ---------- 原有工具方法 ----------
const formatDateTime = (dateTime) => {
  return dayjs(dateTime).format("YYYY-MM-DD");
};

const getCategoryName = (id) => {
  const target = categories.value.find((cat) => cat.id === id);
  return target ? target.name : "未知分类";
};

// ---------- 新增：预览相关方法 ----------
/**
 * 处理预览按钮点击
 * @param {Object} file - 当前点击的文件对象
 */
const handlePreview = (file) => {
  // 1. 验证文件类型是否支持预览（排除doc文件）
  const supportTypes = ["pdf", "docx", "xlsx"];
  if (!supportTypes.includes(file.ext.toLowerCase())) {
    ElMessage.warning(`不支持${file.ext.toUpperCase()}类型文件预览，请直接下载`);
    return;
  }

  // 2. 设置当前预览文件信息
  currentPreviewFile.value = {
    url: file.url, // 文件预览地址（与下载地址一致，需确保后端支持预览访问）
    type: file.ext.toLowerCase(), // 转换为小写，匹配预览组件的类型要求
  };

  // 3. 显示弹窗
  previewDialogVisible.value = true;
};

// 现在通过 v-model 自动处理预览状态
// 可以监听 previewModel 的变化来处理不同状态
// const handlePreviewRendered = () => {
//   // 预览渲染完成，无需额外处理
// }

// const handlePreviewError = (error) => {
//   ElMessage.error('文件预览失败，请尝试下载查看')
//   console.error('预览错误详情：', error)
// }

// const handlePreviewTimeout = () => {
//   ElMessage.warning('文件预览超时（10秒），已自动关闭预览')
//   previewDialogVisible.value = false
// }

/**
 * 预览弹窗关闭前处理
 */
const handlePreviewDialogClose = () => {
  // 重置预览状态，避免下次打开残留旧数据
  currentPreviewFile.value = { url: "", type: "" };
  previewDialogVisible.value = false;
};

// ---------- 原有接口请求 & 事件处理 ----------
const getFiles = async () => {
  try {
    const res = await getFileListApi({
      ...searchForm.value,
      pageNum: pageNum.value,
      pageSize: pageSize.value,
    });
    if (res.code === 200) {
      fileList.value = res.data.records;
      total.value = res.data.total;
    }
  } catch (err) {
    console.error("获取文件列表失败：", err);
  }
};

// 搜索方法
const handleQuery = () => {
  pageNum.value = 1;
  getFiles();
};

// 重置方法
const resetQuery = () => {
  searchForm.value = {
    name: "",
    categoryId: null,
    ext: null,
  };
  pageNum.value = 1;
  getFiles();
};

const getCategories = async () => {
  try {
    const res = await getCategoryAllApi();
    if (res.code === 200) {
      categories.value = res.data;
    }
  } catch (err) {
    console.error("获取分类失败：", err);
  }
};

// 替换参数和逻辑，增加校验
const handleDownload = async (file) => {
  try {
    const res = await checkDownload(file.id);
    if (res?.data) {
      downloadFile(file.url);
    } else {
      ElMessage.error("文件下载校验失败或无权限");
    }
  } catch (err) {
    ElMessage.error("下载请求异常");
  }
};

const handlePageChange = (currentPage) => {
  pageNum.value = currentPage;
  getFiles();
};

const handleSizeChange = (size) => {
  pageSize.value = size;
  pageNum.value = 1;
  getFiles();
};

// ---------- 初始化 ----------
onMounted(() => {
  getCategories();
  getFiles();
});
</script>

<style scoped lang="scss">
// 原有样式保持不变，新增以下预览相关样式

// 预览弹窗内容区样式
.preview-content {
  width: 100%;
  height: 650px;
  overflow: hidden;
  position: relative;
}

// 预览内容区域样式（v-loading 会自动处理加载状态）

// 调整弹窗样式（避免内容溢出、增加美观度）
.el-dialog__body {
  padding: 16px 24px !important;
  overflow: hidden;
}

.el-dialog__header {
  border-bottom: 1px solid #f2f2f2;
  margin-bottom: 8px;
}

// 移动端弹窗宽度适配
:deep(.preview-dialog) {
  @media (max-width: 768px) {
    width: 95% !important;
    margin: 0 auto;
  }
}

// 文件卡片操作区样式（让预览/下载按钮间距更合理）
.card-actions {
  // 改为flex布局，确保按钮对齐且间距均匀
  display: flex;
  justify-content: flex-end;
  gap: 16px; // 按钮之间的间距
  margin-top: 8px;

  .preview-btn {
    color: #409eff; // 预览按钮蓝色，与下载按钮区分
  }

  // 移动端适配
  @media (max-width: 768px) {
    justify-content: flex-start;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 12px;

    :deep(.el-button) {
      flex: 1;
      min-width: 0;
      padding: 8px 12px;
      font-size: 14px;
    }
  }
}

// 原有样式...
.file-download-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--spacing-sm) var(--spacing-base) 0;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: 1199px) {
    max-width: 100%;
    padding: var(--spacing-sm) var(--spacing-sm) 0;
  }

  @media (max-width: 768px) {
    padding: var(--spacing-sm) var(--spacing-sm) 0;
    overflow-x: hidden;
    max-width: 100vw;
  }

  .search-section {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;
    flex-wrap: wrap;
    padding: 20px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

    .el-form {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
      width: 100%;
    }

    .el-form-item {
      margin-bottom: 0;
    }

    .el-button {
      padding: 8px 20px;
    }

    // 搜索输入框和选择器的响应式宽度
    .search-select {
      width: 150px;
    }

    .search-input {
      width: 240px;
    }

    @media (max-width: 991px) {
      .search-select {
        width: 140px;
      }

      .search-input {
        width: 200px;
      }
    }

    @media (max-width: 768px) {
      padding: 16px;
      gap: 16px;

      .el-form {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      :deep(.el-form--inline) {
        display: flex !important;
        flex-direction: column !important;
      }

      .el-form-item {
        width: 100%;
        margin-bottom: 0;
        display: flex;
        flex-direction: row;
        align-items: center;

        :deep(.el-form-item__label) {
          width: 80px;
          min-width: 80px;
          text-align: left;
          padding-right: 12px;
          line-height: 32px;
          margin-right: 0;
          flex-shrink: 0;
        }

        :deep(.el-form-item__content) {
          flex: 1;
          margin-left: 0;
        }

        :deep(.el-select),
        :deep(.el-input),
        :deep(.search-select),
        :deep(.search-input) {
          width: 100%;
        }

        :deep(.el-select__wrapper),
        :deep(.el-input__wrapper) {
          width: 100%;
        }
      }

      .el-form-item:last-child {
        :deep(.el-form-item__content) {
          display: flex;
          gap: 12px;
          width: 100%;
        }

        :deep(.el-form-item__label) {
          display: none;
        }
      }

      .el-button {
        flex: 1;
        min-width: 0;
      }
    }
  }

  .file-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
    margin-bottom: 24px;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }

  .file-card {
    background: #fff;
    border-radius: 8px;
    padding: 16px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;

      .file-info {
        display: flex;
        align-items: center;
        gap: 8px;
        flex: 1;
        min-width: 0;

        .file-name {
          font-size: 16px;
          font-weight: 500;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }

      .el-tag {
        height: 22px;
        line-height: 22px;
        flex-shrink: 0;
      }
    }

    .card-meta {
      margin-bottom: 8px;
      font-size: 14px;
      color: #666;

      .label {
        color: #333;
        font-weight: 500;
      }

      p {
        margin: 4px 0;
      }
    }

    // 移动端适配
    @media (max-width: 768px) {
      padding: 12px;

      .card-header {
        flex-wrap: wrap;
        gap: 8px;
        align-items: flex-start;

        .file-info {
          min-width: 0;
          flex: 1 1 auto;
          width: 100%;

          .file-name {
            font-size: 15px;
            white-space: normal;
            word-wrap: break-word;
            word-break: break-all;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }

        .el-tag {
          flex-shrink: 0;
        }
      }

      .card-meta {
        font-size: 13px;

        p {
          margin: 3px 0;
        }
      }
    }
  }

  .pagination {
    display: flex;
    justify-content: center;
    margin-top: 16px;
    margin-bottom: 40px;

    // 移动端适配，防止分页组件溢出
    @media (max-width: 768px) {
      width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;

      :deep(.el-pagination) {
        width: 100%;
        justify-content: center;
        flex-wrap: wrap;

        .el-pagination__sizes,
        .el-pagination__total,
        .el-pagination__jump {
          margin: 8px 0;
        }
      }
    }
  }
}
</style>
