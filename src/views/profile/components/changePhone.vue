<template>
  <div class="wrapper wrapper-content animated fadeInRight" id="accountPage">
    <!-- 换绑手机号 -->
    <el-form :model="changeFormModel" v-if="changePhone" :rules="changeRules" ref="changeFormModel" label-width="150px" class="demo-ruleForm">
      <el-form-item label="请输入密码" prop="passwd">
        <el-input type="password" :disabled="checkOldCodeDisabled" v-model="changeFormModel.passwd"></el-input>
        <el-button
          :disabled="oldCodeButton.disabled"
          type="primary"
          v-show="!checkOldCodeDisabled"
          :loading="sendOldLoading"
          @click.prevent="sendOldCode"
          style="min-width: 100px; position: absolute; margin-left: 20px"
        >
          {{ oldCodeButton.text }}
        </el-button>
      </el-form-item>
      <el-form-item label="请输入旧手机验证码" prop="oldCode">
        <el-input type="oldCode" :disabled="checkOldCodeDisabled" v-model="changeFormModel.oldCode" auto-complete="off"></el-input>
        <el-button type="primary" :disabled="checkOldCodeDisabled" style="margin-left: 20px" @click.prevent="checkOldCode">验证验证码 </el-button>
      </el-form-item>
      <el-form-item label="请输入新手机号码" v-if="showNewCode" prop="newPhone">
        <el-input type="phone" v-model="changeFormModel.newPhone" auto-complete="off"></el-input>
        <el-button
          :disabled="newCodeButton.disabled"
          type="primary"
          :loading="sendNewLoading"
          @click.prevent="sendNewCode('changeFormModel')"
          style="min-width: 100px; position: absolute; margin-left: 20px"
        >
          {{ newCodeButton.text }}
        </el-button>
      </el-form-item>
      <el-form-item label="请输入新手机验证码" v-if="showNewCode" prop="newCode">
        <el-input type="newCode" v-model="changeFormModel.newCode" auto-complete="off"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :disabled="!showNewCode" @click="submitForm('changeFormModel')">换绑手机号</el-button>
      </el-form-item>
    </el-form>
    <!-- 绑定手机号 -->
    <el-form :model="FormModel" v-if="!changePhone" :rules="rules" ref="FormModel" label-width="150px" class="demo-ruleForm">
      <el-form-item label="请输入密码" prop="passwd">
        <el-input type="password" v-model="FormModel.passwd"></el-input>
      </el-form-item>
      <el-form-item label="请输入新手机号码" prop="newPhone">
        <el-input type="phone" v-model="FormModel.newPhone" auto-complete="off"></el-input>
        <el-button
          :disabled="newCodeButton.disabled"
          type="primary"
          :loading="sendNewLoading"
          @click.prevent="sendNewCode"
          style="min-width: 100px; position: absolute; margin-left: 20px"
        >
          {{ newCodeButton.text }}
        </el-button>
      </el-form-item>
      <el-form-item label="请输入新手机验证码" prop="newCode">
        <el-input type="newCode" v-model="FormModel.newCode" auto-complete="off"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="submitForm('FormModel')">绑定手机号</el-button>
        <el-button @click="resetForm('FormModel')">重置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import md5 from "js-md5";
import { changeUserPhone, checkCode, isNeedCode, sandLoginCode } from "@/api/user";
import store from "@/store";

