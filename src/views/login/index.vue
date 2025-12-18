<template>
  <div class="login-container"
       style="background-color: #fafafa;display: flex;
    align-content: center;
    justify-content: center;
    align-items: center;">
    <div class="login-boxshow">
      <div style="display: flex;flex-direction: column;justify-content: space-between;padding:0px 42px;">
        <div style="height: 150px;display: flex;align-items: center;">
          <img src="../../assets/login-images/logo.png"
               alt="">
        </div>
        <div style="height: 450px;display: flex;justify-content: center;align-items: center;">
          <img src="../../assets/login-images/login.png"
               style="width: 415px;max-height: 350px;">
        </div>
      </div>
      <div class="line"></div>
      <div class="xitong-login">
        <el-form ref="loginForm"
                 :model="loginForm"
                 :rules="loginRules"
                 class="login-form"
                 autocomplete="on"
                 label-position="left">
          <div class="title-container">
            <h3 class="title">
              {{ $t("login.title") }}
            </h3>
          </div>

          <el-form-item prop="username"
                        style="border: 1px solid #eee;">
            <span class="svg-container">
              <svg-icon icon-class="user" />
            </span>
            <el-input ref="username"
                      @change="userNameChange"
                      v-model="loginForm.username"
                      :placeholder="$t('login.username')"
                      name="username"
                      type="text"
                      tabindex="1"
                      autocomplete="on" />
          </el-form-item>

          <el-tooltip v-model="capsTooltip"
                      content="Caps lock is On"
                      placement="right"
                      manual>
            <el-form-item prop="password"
                          style="border: 1px solid #eee;">
              <span class="svg-container">
                <svg-icon icon-class="password" />
              </span>
              <el-input :key="passwordType"
                        ref="password"
                        v-model="loginForm.password"
                        :type="passwordType"
                        :placeholder="$t('login.password')"
                        name="password"
                        tabindex="2"
                        autocomplete="on"
                        @keyup.native="checkCapslock"
                        @blur="capsTooltip = false"
                        @keyup.enter.native="handleLogin" />
              <span class="show-pwd"
                    @click="showPwd">
                <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'" />
              </span>
            </el-form-item>
          </el-tooltip>
          <!-- <el-form-item prop="captcha">
        <el-input
          ref="captcha"
          v-model="loginForm.captcha"
          placeholder="图形验证码"
          name="captcha"
          tabindex="3"
          autocomplete="on"
          @keyup.enter.native="handleLogin"
        />
        <div
          @click="refreshCaptcha"
          style="cursor: pointer"
          title="点击刷新验证码"
        >
          <div class="identify">
            <img :src="captchaImg" alt="图形验证码" />
          </div>
        </div>
      </el-form-item>
      <el-form-item v-show="needCode">
        <phoneVerificationCode
          @getCode="getCode"
          :sleep="codeTime"
          :login-form="formData"
        ></phoneVerificationCode>
      </el-form-item> -->

          <el-button :loading="loading"
                     type="primary"
                     style="width: 100%; margin-bottom: 30px"
                     @click.native.prevent="handleLogin">
            {{ $t("login.logIn") }}
          </el-button>
        </el-form>
      </div>
    </div>
    <change-password-dialog ref="changePasswordDialog"
                            :visible.sync="dialogVisible"
                            :o_passwd="loginForm.password"
                            :token="iToken"
                            @clear-password="clearPassword"></change-password-dialog>
  </div>
</template>

<script>
import phoneVerificationCode from "./components/phoneVerificationCode";
import ChangePasswordDialog from "./components/ChangePasswordDialog";
import LangSelect from "@/components/LangSelect";
import SocialSign from "./components/SocialSignin";
import md5 from "js-md5";
import { login, crtCaptcha, isNeedCode } from "@/api/user";

