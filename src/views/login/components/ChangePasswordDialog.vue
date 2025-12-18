<template>
  <el-dialog :visible="visible"
             @close="close"
             width="40%"
             :close-on-click-modal="false"
             append-to-body>
    <template #title>
      修改密码<span style="color: #909399">（您的密码为<span style="color: #E6A23C">初始密码</span>，请修改）</span>
    </template>
    <el-form :model="formModel"
             :rules="rules"
             label-width="100px"
             ref="formModel"
             v-loading="showModel.loading">
      <el-form-item label="新密码"
                    prop="n_passwd">
        <el-input v-model="formModel.n_passwd"
                  show-password></el-input>
      </el-form-item>
      <el-form-item label="确认密码"
                    prop="re_npasswd">
        <el-input v-model="formModel.re_npasswd"
                  show-password></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary"
                 @click="submitForm('formModel')"
                 :disabled="showModel.loading">提交更改</el-button>
    </template>
  </el-dialog>
</template>

<script>
import md5 from 'js-md5';
import { changePassword } from "@/api/login";
export default {
  name: "change-password-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    o_passwd: {
      type: String,
      default () {
        return "";
      },
    },
    token: {
      type: String,
      default () {
        return "";
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        await this.$nextTick();
        this.resetForm("formModel");
      }
    },
  },
  data () {
    const that = this;
    return {
      formModel: {
        n_passwd: "",
        re_npasswd: "",
      },
      rules: {
        n_passwd: [
          { required: true, message: "请输入新密码", trigger: "blur" },
          // 用户密码必须为8-16位长度密码 add by sys 20221008
          { min: 8, max: 16, message: "请输入8~16长度的密码" },
          {
            validator (rule, value, callback) {
              if (that.formModel.re_npasswd !== "") {
                that.$refs.formModel.validateField("re_npasswd");
              }
              if (that.o_passwd == value) {
                callback(new Error("新密码不可与初始密码相同"));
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
            trigger: "blur",
          },
        ],
        re_npasswd: [
          { required: true, message: "请再次输入密码", trigger: "blur" },
          {
            validator (rule, value, callback) {
              if (that.formModel.n_passwd != value) {
                callback(new Error("两次输入密码不一致"));
              }
              callback();
            },
            trigger: "blur",
          },
          {
            validator (rule, value, callback) {
              if (that.o_passwd == value) {
                callback(new Error("新密码不可与初始密码相同"));
              }
              callback();
            },
            trigger: "blur",
          },
        ],
      },
      showModel: {
        loading: false,
      },
    };
  },
  methods: {
    // 关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    // 提交表单
    async submitForm (formName) {
      this.showModel.loading = true;
      const valid = await new Promise((resolve, reject) =>
        this.$refs[formName].validate((valid) => resolve(valid))
      );
      if (valid) {
        await this.addInfo();
      } else {
        this.$message.error("验证错误！");
      }
      this.showModel.loading = false;
    },
    // 新增信息
    async addInfo () {
      const formData = new FormData();
      formData.append("o_passwd", md5(this.o_passwd));
      formData.append("n_passwd", md5(this.formModel.n_passwd));
      formData.append("re_npasswd", md5(this.formModel.re_npasswd));
      formData.append("token", this.token);
      const res = await changePassword(formData);
      if (res.rspcode == "00000") {
        this.$message.success("密码修改成功！");
        this.resetForm("formModel");
        this.$emit("update:visible", false);
        this.$emit("clear-password");
      }
    },
    // 重置表单
    resetForm (formName) {
      this.$refs[formName].resetFields();
    },
  },
};
</script>

<style scoped>
</style>
