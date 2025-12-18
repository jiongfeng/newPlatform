<template>
  <div class="app-container">
    <el-tabs type="border-card"
             v-model="activeName"
             @tab-click="handleClick">
      <el-tab-pane label="plain协议"
                   name="shufu-plain">
        <div class="markdown-body"
             v-html="content"></div>
      </el-tab-pane>
      <el-tab-pane label="smsapi协议"
                   name="shufu-smsapi">
        <div class="markdown-body"
             v-html="content"></div>
      </el-tab-pane>
      <el-tab-pane label="gznx协议"
                   name="shufu-interface">
        <div class="markdown-body"
             v-html="content"></div>
      </el-tab-pane>
      <el-tab-pane label="三要素接口协议"
                   name="shufu-inter">
        <div class="markdown-body"
             v-html="content"></div>
      </el-tab-pane>
      <el-tab-pane label="错误信息码表"
                   name="error-code">
        <div class="markdown-body"
             v-html="content"></div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import DropdownMenu from '@/components/Share/DropdownMenu'
// import {getVersionList} from "@/api/version";
import 'highlight.js/styles/github.css'
// 其他元素使用 github 的样式
// import 'github-markdown-css'
import '@/assets/markdown_css/github-markdown.css'
const MarkdownIt = require("markdown-it");

export default {
  name: 'Documentation',
  components: { DropdownMenu },
  data () {
    return {
      // versionList: [],
      // dialogVisible: false,
      content: "",
      activeName: "shufu-plain"
    }
  },
  mounted () {
    this.showContent(this.activeName);
  },
  methods: {
    // async showVersionDialog() {
    //   const res = await getVersionList()
    //   this.versionList = res.list;
    //   this.versionList.sort(this.sortByVersion)
    //   this.dialogVisible = true;
    // },
    // sortByVersion(x,y){
    //   let v1 = x.version;
    //   let v2 = y.version;
    //   if (v1 === v2) {
    //     return 0;
    //   }
    //
    //   const vs1 = v1.split(".").map(a => parseInt(a));
    //   const vs2 = v2.split(".").map(a => parseInt(a));
    //
    //   const length = Math.min(vs1.length, vs2.length);
    //   for (let i = 0; i < length; i++) {
    //     if (vs1[i] > vs2[i]) {
    //       return -1;
    //     } else if (vs1[i] < vs2[i]) {
    //       return 1;
    //     }
    //   }
    //
    //   if (length === vs1.length) {
    //     return 1;
    //   } else {
    //     return -1;
    //   }
    // },
    handleClick (tab, event) {
      this.showContent(tab.name)
    },
    // 显示文档内容
    showContent (mdName) {
      const xhr = new XMLHttpRequest();
      xhr.open("GET", `/docs/${mdName}.md`, false);
      xhr.overrideMimeType("text/html;charset=utf 8");
      xhr.send(null);
      if (this.isJSON(xhr.responseText)) {
        this.content = new MarkdownIt().render(`# 未找到${mdName}.md文档`);
      } else {
        this.content = new MarkdownIt().render(xhr.responseText);
      }
    },
    // 判断str是否为json
    isJSON (str) {
      if (typeof str == "string") {
        try {
          JSON.parse(str);
          return true;
        } catch (e) {
          return false;
        }
      }
    },
  }
}
</script>

<style lang="scss" scoped>
@media (prefers-color-scheme: dark) {
  .markdown-body {
    background-color: #fff;
    color: #333333;
    //夜间模式下，修改表格背景变黑问题 add by zhy 20231025
    ::v-deep pre {
      background-color: #f5f5f5;
    }
    ::v-deep table tr {
      background-color: #fff;
    }
  }
}
</style>