export default {
  name: "Login",
  components: {
    LangSelect,
    SocialSign,
    phoneVerificationCode,
    ChangePasswordDialog,
  },
  data () {
    return {
      loginForm: {
        username: "",
        password: "",
        timestamp: "",
        referrer: "",
        ReturnUrl: "",
        captcha: "", // 图形验证码 add by sys 20220412
        PHPSESSID: "", // 后端的session_id 用于图形验证码匹配 add by sys 20220412
      },
      loginRules: {
        username: [{ required: true, message: "请输入账号", trigger: "blur" }],
        password: [{ required: true, message: "请输入密码", trigger: "blur" }],
        captcha: [{ required: true, message: "请输入图形验证码", trigger: "blur" }],
      },
      formData: {},
      codeTime: 60,
      code: "",
      needCode: false,
      passwordType: "password",
      capsTooltip: false,
      loading: false,
      showDialog: false,
      redirect: undefined,
      otherQuery: {},
      captchaImg: "", // 图形验证码的图  add by sys 20220413

      dialogVisible: false, // 重置密码弹框是否显示
      iToken: "", // 暂存的token
    };
  },
  watch: {
    $route: {
      handler: function (route) {
        const query = route.query;
        if (query) {
          this.redirect = query.redirect;
          this.otherQuery = this.getOtherQuery(query);
        }
      },
      immediate: true,
    },
  },
  created () {
    // window.addEventListener('storage', this.afterQRScan)
  },
  mounted () {
    if (this.loginForm.username === "") {
      this.$refs.username.focus();
    } else if (this.loginForm.password === "") {
      this.$refs.password.focus();
    }
    // this.ifNeedCode();
    // 获取图形验证码 add by sys 20220412 贵州信创环境去掉该步骤 edit by wcy 20230615
    // this.refreshCaptcha();
  },
  destroyed () {
    // window.removeEventListener('storage', this.afterQRScan)
  },
  methods: {
    getCode (code) {
      this.code = code;
    },
    //无需验证码登录，去掉此功能 edit by wcy 20230613
    // async ifNeedCode() {
    //   const res = await isNeedCode();
    //   if (res.rspcode !== "00000") {
    //     return;
    //   }
    //   if (res.isneedcode != "0") {
    //     this.codeTime = res.codetime;
    //   }
    // },
    checkCapslock (e) {
      const { key } = e;
      this.capsTooltip = key && key.length === 1 && key >= "A" && key <= "Z";
    },
    GetQueryString (name) {
      var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
      var r = window.location.search.substr(1).match(reg);
      if (r != null) return decodeURIComponent(r[2]);
      return "";
    },
    showPwd () {
      if (this.passwordType === "password") {
        this.passwordType = "";
      } else {
        this.passwordType = "password";
      }
      this.$nextTick(() => {
        this.$refs.password.focus();
      });
    },
    handleLogin () {
      this.$refs.loginForm.validate(async (valid) => {
        if (valid) {
          this.loading = true;
          let timestamp = new Date().getTime();
          var referrer = document.referrer; // add by sz 20210926 如果获取不到referrer，取当前url，避免空值，本地环境为localhost:7002
          if (
            referrer.length < 1 &&
            this.GetQueryString("ReturnUrl").length < 1
          ) {
            referrer = window.location.host;
          }
          const formData = new FormData();
          formData.append("loginnm", this.loginForm.username);
          formData.append("timestamp", timestamp);
          formData.append("ReturnUrl", this.GetQueryString("ReturnUrl"));
          formData.append("passwd", md5(this.loginForm.password));
          formData.append("code", this.code);
          formData.append("captcha", this.loginForm.captcha);
          formData.append("PHPSESSID", this.loginForm.PHPSESSID);

          this.formData = formData;
          const res = await login(formData);
          // 图形验证码 add by sys 20220412
          if (res.rspmsg == "图形验证码错误") {
            this.refreshCaptcha();
            this.loading = false;
            return;
          }
          if (res.rspcode == "00000") {
            if (["123456", "123456a"].indexOf(this.loginForm.password) != -1) {
              // 初始密码
              this.iToken = res.token;
              this.openChangePasswordDialog();
              this.loading = false;
            } else {
              await this.$store.dispatch("user/login", res.token);
              this.$router.push({ path: "/dashboard/index" }); // 修改页面(原来为mtquery) add by zhy 20230919
              this.loading = false;
            }
          } else if (res.rspcode == "010001") {
            this.needCode = true;
            this.loading = false;
          } else if (res.rspcode == "021002") {
            // 密码错误
            await this.clearPassword();
            this.loading = false;
          } else {
            this.loading = false;
          }
        } else {
          return false;
        }
      });
    },
    userNameChange () {
      this.needCode = false;
      this.code = "";
    },
    getOtherQuery (query) {
      return Object.keys(query).reduce((acc, cur) => {
        if (cur !== "redirect") {
          acc[cur] = query[cur];
        }
        return acc;
      }, {});
    },
    // 打开修改密码弹出框
    openChangePasswordDialog () {
      this.dialogVisible = true;
    },
    // 刷新图形验证码 add by sys 20220412
    async refreshCaptcha () {
      this.loginForm.captcha = "";
      this.loginForm.PHPSESSID = "";
      const res = await crtCaptcha();
      if (res.data instanceof Blob) {
        this.loginForm.PHPSESSID = res.headers["x-phpsessid"];
        this.captchaImg = URL.createObjectURL(res.data);
      } else {
        this.$message.error("图形验证码刷新失败");
      }
    },
    // 清空密码
    async clearPassword () {
      this.loginForm.password = "";
      await this.$nextTick();
      this.$refs.password.focus();
    },
  },
};
</script>

