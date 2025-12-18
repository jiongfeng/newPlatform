<template>
  <div class="navbar">
    <hamburger id="hamburger-container"
               :is-active="sidebar.opened"
               class="hamburger-container"
               @toggleClick="toggleSideBar" />
    <breadcrumb id="breadcrumb-container"
                class="breadcrumb-container" />
    <div class="right-menu">
      <template v-if="device !== 'mobile'">
        <!-- <search id="header-search" class="right-menu-item" /> -->
        <screenfull id="screenfull"
                    class="right-menu-item hover-effect" />
        <div class="right-menu-item">
          欢迎来到贵州农信全网码号短信服务平台 v{{ version }}
        </div>
      </template>
      <el-dropdown class="avatar-container right-menu-item hover-effect"
                   trigger="click">
        <div class="avatar-wrapper">
          <img :src="avatar"
               class="user-avatar" />
          <i class="el-icon-caret-bottom" />
        </div>
        <el-dropdown-menu slot="dropdown">
          <router-link to="/profile/index">
            <el-dropdown-item> 个人中心 </el-dropdown-item>
          </router-link>
          <el-dropdown-item @click.native="showDialog"> 更新公告 </el-dropdown-item>
          <el-dropdown-item divided
                            @click.native="logout">
            <span style="display: block">退出登录</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
    <show-version-dialog :visible.sync="visibleShowVersionDialog"></show-version-dialog>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import Breadcrumb from "@/components/Breadcrumb";
import Hamburger from "@/components/Hamburger";
import ErrorLog from "@/components/ErrorLog";
import Screenfull from "@/components/Screenfull";
import SizeSelect from "@/components/SizeSelect";
import LangSelect from "@/components/LangSelect";
import Search from "@/components/HeaderSearch";
import ShowVersionDialog from "@/views/documentation/component/ShowVersionDialog.vue";
import { getVersionList } from "@/api/version";

export default {
  components: {
    Breadcrumb,
    Hamburger,
    ErrorLog,
    Screenfull,
    SizeSelect,
    LangSelect,
    Search,
    ShowVersionDialog,
  },
  computed: {
    ...mapGetters(["sidebar", "avatar", "device", "version"]),
  },
  data () {
    return {
      visibleShowVersionDialog: false,
    };
  },
  async mounted () {
    const res = await getVersionList();
    let versionList = res.list;
    versionList.sort(this.sortByVersion);
    await this.$store.dispatch("app/setVersion", versionList[0].version);
  },
  methods: {
    toggleSideBar () {
      this.$store.dispatch("app/toggleSideBar");
    },
    async logout () {
      await this.$store.dispatch("user/logout");
      this.$router.push(`/login?redirect=${this.$route.fullPath}`);
    },
    showDialog () {
      this.visibleShowVersionDialog = true;
    },
    // 排序
    sortByVersion (x, y) {
      let v1 = x.version;
      let v2 = y.version;
      if (v1 === v2) {
        return 0;
      }

      const vs1 = v1.split(".").map((a) => parseInt(a));
      const vs2 = v2.split(".").map((a) => parseInt(a));

      const length = Math.min(vs1.length, vs2.length);
      for (let i = 0; i < length; i++) {
        if (vs1[i] > vs2[i]) {
          return -1;
        } else if (vs1[i] < vs2[i]) {
          return 1;
        }
      }

      if (length === vs1.length) {
        return 1;
      } else {
        return -1;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.navbar {
  height: 50px;
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);

  .hamburger-container {
    line-height: 46px;
    height: 100%;
    float: left;
    cursor: pointer;
    transition: background 0.3s;
    -webkit-tap-highlight-color: transparent;

    &:hover {
      background: rgba(0, 0, 0, 0.025);
    }
  }

  .breadcrumb-container {
    float: left;
  }

  .errLog-container {
    display: inline-block;
    vertical-align: top;
  }

  .right-menu {
    float: right;
    height: 100%;
    line-height: 50px;

    &:focus {
      outline: none;
    }

    .right-menu-item {
      display: inline-block;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      color: #5a5e66;
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: background 0.3s;

        &:hover {
          background: rgba(0, 0, 0, 0.025);
        }
      }
    }

    .avatar-container {
      margin-right: 30px;

      .avatar-wrapper {
        margin-top: 5px;
        position: relative;

        .user-avatar {
          cursor: pointer;
          width: 40px;
          height: 40px;
          border-radius: 10px;
        }

        .el-icon-caret-bottom {
          cursor: pointer;
          position: absolute;
          right: -20px;
          top: 25px;
          font-size: 12px;
        }
      }
    }
  }
}
</style>