export default {
  props: {
    user: {
      type: Object,
      default: () => {
        return {
          name: "",
          uid: "",
          phone: "",
          loginacct: "",
        };
      },
    },
  },
  data() {
    return {
      pwd: "",
      showLoginCode: false, // 是否显示验证码 add by sz 20210929
      oldPhone: "",
      codetime: "",
      uuid: "",
      changePhone: false,
      showNewCode: false,
      sendOldLoading: false,
      sendNewLoading: false,
      checkOldCodeDisabled: false,
      oldCodeButton: {
        text: "获取验证码",
        value: "",
        disabled: false,
        clock: "",
      },
      newCodeButton: {
        text: "发送验证码",
        value: "",
        disabled: false,
        clock: "",
      },
      // 验证码 add by sz 20210929
      logincode: {
        text: "获取验证码",
        value: "",
        disabled: false,
        clock: "",
      },
      FormModel: {
        passwd: "",
        newPhone: "",
        newCode: "",
      },
      changeFormModel: {
        passwd: "",
        oldCode: "",
        newPhone: "",
        newCode: "",
      },
      rules: {
        passwd: [{ required: true, message: "请输入密码", trigger: "blur" }],
        newPhone: [
          { required: true, message: "请输入新手机号码", trigger: "blur" },
          { pattern: /^1\d{10}$/, message: "请输入正确的手机号码" },
        ],
        newCode: [{ required: true, message: "请输入新手机验证码", trigger: "blur" }],
      },
      changeRules: {
        passwd: [{ required: true, message: "请输入密码", trigger: "blur" }],
        oldCode: [{ required: true, message: "请输入旧手机验证码", trigger: "blur" }],
        newPhone: [
          { required: true, message: "请输入新手机号码", trigger: "blur" },
          { pattern: /^1\d{10}$/, message: "请输入正确的手机号码" },
        ],
        newCode: [{ required: true, message: "请输入新手机验证码", trigger: "blur" }],
      },
    };
  },
  watch: {
    user: {
      handler(val, oldVal) {
        this.changePhone = val.phone.length > 0;
      },
    },
  },
  created() {
    this.oldPhone = this.user.phone;
    this.changePhone = this.user.phone.length > 0;
    this.uuid = this.user.uid;
    // this.ifNeedCode();     // 去掉验证码相关 edit by wcy 20230615
  },
  methods: {
    // 去掉验证码相关 edit by wcy 20230615
    // async ifNeedCode() {
    //   const res = await isNeedCode();
    //   if (res.rspcode !== "00000") {
    //     return
    //   }
    //   // if (res.isneedcode != '0') {
    //     this.codetime = res.codetime;
    //   // }
    // },
    resetForm(formName) {
      this.$refs[formName].resetFields();
    },
    checkOldCode: async function () {
      let that = this;
      let data = {
        uid: that.uuid,
        code: that.changeFormModel.oldCode,
        phone: that.oldPhone,
      };
      const res = await checkCode(paramsToFormData(data));
      if (res.rspcode == "00000") {
        that.$message.success("验证成功");
        that.showNewCode = true;
        that.checkOldCodeDisabled = true;
      }
    },
    async sendOldCode() {
      let that = this;
      if (that.changeFormModel.passwd.length < 1) {
        that.$message.error("请输入登录密码！");
        return;
      }
      let data = {
        loginnm: that.user.loginacct,
        passwd: md5(that.changeFormModel.passwd),
      };
      const res = await sandLoginCode(paramsToFormData(data));
      if (res.rspcode !== "00000") {
        clearInterval(that.oldCodeButton.clock);
        that.oldCodeButton.disabled = false;
        that.oldCodeButton.text = "获取验证码";
      } else {
        that.sendOldLoading = true;
        //样式变化
        that.oldCodeButton.disabled = true;
        that.oldCodeButton.text = that.codetime + "秒";
        that.oldCodeButton.clock = setInterval(function () {
          //时间减少
          let second = parseInt(that.oldCodeButton.text.substr(0, that.oldCodeButton.text.length - 1));
          second--;
          if (second <= 0) {
            clearInterval(that.oldCodeButton.clock);
            that.sendOldLoading = false;
            that.oldCodeButton.disabled = false;
            that.oldCodeButton.text = "获取验证码";
          } else {
            that.oldCodeButton.text = second + "秒";
          }
        }, 1000);
        let phone = res.phone.substr(0, 3) + "****" + res.phone.substr(7, 11); //手机号脱敏 add by sz 20210929
        that.$message.success("已向" + phone + "成功发送短信验证码！");
      }
    },
    async sendNewCode(formName) {
      let that = this;
      let data = {};
      if (formName === "changeFormModel") {
        if (!/^1\d{10}$/.test(that.changeFormModel.newPhone)) {
          this.$message.error("请填写正确的手机号码！");
          return;
        }
        data = {
          loginnm: that.user.loginacct,
          passwd: md5(that.changeFormModel.passwd),
          newphone: that.changeFormModel.newPhone,
        };

        if (that.oldPhone == that.changeFormModel.newPhone) {
          that.$message.error("新手机号码不可与旧手机一样！");
          return;
        }
      } else {
        data = {
          loginnm: that.user.loginacct,
          passwd: md5(that.FormModel.passwd),
          newphone: that.FormModel.newPhone,
        };
        if (!/^1\d{10}$/.test(that.FormModel.newPhone)) {
          this.$message.error("请填写正确的手机号码！");
          return;
        }
      }
      const res = await sandLoginCode(paramsToFormData(data));
      if (res.rspcode !== "00000") {
        clearInterval(that.newCodeButton.clock);
        that.newCodeButton.disabled = false;
        that.newCodeButton.text = "获取验证码";
      } else {
        that.sendNewLoading = true;
        //样式变化
        that.newCodeButton.disabled = true;
        that.newCodeButton.text = that.codetime + "秒";
        that.newCodeButton.clock = setInterval(function () {
          //时间减少
          let second = parseInt(that.newCodeButton.text.substr(0, that.newCodeButton.text.length - 1));
          second--;
          if (second <= 0) {
            clearInterval(that.newCodeButton.clock);
            that.sendNewLoading = false;
            that.newCodeButton.disabled = false;
            that.newCodeButton.text = "获取验证码";
          } else {
            that.newCodeButton.text = second + "秒";
          }
        }, 1000);
        let phone = res.phone.substr(0, 3) + "****" + res.phone.substr(7, 11); //手机号脱敏 add by sz 20210929
        that.$message.success("已向" + phone + "成功发送短信验证码！");
      }
    },
    submitForm(formName) {
      let that = this;
      this.$refs[formName].validate((valid) => {
        if (valid) {
          that.checkNewCode(formName);
        } else {
          this.$message.error("请完成表单验证");
          return false;
        }
      });
    },
    checkNewCode: async function (formName) {
      let that = this;
      let data = {};
      if (formName === "changeFormModel") {
        data = {
          uid: that.uuid,
          code: that.changeFormModel.newCode,
          phone: that.changeFormModel.newPhone,
        };
      } else {
        data = {
          uid: that.uuid,
          code: that.FormModel.newCode,
          phone: that.FormModel.newPhone,
        };
      }
      const res = await checkCode(paramsToFormData(data));
      if (res.rspcode == "00000") {
        let phone = "";
        if (formName === "changeFormModel") {
          phone = that.changeFormModel.newPhone;
        } else {
          phone = that.FormModel.newPhone;
        }
        const updateRes = await changeUserPhone(
          paramsToFormData({
            uuid: that.uuid,
            phone: phone,
          })
        );
        if (updateRes.rspcode == "00000") {
          that.$message.success("修改成功");
          that.resetForm(formName);
          clearInterval(that.newCodeButton.clock);
          clearInterval(that.oldCodeButton.clock);
          await store.dispatch("user/getCurrentUserInfo");
          this.$router.push("/");
        }
      }
    },
  },
};
</script>
<style lang="scss" scoped>
$dark_gray: #889aa4;

.show-pwd {
  position: absolute;
  right: 10px;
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
