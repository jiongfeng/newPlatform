<template>
  <el-dialog :title="'发送测试(通道号：' + chnlno + '-' + chnlname + ')'"
             :visible="visible"
             custom-class="testDialog"
             top="5vh"
             :close-on-click-modal="false"
             @close="close">
    <el-form :model="testModel"
             :rules="testRules"
             ref="testModel"
             v-loading="loading"
             label-width="120px"
             class="test-ruleForm">

      <el-row>
        <el-col :span="24">
          <el-form-item label="短信内容"
                        prop="content">
            <el-input style="width: 96%;"
                      type="textarea"
                      :rows="5"
                      placeholder="【签名】短信内容"
                      v-model="testModel.content"
                      @keyup.native="checkContent">
            </el-input>
            <div style="color:#00ba97">{{spanShowContent}}</div>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="24">
          <el-form-item label="手机号码"
                        prop="phone">
            <el-input style="width: 96%;"
                      v-model="testModel.phone"
                      v-on:blur="blurPhonestrlist"></el-input>
            <div style="color:#00ba97">{{spanShowCount}}</div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary"
                 @click="chnlTest('testModel')">提交发送</el-button>
      <el-button type="primary"
                 @click="goToMt"
                 v-show="showRedirect">前往下行</el-button>
      <el-button @click="$emit('update:visible', false)">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { chnlSendTest } from "@/api/SMSchannel/channel";
import {
  verify_Mobile_DX_RegularExpression, verify_Mobile_Iot_RegularExpression,
  verify_Mobile_LT_RegularExpression,
  verify_Mobile_YD_RegularExpression,
  verify_MobileAndIot_RegularExpression,
  verify_Mobile_isTrue
} from "@/utils/tools";

