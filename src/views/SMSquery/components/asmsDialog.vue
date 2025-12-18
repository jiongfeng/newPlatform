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
          <el-form-item label="提交时间">
            <el-input v-model="detailModel.RcvTime"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <!-- <el-col :span="12">
          <el-form-item label="短信账号">
            <el-input v-model="detailModel.CustNo"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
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
        <el-col :span="12">
          <el-form-item label="计费条数">
            <el-input v-model="detailModel.Cnt"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="计额批次号">
            <el-input v-model="detailModel.CntBat"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="签名">
            <el-input v-model="detailModel.Sign"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="产品编号">
            <el-input v-model="detailModel.PrdtId"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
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
          <el-form-item label="业务渠道">
            <el-input v-model="detailModel.BCode"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="系统渠道">
            <el-input v-model="detailModel.InChnl"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="接入方式">
            <el-input v-model="detailModel.IntfIn"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="12">
          <el-form-item label="等待类型">
            <el-input v-model="detailModel.WaitTp"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col> -->
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="扩展码">
            <el-input v-model="detailModel.ExtraNo"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="扩展属性">
            <el-input v-model="detailModel.MulExt"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="处理人">
            <el-input v-model="detailModel.DealUser"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="处理时间">
            <el-input v-model="detailModel.DealTime"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="模板编号">
            <el-input v-model="detailModel.TplNo"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="下次发送时间">
            <el-input v-model="detailModel.nexttime"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态">
            <el-select v-model="detailModel.Status"
                       clearable
                       disabled
                       size="small"
                       style="width: 80%">
              <el-option v-for="item in statusOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注">
            <el-input type="textarea"
                      v-model="detailModel.Remark"
                      size="small"
                      style="width: 92%"
                      disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <br />
      <el-row>
        <el-button style="float: right"
                   @click="close">关闭</el-button>
      </el-row>
      <br />
    </el-form>
  </el-dialog>
</template>

<script>
import { paramsToFormData } from "@/utils/tools";
import { callFuncPost } from "@/api/commonApi";

export default {
  name: "asmsDialog-dialog",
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
    chnlOptions: {
      type: Array,
      default () {
        return [];
      },
    }
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.detailModel = {
          ...this.detailModel,
          msgid: "",
          rcvtime: "",
          custno: "",
          content: "",
          contentLength: "0",
          cnt: "",
          CntBat: "",
          Sign: "",
          PrdtId: "",
          ChnlNo: "",
          WaitTp: "",
          IntfIn: "",
          Status: "",
          ExtraNo: "",
          MulExt: "",
          DealUser: "",
          DealTime: "",
          TplNo: "",
          Remark: "",
          Branch: "",
          InChnl: "",
          nexttime: "",
          BCode: ""
        },
          await this.getasmswaitmsgInfo();
      }
    },
  },
  data () {
    return {
      detailModel: {
        msgid: "",
        rcvtime: "",
        custno: "",
        content: "",
        contentLength: "0",
        cnt: "",
        CntBat: "",
        Sign: "",
        PrdtId: "",
        ChnlNo: "",
        WaitTp: "",
        IntfIn: "",
        Status: "",
        ExtraNo: "",
        MulExt: "",
        DealUser: "",
        DealTime: "",
        TplNo: "",
        Remark: "",
        Branch: "",
        InChnl: "",
        nexttime: "",
        BCode: ""
      },
      statusOptions: [
        { value: '0', label: '待发送' },
        { value: '1', label: '已发送' },
        { value: '2', label: '发送失败' },
      ],
      loading: false
    };
  },
  async mounted () { },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取详情信息
    async getasmswaitmsgInfo () {
      this.loading = true
      let params = {}
      params.TrxCode = "qryQueInfo"
      params.MsgId = this.MsgId
      const res = await callFuncPost(paramsToFormData(params))
      if (res.rspcode = "00000") {
        if (res.HostCode = "000000") {
          for (let p in res) {
            if (res[p]) {
              this.detailModel[p] = res[p]
            }
          }
          if (this.chnlOptions.length > 0) {
            for (var i = 0; i < this.chnlOptions.length; i++) {
              if (res.ChnlNo == this.chnlOptions[i].value) {
                this.detailModel.ChnlNo = res.ChnlNo + '-' + this.chnlOptions[i].servno;
              }
            }
          }
          this.detailModel.contentLength = res.Content.length

          this.detailModel.nexttime = this.timestampToTime(res.NextTimestamp);
        } else {
          this.$message.error(res.HostCode + '-' + res.HostMsg)
        }
      }
      // else {
      //   this.$message.error(res.rspcode + '-' + res.rspmsg)
      // }
      this.loading = false
    },
    timestampToTime (timestamp) {
      // 创建 Date 对象并设置时间戳
      var date = new Date(timestamp * 1000);
      // 获取年、月、日、小时、分钟、秒
      var year = date.getFullYear();
      var month = ("0" + (date.getMonth() + 1)).slice(-2);
      var day = ("0" + date.getDate()).slice(-2);
      var hours = ("0" + date.getHours()).slice(-2);
      var minutes = ("0" + date.getMinutes()).slice(-2);
      var seconds = ("0" + date.getSeconds()).slice(-2);
      // 拼接日期时间字符串
      var formattedDateTime = year + "-" + month + "-" + day + " " + hours + ":" + minutes + ":" + seconds;
      return formattedDateTime;
    }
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