<!-- 短信内容预览弹窗 -->
<template>
  <div>
    <el-dialog title="预览并保存" :visible="visible" @close="close" width="50%">
      <el-form
        :model="snddata"
        ref="snddata"
        label-width="100px"
      >
        <el-row>
          <el-col>
            <el-input
              type="textarea"
              :rows="7"
              disabled
              style="width: 100%"
              v-model="snddata.content"
            ></el-input>
          </el-col>
        </el-row>
        <el-row :gutter="20" style="margin-top: 10px">
          <el-button style="float: right; margin-right: 10px" @click="close"
            >取 消</el-button
          >
          <el-button
            style="float: right; margin-right: 10px"
            @click="sendSms('snddata')"
            type="primary"
            >发 送</el-button
          >
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import {
  sndgnrsms,
  getaddTDcode
} from "@/api/smssending.js";
export default {
  name: "contentpreview-dialog",
  components: {},
  props: {
    // 弹框是否显示
    visible: {
      type: Boolean,
      default() {
        return false;
      },
    },
    snddata: {
      type: Object,
    },
    intfRspCodes: {
      type: Array,
    },
  },
  data() {
    return {
      TDMessage: "", // add by csm 20250402 获取参数中的退订信息
    };
  },
  mounted() {
    this.getaddTDcode();
  },
  methods: {
    /* 关闭弹窗事件 */
    close() {
      this.$emit("update:visible", false);
    },
    // 发送短信 add by csm 20240710
    /*提交表单   note by zhl*/
    sendSms(formName) {
      let that = this;
      that.$refs[formName].validate(function (valid) {
        if (valid) {
          var params = {};
          params.custno = that.snddata.custno;
          params.extrano = that.snddata.extrano;
          params.prdtid = that.snddata.prdtid;
          if (!that.snddata.inchnl) {
            params.inchnl = "SMSS";
          } else {
            params.inchnl = that.snddata.inchnl;
          }
          params.phone = that.snddata.phone;
          params.content = that.snddata.content.replace(new RegExp(that.TDMessage, "g"), "");
          params.ischknum = that.snddata.ischknum;
          params.branch = that.snddata.branch;
          params.bcode = that.snddata.bcode;
          let tump = {};
          tump.custno = that.snddata.custno;
          tump.msgcont = that.snddata.content;
          // checkKeyword(tump).then(ret => {
          //   if (ret.rspcode == "00000") {
          //     sndgnrsms(params).then((res) => {
          //       if (res.rspcode === "00000") {
          //         if (res.errPhCnt !== 0 && that.snddata.ischknum == 0) {
          //           that.$message.success(
          //             "保存成功，文件中至少<span class='yellow'> " +
          //             res.errPhCnt +
          //             "个</span> 号码有误,<span class='yellow'>已跳过</span>。"
          //           );
          //         } else {
          //           that.$message.success("发送成功");
          //         }
          //         that.resetForm(formName);
          //       } else {
          //         that.$message.error(res.rspmsg);
          //       }
          //       // 在发送前检查敏感词 add by zhy 20231109
          //       // else {
          //       //   /* 弹出框提示错误 */
          //       //   var r = /\[(.+?)\]/g;
          //       //   var matchArr = res.rspmsg.match(r);
          //       //   var index = "0";
          //       //   if (matchArr == null) {
          //       //     that.$message.error(res.rspmsg);
          //       //     return;
          //       //   }
          //       //   matchArr = matchArr[0].split(/\[(.+?)\]/g)[1];
          //       //   if (matchArr == "105") {
          //       //     let tump = {}
          //       //     tump.custno = this.snddata.custno
          //       //     tump.msgcont = this.snddata.content
          //       //     const res = checkKeyword(tump);
          //       //     if (res.rspcode == "00000") {
          //       //       that.$message.success("敏感词检查通过");
          //       //     } else {
          //       //       that.$message.error("短信发送失败," + data.rspmsg);
          //       //     }
          //       //   } else {
          //       //     for (var i = 0; i < that.intfRspCodes.length; i++) {
          //       //       if (that.intfRspCodes[i].value == matchArr) {
          //       //         that.$message.error(
          //       //           "短信发送失败," + that.intfRspCodes[i].label
          //       //         );
          //       //         index = "1";
          //       //       }
          //       //     }
          //       //     if (index != "1") {
          //       //       that.$message.error(res.rspmsg);
          //       //     }
          //       //   }
          //       // }
          //     });
          //   }
          // })

          sndgnrsms(params).then((res) => {
            if (res.rspcode === "00000") {
              if (res.errPhCnt !== 0 && that.snddata.ischknum == 0) {
                that.$message.success(
                  "保存成功，文件中至少<span class='yellow'> " +
                    res.errPhCnt +
                    "个</span> 号码有误,<span class='yellow'>已跳过</span>。"
                );
              } else {
                that.$message.success("发送成功");
              }
              that.$emit("dialogClose");
              that.close();
            } else {
              /* 弹出框提示错误 */
              var r = /\[(.+?)\]/g;
              var matchArr = res.rspmsg.match(r);
              var index = "0";
              if (matchArr == null) {
                that.$message.error(res.rspmsg);
                return;
              }
              matchArr = matchArr[0].split(/\[(.+?)\]/g)[1];
              if (matchArr == "105") {
                checkKeyword(tump).then((ret) => {
                  if (ret.rspcode == "00000") {
                    that.$message.success("敏感词检查通过");
                  } else {
                    that.$message.error("短信发送失败," + ret.rspmsg);
                  }
                });
              } else {
                for (var i = 0; i < that.intfRspCodes.length; i++) {
                  if (that.intfRspCodes[i].value == matchArr) {
                    that.$message.error(
                      "短信发送失败," + that.intfRspCodes[i].label
                    );
                    index = "1";
                  }
                }
                if (index != "1") {
                  that.$message.error(res.rspmsg);
                }
              }
            }
          });
        } else {
          /* 测试 */
          that.$message.error("验证错误");
          return false;
        }
      });
    },
    /* 重置form */
    resetForm (formName) {
      this.spanShowCount =
        "共有号码：0个（移动/广电：0，联通：0，电信：0）"; // 去除物联网卡 add by zhy 20231109
      this.phoneListNum = { yd: "0", lt: "0", dx: "0", ioT: "0" };
      this.spanShowContent =
        "最多可输入500个字符，已输入0个字符。（所有号码总计费条数0）";
      this.snddata.custno = "";
      this.snddata.branch = null;
      this.snddata.prdtid = "";
      this.snddata.remark = "";
      this.snddata.phone = "";
      this.snddata.content = "";
      this.snddata.prdtTypeOptions = [];
      this.$refs[formName].resetFields();
    },
    /* 添加退订代码 add by csm 20250402 */
    async getaddTDcode() {
      let params = {};
      params.prmtp = "SYS";
      params.prmcode = "TDMessage";
      const res = await getaddTDcode(params);
      if (res.rspcode === "00000") {
        this.TDMessage = res.data[0].prmval;
      } else {
        toastr.error("退订获取失败,请配置运行参数");
      }
    },
  },
};
</script>
<style scoped>
.blue {
  font-size: 14px;
  line-height: 14px;
  margin-top: 5px;
  margin-bottom: 5px;
}
</style>
