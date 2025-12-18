<template>
  <div id="menu-aside"
       :style="menuAsideStyle">
    <div class="menu__body">
      <el-menu :default-active="active"
               unique-opened
               router
               background-color="#293846"
               text-color="#A7B1C2"
               active-text-color="#fff"
               :collapse="isCollapse"
               class="border-right0"
               :collapse-transition="false">
        <el-submenu v-for="(item,index) in submenuList"
                    :index="item.menukey"
                    :key="index">
          <template slot="title">
            <i :class="item.icon"
               style="margin-right: 10px;"></i>
            <span>{{item.menunm}}</span>
          </template>
          <el-menu-item v-for="(secondItem, secondIndex) in item.secondSubmenu"
                        :index="secondItem.menukey"
                        :key="secondIndex"
                        @click="clickItem(secondItem.menukey)"><i :class="secondItem.icon"
               style="margin-right: 10px;"></i>{{secondItem.menunm}}</el-menu-item>
        </el-submenu>
      </el-menu>
    </div>
    <div class="menu__footer">
      <div class="menu-fold"
           @click="setIsCollapse">
        <div class="menu__fold-icon">
          <i class="menu-icon fa fa-bars"></i>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import XEUtils from "xe-utils";
import { commonWaitingCnt } from "@api/login.js"
export default {
  name: "menu-aside",
  components: {},
  data () {
    return {
      active: "",
    };
  },
  watch: {
    $route (value) {
      let currentPath = value.path.split("/").find((x) => x != "");
      this.active = currentPath;
    },
  },
  computed: {
    // 左侧导航栏数据列表
    submenuList () {
      return this.$store.state.app.submenuList;
    },
    // 左侧导航栏收缩宽度
    menuAsideStyle () {
      if (this.isCollapse) {
        return "width: 64px;";
      }
      return "width: 200px;";
    },
    // 是否收起左侧导航栏
    isCollapse () {
      return this.$store.state.app.isCollapse;
    },
  },
  async mounted () {
    await this.getMenu();
    let currentPath = this.$route.path.split("/").find((x) => x != "");
    if (currentPath) {
      this.active = currentPath;
    }
  },
  methods: {
    // 点击收缩左侧导航栏事件
    setIsCollapse () {
      this.$store.commit("setMenuAsideIsCollapse", !this.isCollapse);
    },
    // 点击左侧导航栏
    clickItem (index) {
      if (this.$router.history.current.fullPath.lastIndexOf("/") != 0) {
        this.$router.history.replace({ path: "/" + index });
      }
    },
    // 获取当前用户的目录
    async getMenu () {
      const res = await this.$request({
        url: "/Users/getUserMenuList",
        method: "post",
      });

      const submenuList = XEUtils.toArrayTree(res.data, {
        key: "menuid",
        parentKey: "pmenuid",
        children: "secondSubmenu",
        sortKey: "sort",
      });
      this.$store.commit("setMenuAsideSubmenuList", submenuList);
    },
  },
};
</script>

<style>
#menu-aside .el-submenu__title {
  height: 46px;
  line-height: 46px;
  font-size: 13px;
  font-weight: 600;
}
</style>

<style scoped>
#menu-aside {
  position: relative;
  display: flex;
  flex-direction: column;
  vertical-align: top;
  overflow-x: hidden;
  height: 100%;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
.menu__body {
  flex: 1 1;
}
.menu__footer {
  display: block;
  width: 100%;
  height: 56px;
  background-color: #262f3e;
}
.menu-fold {
  width: 56px;
  height: 100%;
  bottom: 0;
  left: 0;
  top: auto;
  border: 0;
  z-index: 1000;
  position: relative;
  cursor: pointer;
}

.menu-fold:hover .menu-icon {
  color: #fff;
}

.menu__fold-icon {
  left: 10px;
  top: 10px;
  position: absolute;
  border-radius: 36px;
  background-image: none;
  background-position: inherit;
  background-size: auto;
  width: 36px;
  height: 36px;
}
.menu-icon {
  left: 10px;
  top: 10px;
  position: absolute;
  color: #a7b1c2;
}

.border-right0 {
  border-right: 0;
}

/* 激活的页面 背景高亮 */
.el-menu-item.is-active {
  background: rgb(33, 45, 56) !important;
}

/* 高度改窄 */
.el-menu-item {
  height: 40px;
  line-height: 40px;
  font-size: 13px;
  font-weight: 600;
}
</style>