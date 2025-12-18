<template>
  <div class="phoneVerificationCode">
    <el-input v-model="verificationCode" placeholder="请输入验证码" style="margin: 10px 0;width: 70%"
              @change="getCode"></el-input>
    <el-button id="button" :disabled="disabled" style="margin-left: 5px; width: 25%" type="primary" round @click="sandCode">
      {{ message }}
    </el-button>
  </div>
</template>

<script>
import {sandLoginCode} from "@/api/user";

export default {
  name: 'phoneVerificationCode',
  props: ['sleep','loginForm'],
  data: function () {
    return {
      sleepTime:0,
      message: '获取验证码',
      disabled: false,
      verificationCode: ''
    }
  },
  methods: {
    async sandCode() {
      let that = this
      let interval = null
      this.sleepTime = this.sleep
      const res = await sandLoginCode(this.loginForm)
      if (res.rspcode=='00000'){
        let phone = res.phone.substr(0,3)+"****"+res.phone.substr(7,11)
        this.$message.success("已向"+phone+"成功发送短信验证码！");
        if (!interval) {
          that.disabled = true
          that.message = '重新发送(' + that.sleepTime-- + ')'
          interval = setInterval(function () {
            if (that.sleepTime === 0) {
              that.sleepTime = false
              if (!!interval) {
                clearInterval(interval)
                interval = null
                that.sleepTime = 60
                that.disabled = false
                that.message = '获取验证码'
              }
              return false
            }
            that.message = '重新发送(' + that.sleepTime-- + ')'
          }, 1000)
        }
      }else {
        this.$message.error("发送验证码失败！");
      }

    },
    cancel() {
      this.dialogVisible = false
    },
    getCode() {
      this.$emit('getCode', this.verificationCode)
    }
  }
}
</script>

<style scoped>
.first {
  width: 300px;
}
</style>
