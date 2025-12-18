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
          <el-form-item label="插入时间">
            <el-input disabled
                      v-model="detailModel.InsDate"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="12">
          <el-form-item label="归属账号">
            <el-input
              disabled
              v-model="detailModel.CustNo"
              size="small"
              style="width: 80%"
            ></el-input>
          </el-form-item>
        </el-col> -->
        <el-col :span="12">
          <el-form-item label="发送机构">
            <el-input disabled
                      v-model="detailModel.Branch"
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
            <div style="line-height: 20px">
              <span style="font-size: 11px; color: #409eff">
                共{{ detailModel.contentLength }}个字符</span>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="手机号">
            <el-input type="textarea"
                      v-model="detailModel.Phone"
                      size="small"
                      rows="5"
                      style="width: 92%"
                      disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="提交时间">
            <el-input disabled
                      v-model="detailModel.RcvTime"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="模板编号">
            <el-input disabled
                      v-model="detailModel.TplNo"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>

      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="扩展号">
            <el-input disabled
                      v-model="detailModel.ExtraNo"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="接入方式">
            <el-input disabled
                      v-model="detailModel.IntfIn"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="远端IP">
            <el-input disabled
                      v-model="detailModel.RemoteIp"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="批次号">
            <el-input disabled
                      v-model="detailModel.MulExt"
                      size="small"
                      style="width: 92%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="产品代码">
            <el-input disabled
                      v-model="detailModel.Product"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="错误码">
            <el-input disabled
                      v-model="detailModel.ErrCode"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="Mt服务">
            <el-input disabled
                      v-model="detailModel.NodeNm"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="系统渠道">
            <el-input disabled
                      v-model="detailModel.InChnl"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="业务渠道">
            <el-input disabled
                      v-model="detailModel.BCode"
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="错误信息">
            <el-input type="textarea"
                      v-model="detailModel.ErrMsg"
                      size="small"
                      :autosize="{ maxRows: 10 }"
                      style="width: 92%"
                      disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注">
            <el-input type="textarea"
                      v-model="detailModel.Remark"
                      size="small"
                      :autosize="{ maxRows: 10 }"
                      style="width: 92%"
                      disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <br />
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
import { intfrspcodegetList } from "@/api/SMSquery";

export default {
  name: "sbmtfailquerydetail-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    Id: {
      type: String,
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.detailModel = {
          ...this.detailModel,
          Phone: "",
          CustNo: "",
          Branch: "",
          Content: "",
          contentLength: "0",
          RcvTime: "",
          ExtraNo: "",
          IntfIn: "",
          RemoteIp: "",
          MulExt: "",
          ErrCode: "",
          NodeNm: "",
          ErrMsg: "",
          Remark: "",
          Product: "",
          InsDate: "",
          TplNo: "",
          BCode: "",
          InChnl: ""
        },
          await this.rspcodeTranSlate();
        await this.getsbmtfaildtlInfo();
      }
    },
  },
  data () {
    return {
      detailModel: {
        Phone: "",
        CustNo: "",
        Branch: "",
        Content: "",
        contentLength: "0",
        RcvTime: "",
        ExtraNo: "",
        IntfIn: "",
        RemoteIp: "",
        MulExt: "",
        ErrCode: "",
        NodeNm: "",
        ErrMsg: "",
        Remark: "",
        Product: "",
        InsDate: "",
        TplNo: "",
        BCode: "",
        InChnl: ""
      },
      loading: false,
      errorCodeList: []
    };
  },
  async mounted () { },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取详情
    async getsbmtfaildtlInfo () {
      this.loading = true
      let params = {};
      params.TrxCode = "qryRjctInfo";
      params.Id = this.Id;
      const res = await callFuncPost(paramsToFormData(params));
      if ((res.rspcode = "00000")) {
        if ((res.HostCode = "000000")) {
          for (let p in res) {
            if (res[p]) {
              this.detailModel[p] = res[p];
            }
          }
          for (let i = 0; i < this.errorCodeList.length; i++) {
            if (this.errorCodeList[i].value == res.ErrCode) {
              this.detailModel.ErrMsg = this.errorCodeList[i].label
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
    //获取状态码表列表（只取ZilSms）
    async rspcodeTranSlate () {
      let params = {};
      params.intfin = "";
      const res = await intfrspcodegetList(paramsToFormData(params));
      if ((res.rspcode = "00000")) {
        let data = res.data;
        for (let i = 0; i < data.length; i++) {
          this.errorCodeList.push({
            value: data[i].errorcode,
            label: data[i].errormsg,
          });
        }
      }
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