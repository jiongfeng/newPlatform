<template>
  <el-dialog title="修改密码"
             :visible="visible"
             @close="close"
             width="30%">
    <el-form :model="formModel"
             :rules="rules"
             ref="formModel"
             label-width="100px"
             v-loading="showModel.loading">
      <el-form-item label="原密码"
                    prop="o_passwd">
        <el-input type="password"
                  v-model="formModel.o_passwd"
                  style="width: 80%;"></el-input>
      </el-form-item>
      <el-form-item label="新密码"
                    prop="n_passwd">
        <el-input type="password"
                  v-model="formModel.n_passwd"
                  auto-complete="off"
                  style="width: 80%;"></el-input>
      </el-form-item>
      <el-form-item label="确认密码"
                    prop="re_npasswd">
        <el-input type="password"
                  v-model="formModel.re_npasswd"
                  auto-complete="off"
                  style="width: 80%;"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="resetForm('formModel')"
                 :disabled="showModel.loading">重置</el-button>
      <el-button type="primary"
                 @click="submitForm('formModel')"
                 :disabled="showModel.loading">保存</el-button>
    </template>
  </el-dialog>
</template>

<script>
export default {
  name: "changepwd-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        // 模态框显示
        await this.$nextTick();
        this.resetForm("formModel");
      }
    },
  },
  data () {
    let that = this;
    return {
      formModel: {
        o_passwd: "",
        n_passwd: "",
        re_npasswd: "",
      },
      rules: {
        o_passwd: [
          { required: true, message: "请输入原密码", trigger: "blur" },
        ],
        n_passwd: [
          { required: true, message: "请输入新密码", trigger: "blur" },
          {
            validator (rule, value, callback) {
              if (that.formModel.re_npasswd !== "") {
                that.$refs.formModel.validateField("re_npasswd");
              }
              if (that.formModel.o_passwd == value) {
                callback(new Error("新密码不可与初始密码相同"));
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
              if (value !== that.formModel.n_passwd) {
                callback(new Error("两次输入密码不一致!"));
              } else if (that.formModel.o_passwd == value) {
                callback(new Error("新密码不可与初始密码相同"));
              } else {
                callback();
              }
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
    // 重置表单
    resetForm (formName) {
      if (this.$refs[formName]) {
        this.$refs[formName].resetFields();
      }
    },
    // 提交表单
    async submitForm (formName) {
      this.showModel.loading = true;
      // 组件自带的表单验证
      const { valid, object } = await new Promise((resolve) =>
        this.$refs[formName].validate((valid, object) =>
          resolve({ valid, object })
        )
      );
      if (!valid) {
        let errStr = "验证错误！";
        for (let index in object) {
          errStr += object[index][0].message;
          break;
        }
        // this.$message.error(errStr);
        this.showModel.loading = false;
        return;
      }

      const res = await this.$request({
        url: "/Users/chgPwd",
        method: "post",
        params: {
          o_passwd: this.$md5(this.formModel.o_passwd),
          n_passwd: this.$md5(this.formModel.n_passwd),
          re_npasswd: this.$md5(this.formModel.re_npasswd),
        },
      });
      if (res.rspcode === "00000") {
        this.$message.success("修改成功");
        this.$emit("update:visible", false);
      }
      // else {
      //   // 弹出框提示错误
      //   this.$message.error(res.rspmsg);
      // }
      this.showModel.loading = false;
    },
  },
};
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
>>> .el-dialog__footer {
  padding-top: 0;
}
</style>