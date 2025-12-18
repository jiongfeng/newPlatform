<template>
  <el-container class="page-layout">
    <!-- 页头 -->
    <el-header
      class="page-header"
      height="51px"
      style="display: flex;"
    >
      <el-row
        type="flex"
        justify="space-between"
        style="width: calc(100% - 100px);"
      >
        <el-col :span="12">
          <el-breadcrumb
            separator="/"
            class="header-item"
          >
            <el-breadcrumb-item
              v-for="(item, index) in breadcrumb"
              :key="index"
            >{{item}}</el-breadcrumb-item>
          </el-breadcrumb>
        </el-col>
        <el-col
          :span="12"
          style="text-align: right;"
        >
          <div class="header-item">
            <slot name="headerRight"></slot>
          </div>
        </el-col>
      </el-row>
      <logo-avatar></logo-avatar>
    </el-header>
    <!-- 内容 -->
    <el-main class="page-main">
      <div class="main-container">
        <slot></slot>
      </div>
    </el-main>
    <!-- 页脚 -->
    <el-footer
      class="page-footer"
      height="auto"
    ><strong>Copyright</strong> © 2017-2021</el-footer>
  </el-container>
</template>

<script>
import LogoAvatar from "@/components/app/LogoAvatar";
export default {
  name: "page-layout",
  components: { LogoAvatar },
  props: {
    custombreadcrumb: {
      type: Array,
      default() {
        return [];
      },
    },
  },
  computed: {
    // 面包屑数据
    breadcrumb() {
      // 自定义面包屑
      if (this.custombreadcrumb != "") {
        return this.custombreadcrumb;
      }
      // 路径 例：mtquery
      let path = this.$router.history.current.path
        .split("/")
        .find((x) => x != "");
      // 左侧导航栏数据
      let firstSubmenu = this.$store.state.app.submenuList;
      if (firstSubmenu.length == 0) {
        return [];
      }
      // 第二个面包屑参数 左侧导航栏secondSubmenu
      let secondTitle = "";
      // 第一个面包屑参数 左侧导航栏firstSubmenu
      let firstTitle = firstSubmenu.find((x) =>
        x.secondSubmenu.find((y) => {
          if (y.menukey == path) {
            secondTitle = y.menunm;
          }
          return y.menukey == path;
        })
      ).menunm;
      return [firstTitle, secondTitle];
    },
  },
  data() {
    return {};
  },
  methods: {},
};
</script>

<style scoped>
/* 整体页面 */
.page-layout {
  width: 100%;
  height: 100%;
  overflow: auto;
}
/* 页面主题 */
.page-layout .page-main {
  font-size: 12px;
  line-height: 1.5;
  padding: 0;
  overflow: unset;
  background-color: #f2f2f2;
}
/* 去掉页脚的页面 */
.main-container {
  padding: 4px 20px 20px;
  position: relative;
  flex: 1 1 auto;
}
/* 页头 */
.page-header {
  font-size: 0;
  line-height: inherit;
  min-height: inherit;
  position: relative;
  border-bottom: 1px solid #dcdfe6;
  width: 100%;
  padding: 10px 20px;
  background-color: #fff;
}
/* 页头内容 */
.header-item {
  display: inline-block;
  vertical-align: middle;
  font-size: 16px;
  font-weight: 700;
  margin-right: 20px;
  /*max-width: 70%;*/
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  height: 30px;
  line-height: 30px;
}
/* 页脚 */
.page-footer {
  font-size: 13px;
  line-height: 18px;
  z-index: 900;
  padding: 10px 20px;
  text-align: center;
  border-top: 1px solid #ddd;
}
</style>
