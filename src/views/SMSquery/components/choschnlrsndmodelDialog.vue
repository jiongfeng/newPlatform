<template>
  <el-dialog title="重新选择通道发送"
             :visible="visible"
             @close="close"
             width="30%">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="可用通道">
            <el-select v-model="channels"
                       filterable
                       size="mini"
                       placeholder="请选择">
              <el-option v-for="item in validChannelList"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-button size="mini"
                   style="float: right"
                   type="primary"
                   @click="chooseChannelResend">放行</el-button>
      </el-row>
    </el-form>
  </el-dialog>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import { callFuncPost } from "@/api/commonApi";
import { getuserinfo } from "@/api/SMSquery";

export default {
  name: "choschnlrsndmodel-dialog",
  props: ["visible", "validChannelList", "channel", "MsgId", "CustNo", "FailId", "RspCode", "type", "Branch"],
  watch: {
    visible (value) {
      if (value) {
        this.channels = this.channel
        this.Getmyusername(); //获取操作用户
      }
    }
  },
  data () {
    return {
      DealUser: "", //操作用户
      channels: '',
    };
  },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取操作用户
    async Getmyusername () {
      const res = await getuserinfo();
      this.DealUser = res.uname;
    },
    //放行
    async chooseChannelResend () {
      if (!this.channels) {
        this.$message.error("请选择通道");
        return;
      }
      if (this.type == 'asmswait') {
        this.$confirm("确定放行该短信吗?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(async () => {
            let params = {};
            params.TrxCode = "chkWaitSms";
            params.ChkResult = "91";
            params.DealUser = this.DealUser;
            params.CustNo = this.CustNo;                         // update by csm 20240119
            params.MsgId = this.MsgId;
            params.ChnlNo = this.channels;
            params.Branch = this.Branch;
            const res = await callFuncPost(paramsToFormData(params));
            if (res.rspcode == "00000") {
              if (res.HostCode == "000000") {
                this.$message.success("操作成功");
              } else {
                this.$message.error(res.HostCode + "-" + res.HostMsg);
              }
            }
            //  else {
            //   this.$message.error(res.rspcode + "-" + res.rspmsg);
            // }
            this.close();
            this.$emit("get-data");
          })
          .catch(() => {
            this.$message.info("已取消放行");
          });
      } else if (this.type == 'sendfail') {
        this.$confirm("确定重发该短信吗?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(async () => {
            let params = {};
            params.TrxCode = "chkSmsResnd";
            params.DealUser = this.DealUser;
            params.CustNo = this.CustNo;                                    // update by csm 20240119
            params.MsgId = this.MsgId;
            params.ChnlNo = this.channels;
            params.Branch = this.Branch;
            params.FailId = this.FailId;
            params.RspCode = this.RspCode
            const res = await callFuncPost(paramsToFormData(params));
            if (res.rspcode == "00000") {
              if (res.HostCode == "000000") {
                this.$message.success("操作成功");
              } else {
                this.$message.error(res.HostCode + "-" + res.HostMsg);
              }
            }
            // else {
            //   this.$message.error(res.rspcode + "-" + res.rspmsg);
            // }
            this.close();
            this.$emit("get-data");
          })
          .catch(() => {
            this.$message.info("已取消放行");
          });
      }

    },
  },
};
</script>

<style scoped>
</style>