export default {
  name: "channel-view-test-dialog",
  props: ['visible', 'chnlno', 'chnlname', 'teletp'],
  watch: {
    visible (value, oldValue) {
      this.testModel.chnlno = this.chnlno;   // 查询条件，参数传递用
      this.testModel.teletp = this.teletp;
      this.testModel.chnlname = this.chnlname; // 发送测试
      this.spanShowCount = '共有号码：0个（移动/广电：0，联通：0，电信：0）';      // 重置测试数据 add by hxl 20190623 // 去除物联网卡 add by zhy 20231109
      this.spanShowContent = '最多可输入500个字符，已输入0个字符 (所有号码总计费条数0)';   // 重置测试数据 add by hxl 20190623
      this.showRedirect = false;
      this.$nextTick(() => {
        this.$refs.testModel.resetFields();
      })
    }
  },
  data () {
    return {
      testModel: {     // 通道测试
        content: '',
        phone: '',
        wordcnt: '',
        teletp: '',
        chnlno: '',
        chnlname: '',
      },

      loading: false,
      spanShowContent: '最多可输入500个字符，已输入0个字符 (所有号码总计费条数0)',
      spanShowCount: '共有号码：0个（移动/广电：0，联通：0，电信：0）',  // 去除物联网卡 add by zhy 20231109
      showRedirect: false,

      testRules: {
        content: [
          { required: true, message: '请输入测试内容', trigger: 'blur' },
          { min: 0, max: 500, message: '请输入1~500个字符', trigger: 'blur' } //字数限制

        ],
        phone: [
          { required: true, message: '请输入测试号码', trigger: 'blur' },
          { max: 12, message: '仅支持单个号码', trigger: 'blur' },
          { pattern: /^1[3456789]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' } // 添加正则
        ]
      },
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /* 统计短信内容字数 */
    checkContent () {
      let reg = verify_MobileAndIot_RegularExpression
      let mobiles = this.testModel.phone;
      let count = mobiles.match(reg);
      count = count === null ? 0 : count.length;
      let contentF = this.testModel.content;
      this.testModel.wordcnt = contentF.length;
      this.spanShowContent = '最多可输入500个字符，已输入' + contentF.length + '个字符 (所有号码总计费条数 ' + this.calcMessageCount(contentF.length, count) + ')';
    },
    /*接收号码列表*/
    blurPhonestrlist () {
      //this.phoneListModel = [];
      //this.phoneListNum = {'yd':"0", 'lt':"0", 'dx':"0", 'ioT':"0"};
      let reg = verify_MobileAndIot_RegularExpression
      let mobiles = this.testModel.phone;
      let mobileList = mobiles.match(reg);
      let ydsum = 0, ltsum = 0, dxsum = 0, ioTsum = 0;
      if (mobileList) {
        /*检查是否有重复号码*/
        let repeatMobile = this.checkUniqueMobile(mobileList);
        let showMobiles = mobileList.join(",");
        this.testModel.phone = showMobiles;
        if (repeatMobile.length > 0) {
          this.$message.error(repeatMobile.join(",") + "号码重复！")
          this.spanShowCount = '';
          this.see = '';
        } else {
          let ydMobileList = showMobiles.match(verify_Mobile_YD_RegularExpression); // mod by zhj 20190215
          if (ydMobileList) {
            ydsum = ydMobileList.length;
            /*// 移动运营商号码列表
            this.phoneListModel.yd = [];
            this.phoneListNum.yd = ydsum;
            this.phoneListModel.yd = ydMobileList.join('\r\n');*/

            if (this.testModel.teletp.indexOf('1') === -1 && this.testModel.teletp !== '*') {
              this.$message.error('通道不支持移动号码!')
            }
          }
          let ltMobileList = showMobiles.match(verify_Mobile_LT_RegularExpression); // mod by zhj 20190215
          if (ltMobileList) {
            ltsum = ltMobileList.length;
            /*// 联通运营商号码列表
            this.phoneListModel.lt = [];
            this.phoneListNum.lt = ltsum;
            this.phoneListModel.lt = ltMobileList.join('\r\n');*/

            if (this.testModel.teletp.indexOf('2') === -1 && this.testModel.teletp !== '*') {
              this.$message.error('通道不支持联通号码!')
            }
          }
          let dxMobileList = showMobiles.match(verify_Mobile_DX_RegularExpression); // mod by zhj 20190215
          if (dxMobileList) {
            dxsum = dxMobileList.length;
            /*// 电信运营商号码列表
            this.phoneListModel.dx = [];
            this.phoneListNum.dx = dxsum;
            this.phoneListModel.dx = dxMobileList.join('\r\n');*/

            if (this.testModel.teletp.indexOf('3') === -1 && this.testModel.teletp !== '*') {
              this.$message.error('通道不支持电信号码!')
            }
          }
          //let ioTReg = /\+?106\d{10}/g;
          let ioTMobileList = showMobiles.match(verify_Mobile_Iot_RegularExpression); // mod by zhj 20190215
          if (ioTMobileList) {
            ioTsum = ioTMobileList.length;
            /*// 物联网运营商号码列表
            this.phoneListModel.ioT = [];
            this.phoneListNum.ioT = ioTsum;
            this.phoneListModel.ioT = ioTMobileList.join('\r\n');*/

            if (this.testModel.teletp.indexOf('5') === -1 && this.testModel.teletp !== '*') {
              this.$message.error('通道不支持物联网号码!')
            }
          }
          this.spanShowCount = "共有号码：" + mobileList.length + "个（移动/广电：" + ydsum + "，联通：" + ltsum + "，电信：" + dxsum + "）";
          // this.spanShowCount = "共有号码：" + mobileList.length + "个（移动：" + ydsum + "，联通：" + ltsum + "，电信：" + dxsum + "，物联网卡：" + ioTsum + "）";
          //this.see = "查看";

          /*检查号码不允许超过1000*/
          this.phoneNum = mobileList.length;
          if (this.phoneNum > 1000) {
            this.$message.error('号码数量不能超过1000')
            return;
          }
        }
      } else {
        this.spanShowCount = '共有号码：0个（移动/广电：0，联通：0，电信：0）';  // 去除物联网卡 add by zhy 20231109
      }
      this.checkContent();
    },
    /*通道测试 */
    chnlTest (formName) {
      let that = this
      this.$refs[formName].validate((valid) => {
        if (!valid) {
          that.$message.error('验证错误')
          return false;
        } else {
          // that.testModel.chnlno = this.formModel.chnlno;
          that.loading = true;
          that.ChnlSendTest(formName)
        }
      });
    },
    /* 前往下行 */
    goToMt () {
      this.showRedirect = false;
      this.$router.push('/mtquery')
    },


    /* 发送测试 */
    async ChnlSendTest (formName) {
      const formData = new FormData
      for (const i in this.testModel) {
        formData.append(i, this.testModel[i])
      }
      const res = await chnlSendTest(formData)

      setTimeout(() => {
        if (res.rspcode === "00000") {
          this.$message.success('发送成功,可点击按钮前往下行短信查看')
          // this.retMsgId = res.MsgId;
          this.$refs[formName].resetFields();
          this.showRedirect = true;
        }
        this.loading = false
      }, 2000)
    },
    /* 去除重复号码 */
    checkUniqueMobile: function (arr) {
      let result = [], hash = {};
      for (let i = 0, elem; (elem = arr[i]) != null; i++) {
        if (!hash[elem]) {
          hash[elem] = true;
        } else {
          if (-1 === result.indexOf(elem)) {
            result.push(elem);
          }
        }
      }
      return result;
    },
    /* 计算短信的条数 */
    calcMessageCount (length, count) {
      if (length <= 0) {
        return 0;
      } else if (length <= 70) {
        return 1 * count;
      } else {
        return Math.ceil(length / 67) * count;
      }
    },
  }
}
</script>

<style scoped>
>>> .el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
</style>
<style>
@media screen and (min-width: 1201px) {
  .testDialog {
    width: 40%;
  }
}
@media screen and (max-width: 1300px) {
  .testDialog {
    width: 50%;
  }
}
@media screen and (max-width: 1100px) {
  .testDialog {
    width: 60%;
  }
}
</style>
