<template>
  <el-form :model="resetPwdForm" :rules="resetPwdFormRules" ref="resetPwdForm" label-width="100px">
    <el-form-item label="原密码" prop="oldPwd">
      <el-input :type="passwordType" v-model="resetPwdForm.oldPwd" />
      <span class="show-pwd" @click="showPwd('oldPwd')">
        <svg-icon :icon-class="passwordType === 'password' ? 'eye' : 'eye-open'" />
      </span>
    </el-form-item>
    <el-form-item label="新密码" prop="newPwd">
      <el-input :type="newPwdType" v-model="resetPwdForm.newPwd" />
      <span class="show-pwd" @click="showPwd('newPwd')">
        <svg-icon :icon-class="newPwdType === 'password' ? 'eye' : 'eye-open'" />
      </span>
    </el-form-item>
    <el-form-item label="确认新密码" prop="repeatPwd">
      <el-input :type="repeatPwdType" v-model="resetPwdForm.repeatPwd" />
      <span class="show-pwd" @click="showPwd('repeatPwd')">
        <svg-icon :icon-class="repeatPwdType === 'password' ? 'eye' : 'eye-open'" />
      </span>
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="submit('resetPwdForm')" :loading="loading">修改密码</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import md5 from "js-md5";
import { changeUserPwd } from "@/api/user";
export default {
  props: {
    user: {
      type: Object,
      default: () => {
        return {
          name: "",
          email: "",
        };
      },
    },
  },
  data() {
    return {
      loading: false,
      passwordType: "password",
      newPwdType: "password",
      repeatPwdType: "password",
      resetPwdForm: {
        oldPwd: "",
        newPwd: "",
        repeatPwd: "",
      },
      resetPwdFormRules: {
        oldPwd: [{ required: true, message: "请输入原密码", trigger: "blur" }],
        newPwd: [
          { required: true, message: "请输入新密码", trigger: "blur" },
          // 用户密码必须为8-16位长度密码 add by sys 20221008
          { min: 8, max: 16, message: "请输入8~16长度的密码" },
          { validator: this.validateNewPwd, trigger: "change" },
        ],
        repeatPwd: [
          { required: true, message: "请再次输入密码", trigger: "blur" },
          { validator: this.validateRepeatPwd, trigger: "blur" },
        ],
      },
    };
  },
  methods: {
    validateNewPwd(rule, value, callback) {
      if (value === "") {
        callback(new Error("请输入密码"));
      }
      if (this.resetPwdForm.repeatPwd !== "") {
        this.$refs.resetPwdForm.validateField("repeatPwd");
      }
      // 必须包含数字、字母、特殊字符 add by sys 20221008
      if (!/[0-9]/g.test(value)) {
        callback(new Error("密码必须包含数字、字母、特殊字符"));
      }
      if (!/[a-zA-Z]/g.test(value)) {
        callback(new Error("密码必须包含数字、字母、特殊字符"));
      }
      if (!/[\`\-\=\[\]\\\;\'\,\.\/\~\!\@\#\$\%\^\&\*\(\)\_\+\{\}\|\:\"\<\>\?]/g.test(value)) {
        callback(new Error("密码必须包含数字、字母、特殊字符"));
      }
      callback();
    },
    validateRepeatPwd(rule, value, callback) {
      if (value === "") {
        callback(new Error("请再次输入密码"));
      } else if (value !== this.resetPwdForm.newPwd) {
        callback(new Error("两次输入密码不一致!"));
      } else {
        callback();
      }
    },
    showPwd(label) {
      switch (label) {
        case "oldPwd":
          if (this.passwordType === "password") {
            this.passwordType = "";
          } else {
            this.passwordType = "password";
          }
          break;
        case "newPwd":
          if (this.newPwdType === "password") {
            this.newPwdType = "";
          } else {
            this.newPwdType = "password";
          }
          break;
        case "repeatPwd":
          if (this.repeatPwdType === "password") {
            this.repeatPwdType = "";
          } else {
            this.repeatPwdType = "password";
          }
          break;
        default:
          break;
      }
    },
    async submit(formName) {
      this.loading = true;
      const { valid, object } = await new Promise((resolve) => this.$refs[formName].validate((valid, object) => resolve({ valid, object })));
      if (!valid) {
        let errStr = "验证错误！";
        for (let index in object) {
          errStr += object[index][0].message;
          break;
        }
        this.$message.error(errStr);
        this.loading = false;
        return;
      }
      let data = paramsToFormData({
        o_passwd: md5(this.resetPwdForm.oldPwd),
        n_passwd: md5(this.resetPwdForm.newPwd),
        re_npasswd: md5(this.resetPwdForm.repeatPwd),
        // rowpasswd: this.resetPwdForm.newPwd,
      });
      const res = await changeUserPwd(data);
      if (res.rspcode == "00000") {
        this.$message.success("修改成功，跳转至登录页");
        this.loading = false;
        await this.$store.dispatch("user/logout");
        this.$router.push(`/login?redirect=${this.$route.fullPath}`);
      }
      this.loading = false;
    },
  },
};
</script>
<style lang="scss" scoped>
$dark_gray: #889aa4;

.show-pwd {
  position: absolute;
  margin-left: 10px;
  top: 7px;
  font-size: 16px;
  color: $dark_gray;
  cursor: pointer;
  user-select: none;
}
.el-input {
  width: 50%;
}
</style>