<style lang="scss">
/* 修复input 背景不协调 和光标变色 */
/* Detail see https://github.com/PanJiaChen/vue-element-admin/pull/927 */

$bg: #283443;
$light_gray: #fff;
$cursor: #fff;

@supports (-webkit-mask: none) and (not (cater-color: $cursor)) {
  .login-container .el-input input {
    // color: $cursor;
  }
}

/* reset element-ui css */
.login-container {
  .el-input {
    display: inline-block;
    height: 47px;
    width: 85%;

    input {
      // background: transparent;
      border: 0px;
      // -webkit-appearance: none;
      border-radius: 0px;
      padding: 12px 5px 12px 15px;
      // color: $light_gray;
      height: 47px;
      // caret-color: $cursor;

      &:-webkit-autofill {
        // box-shadow: 0 0 0px 1000px $bg inset !important;
        // -webkit-text-fill-color: $cursor !important;
        box-shadow: 0 0 0px 1000px white inset !important;
      }
    }
  }

  .el-form-item {
    border: 1px solid rgba(255, 255, 255, 0.1);
    // background: rgba(0, 0, 0, 0.1);
    border-radius: 5px;
    // color: #454545;
  }
}
</style>

<style lang="scss" scoped>
$bg: #2d3a4b;
$dark_gray: #889aa4;
$light_gray: #eee;

.login-container {
  min-height: 100%;
  width: 100%;
  background-color: $bg;
  overflow: hidden;

  .login-form {
    position: relative;
    width: 520px;
    max-width: 100%;
    padding: 0px 35px 0;
    margin: 0 auto;
    overflow: hidden;
    background-color: #fff;
  }

  .tips {
    font-size: 14px;
    color: #fff;
    margin-bottom: 10px;

    span {
      &:first-of-type {
        margin-right: 16px;
      }
    }
  }

  .svg-container {
    padding: 6px 5px 6px 15px;
    color: $dark_gray;
    vertical-align: middle;
    width: 30px;
    display: inline-block;
  }

  .title-container {
    position: relative;

    .title {
      font-size: 26px;
      // color: $light_gray;
      margin: 0px auto 40px auto;
      text-align: center;
      font-weight: bold;
    }

    .set-language {
      color: #fff;
      position: absolute;
      top: 3px;
      font-size: 18px;
      right: 0px;
      cursor: pointer;
    }
  }

  .show-pwd {
    position: absolute;
    right: 10px;
    top: 7px;
    font-size: 16px;
    color: $dark_gray;
    cursor: pointer;
    user-select: none;
  }

  .thirdparty-button {
    position: absolute;
    right: 0;
    bottom: 6px;
  }

  @media only screen and (max-width: 470px) {
    .thirdparty-button {
      display: none;
    }
  }
}

/* 图形验证码的盒子 add by sys 20220412 */
.identify {
  min-width: 100px;
  position: absolute;
  right: 0;
  top: 0;
  padding-left: 10px;
}

.identify > img {
  height: 46px;
}
.login-boxshow {
  height: 600px;
  display: flex;
  width: 1000px;
  padding: 40px 0;
  margin: 0 auto;
  align-items: center;
  background: #fff;
  box-shadow: 0 2px 30px #5f6f7c17;
}
.xitong-login {
  width: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}
.line {
  height: 450px;
  width: 1px;
  background-color: #eee;
}
</style>
