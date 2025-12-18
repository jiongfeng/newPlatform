<template>
  <div>
    <div class="logo">
      <el-dropdown @command="handleCommand">
        <div style="display: flex;">
          <el-avatar style="flex: 1;">{{userName}}</el-avatar><i class="el-icon-arrow-down el-icon--right"></i>
        </div>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item command="logout">注销</el-dropdown-item>
          <el-dropdown-item command="changePassword">修改密码</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>

    <changepwd-dialog ref="changepwdDialog"
                      :visible.sync="DialogVisible"></changepwd-dialog>
  </div>

</template>

<script>
import ChangepwdDialog from "./ChangepwdDialog";
export default {
  name: "logo-avatar",
  components: { ChangepwdDialog },
  data () {
    return {
      DialogVisible: false,
      userName: "",
    };
  },
  mounted () {
    this.getUserInfo();
  },
  methods: {
    // 下拉框内容点击事件
    handleCommand (command) {
      switch (command) {
        case "logout":
          this.logout();
          break;
        case "changePassword":
          this.changePassword();
          break;
        default:
          break;
      }
    },
    // 注销
    async logout () {
      const res = await this.$request({
        url: "/Users/userlogout",
        methods: "post",
      });
      if (res.rspcode != "00000") {
        // this.$message.error(res.rspmsg);
        return;
      }
      // this.$cookies.remove("shufu_new_token");
      await this.$store.dispatch("user/logout");
      this.$router.history.push("login");
    },
    // 修改密码
    changePassword () {
      this.DialogVisible = true;
    },
    // 获取用户信息
    async getUserInfo () {
      const res = await this.$request({
        url: "/Users/getcuruserinfo",
        methods: "get",
      });
      if (res.rspcode === "00000") {
        this.userName = res.uname;
      }
      // 有其他用户顶替登录了
      if (res.onlineip) {
        // 注销
        await this.logout();
        // 提示
        this.$message.error(
          "您已在IP:" +
          res.onlineip +
          "登录,如非本人登陆请及时联系管理员进行修改密码或冻结账号"
        );
      }
    },
  },
};
</script>

<style scoped>
.logo {
  height: 100%;
  width: 100px;
  position: relative;
  top: -5px;
  text-align: right;
  background-color: #fff;
}

.el-icon-arrow-down::before {
  line-height: 40px;
}
</style>
