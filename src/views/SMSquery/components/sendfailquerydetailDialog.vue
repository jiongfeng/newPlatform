<template>
  <el-dialog title="详细"
             :visible="visible"
             @close="close"
             width="50%"
             :close-on-click-modal="false"
             style="margin-top: -10vh">
    <el-form label-width="100px"
             v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="短信标识">
            <el-input disabled
                      v-model="detailModel.MsgId"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机号">
            <el-input v-model="detailModel.Phone"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="短信内容">
            <el-input type="textarea"
                      v-model="detailModel.Content"
                      size="small"
                      :autosize="{ maxRows: 10 }"
                      style="width: 92%"
                      disabled></el-input>
            <div>
              <span style="font-size: 11px; color: #409eff">
                共{{ detailModel.contentLength }}个字符</span>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <!-- <el-col :span="12">
          <el-form-item label="短信账号">
            <el-input
              v-model="detailModel.CustNo"
              disabled
              size="small"
              style="width: 80%"
            ></el-input>
          </el-form-item>
        </el-col> -->
        <el-col :span="12">
          <el-form-item label="发送机构">
            <el-input v-model="detailModel.Branch"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="模板编号">
            <el-input v-model="detailModel.TplNo"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="产品编号">
            <el-input v-model="detailModel.PrdtId"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="插入日期">
            <el-input v-model="detailModel.InsDate"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="用户扩展号">
            <el-input v-model="detailModel.ExtraNo"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="签名">
            <el-input v-model="detailModel.Sign"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="下行服务号">
            <el-input v-model="detailModel.ServiceNo"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="计费条数">
            <el-input v-model="detailModel.Cnt"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="计额批次号">
            <el-input v-model="detailModel.CntBat"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="拆分条数">
            <el-input v-model="detailModel.SndCnt"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="计费反冲标识">
            <el-input v-model="detailModel.fRev"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="业务渠道">
            <el-input v-model="detailModel.BCode"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="通道序号列表">
            <el-input v-model="detailModel.SeqLst"
                      disabled
                      size="small"
                      style="width: 92%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="发送通道">
            <el-input v-model="detailModel.ChnlNo"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="系统渠道">
            <el-input v-model="detailModel.InChnl"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="返回序号">
            <el-input v-model="detailModel.SeqNo"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="提交时间">
            <el-input v-model="detailModel.RcvTime"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="发送时间">
            <el-input v-model="detailModel.SndTime"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="处理人">
            <el-input v-model="detailModel.DealUser"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="处理时间">
            <el-input v-model="detailModel.DealTime"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="失败码">
            <el-input v-model="detailModel.RspCode"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="失败信息">
            <el-input v-model="detailModel.FailReason"
                      disabled
                      size="small"
                      class="errormsg"
                      style="width: 92%;"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注">
            <el-input v-model="detailModel.Remark"
                      disabled
                      size="small"
                      style="width: 92%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="close">
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import { callFuncPost } from "@/api/commonApi";

export default {
  name: "sendfailquerydetail-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    MsgId: {
      type: String,
      default () {
        return false;
      },
    },
    FailId: {
      type: String,
      default () {
        return false;
      },
    },
    channelListOptions: {
      type: Array,
      default () {
        return [];
      },
    }
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        //进入详情进行赋空操作
        this.detailModel = {
          ...this.detailModel,
          MsgId: "",
          Phone: "",
          Content: "",
          contentLength: "0",
          CustNo: "",
          Branch: "",
          PrdtId: "",
          InsDate: "",
          ExtraNo: "",
          Sign: "",
          ServiceNo: "",
          Cnt: "",
          CntBat: "",
          SndCnt: "",
          fRev: "",
          BCode: "",
          SeqLst: "",
          ChnlNo: "",
          SeqNo: "",
          RcvTime: "",
          SndTime: "",
          DealUser: "",
          DealTime: "",
          RspCode: "",
          TplNo: "",
          FailReason: "",
          Remark: "",
          InChnl: ""
        };
        await this.getsndfaildtlInfo();
      }
    },
  },
  data () {
    return {
      detailModel: {
        MsgId: "",
        Phone: "",
        Content: "",
        contentLength: "0",
        CustNo: "",
        Branch: "",
        PrdtId: "",
        InsDate: "",
        ExtraNo: "",
        Sign: "",
        ServiceNo: "",
        Cnt: "",
        CntBat: "",
        SndCnt: "",
        fRev: "",
        BCode: "",
        SeqLst: "",
        ChnlNo: "",
        SeqNo: "",
        RcvTime: "",
        SndTime: "",
        DealUser: "",
        DealTime: "",
        RspCode: "",
        TplNo: "",
        FailReason: "",
        Remark: "",
        InChnl: ""
      },
      loading: false
    };
  },
  async mounted () { },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取详情
    async getsndfaildtlInfo () {
      this.loading = true
      let params = {};
      params.TrxCode = "qryFailInfo";
      params.MsgId = this.MsgId;
      params.FailId = this.FailId;
      const res = await callFuncPost(paramsToFormData(params));
      if ((res.rspcode = "00000")) {
        if ((res.HostCode = "000000")) {
          for (let p in res) {
            if (res[p]) {
              this.detailModel[p] = res[p];
            }
          }
          if (this.channelListOptions.length > 0) {
            for (var i = 0; i < this.channelListOptions.length; i++) {
              if (res.ChnlNo == this.channelListOptions[i].value) {
                this.detailModel.ChnlNo = res.ChnlNo + '-' + this.channelListOptions[i].servno;
              }
            }
          }
          this.detailModel.contentLength = res.Content.length;
        } else {
          this.$message.error(res.HostCode + "-" + res.HostMsg);
        }
      }
      // else {
      //   this.$message.error(res.rspcode + "-" + res.rspmsg);
      // }
      this.loading = false
    },
  },
};
</script>

<style scoped>
/deep/ .el-dialog__body {
  padding: 10px 20px;
}

/deep/.el-form-item {
  margin-bottom: 5px;
}
</style>
<style>
.errormsg .el-input__inner {
  color: red !important;
}
</style>