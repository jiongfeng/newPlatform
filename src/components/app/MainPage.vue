<template>
  <!-- 这里写导航布局 -->
  <el-container
    id="mainPage"
    class="h100"
  >
    <el-container class="main-height">
      <el-aside
        width=""
        class="aside"
        v-show="isShowAside"
      >
        <!-- 侧面导航栏 -->
        <menu-aside class="main-height" />
      </el-aside>
      <el-container>
        <!-- 主页面 -->
        <router-view />
      </el-container>
    </el-container>
  </el-container>
</template>

<script>
import MenuAside from "./MenuAside.vue";
export default {
  name: "main-page",
  components: {
    MenuAside,
  },
  computed: {
    isShowAside() {
      if (this.$store.state.app.activeIndex == "index") {
        return false;
      }
      return true;
    },
  },
  data() {
    return {};
  },
  methods: {},
};
</script>

<style scoped>
.h100 {
  height: 100%;
}

.main-height {
  height:100%;
}

.el-header {
  padding: 0;
  display: flex;
}

.aside {
  background-color: #293846;
}
</style>
