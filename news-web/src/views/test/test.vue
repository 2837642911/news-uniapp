<template>
  <div v-loading="loading">
    <vue-office-docx
      :src="docx"
      style="height: 100vh;"
      v-model="previewModel"
    />
  </div>
</template>

<script>
//引入VueOfficeDocx组件
import VueOfficeDocx from '@vue-office/docx'
console.log(VueOfficeDocx)
//引入相关样式
import '@vue-office/docx/lib/index.css'
export default {
  name: "VueOfficeDocxDemo",
  components: {
    VueOfficeDocx
  },
  data() {
    return {
      loading: true,
      docx: '/test.docx',
      previewModel: {
        status: 'loading',
        loading: true,
        success: false,
        error: null,
        timestamp: null
      }
    }
  },
  methods: {
    // 现在通过 v-model 自动处理预览状态
    // renderedHandler() {
    //   this.loading = false;
    //   console.log("渲染完成")
    // },
    // errorHandler() {
    //   this.loading = false;
    //   console.log("渲染失败")
    // }
  },
  watch: {
    previewModel: {
      handler(newVal) {
        if (newVal.status === 'rendered') {
          this.loading = false;
          console.log("渲染完成")
        } else if (newVal.status === 'error') {
          this.loading = false;
          console.log("渲染失败")
        }
      },
      deep: true
    }
  }
};
</script>

<style scoped>

</style>
