<template>
  <el-dialog title="详细"
             :visible="visible"
             @close="close"
             width="50%"
             :close-on-click-modal="false"
             style="margin-top: -10vh;">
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
            <el-input disabled
                      size="small"
                      v-model="detailModel.Phone"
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
              <span class="blue"
                    style="font-size: 11px; margin-left: 0px; color: #409eff">共{{ detailModel.contentLength }}个字符</span>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="短信账号">
            <el-input v-model="detailModel.custno"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="产品编号">
            <el-input v-model="detailModel.prdtid"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="回复时间">
            <el-input v-model="detailModel.rcvtime"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="原始上行服务号">
            <el-input v-model="detailModel.serviceno"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="上行序号">
            <el-input v-model="detailModel.seqno"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="分发时间">
            <el-input v-model="detailModel.sndtime"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="分发次数">
            <el-input v-model="detailModel.sndtimes"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="分发状态">
            <el-select v-model="detailModel.status"
                       clearable
                       placeholder="请选择"
                       disabled
                       ize="small"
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
        <el-col :span="12">
          <el-form-item label="分发服务号">
            <el-input v-model="detailModel.mdsservno"
                      disabled
                      size="small"
                      style="width: 80%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="退订状态"
                        v-if="detailModel.cnclstate">
            <el-select class="fail"
                       v-model="detailModel.cnclstate"
                       clearable
                       placeholder="请选择"
                       disabled>
              <el-option v-for="item in cnclstateOptions"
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
                      v-model="detailModel.remark"
                      disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="close">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { getMomsgInfo } from "@/api/SMSquery";
import { detailPhoneArea } from "@/api/basicSetting";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "moquerydetail-dialog",
  props: ["visible", "msgid"],
  watch: {
    async visible (value, oldVal) {
      if (value) {
        this.detailModel = {
          ...this.detailModel,
          MsgId: "",
          Phone: "",
          Content: "",
          contentLength: "0",
          custno: "",
          prdtid: "",
          province: "",
          area: "",
          rcvtime: "",
          serviceno: "",
          seqno: "",
          sndtime: "",
          sndtimes: "",
          status: "",
          mdsservno: "",
          cnclstate: "",
          remark: "",
        },
          await this.getMomsgInfo();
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
        custno: "",
        prdtid: "",
        province: "",
        area: "",
        rcvtime: "",
        serviceno: "",
        seqno: "",
        sndtime: "",
        sndtimes: "",
        status: "",
        mdsservno: "",
        cnclstate: "",
        remark: "",
      },
      loading: false,
      provinceOptions: [],
      statusOptions: [
        { value: "0", label: "未完成分发" },
        { value: "1", label: "已分发" },
        { value: "2", label: "分发失败" },
        { value: "3", label: "机构自行取得" },
      ],
      cnclstateOptions: [
        { value: "0", label: "待处理" },
        { value: "1", label: "退订完成" },
        { value: "2", label: "退订失败" },
      ],
    };
  },
  async mounted () {
    // await this.GetCustNoList();
  },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取单条信息
    async getMomsgInfo () {
      this.loading = true
      let params = {};
      params.MsgId = this.msgid;
      params.TrxCode = "qryMoInfo";
      const res = await getMomsgInfo(paramsToFormData(params));
      if (res.rspcode === "00000") {
        if (res.HostCode === "000000") {
          /* 给Vue的Data赋值 */
          this.detailModel.MsgId = res.MsgId;
          this.detailModel.Phone = res.Phone;
          this.detailModel.Content = res.Reply;
          this.detailModel.contentLength = res.Reply.length;
          this.detailModel.custno = res.CustNo;
          this.detailModel.prdtid = res.PrdtId;
          this.detailModel.rcvtime = this.formatDateTime(res.RcvTime);
          // this.detailModel.rcvtime = res.RcvTime;
          this.detailModel.serviceno = res.ServiceNo;
          this.detailModel.seqno = res.SeqNo;
          this.detailModel.sndtime = this.formatDateTime(res.SndTime);
          // this.detailModel.sndtime = res.SndTime;
          this.detailModel.sndtimes = res.SndTimes;
          this.detailModel.status = res.Status;
          this.detailModel.mdsservno = res.MdsServNo;
          this.detailModel.remark = res.Remark;
          this.detailModel.cnclstate = res.CnclState;
          this.detailModel.province = "";
          this.detailModel.area = "";
          let paramss = {};
          paramss.prenum = this.detailModel.Phone.substr(0, 7);
          const ress = await detailPhoneArea(paramsToFormData(paramss));
          if (ress.rspcode === "00000") {
            this.detailModel.province = res.province;
            this.detailModel.area = res.area;
          }
        } else {
          this.$message.error(res.HostCode + "-" + res.HostMsg);
        }
      }
      // else {
      //   this.$message.error(res.rspcode + "-" + res.rspmsg);
      // }
      this.loading = false
    },
    // 格式化日期
    formatDateTime (data) {
      if (data) {
        return data.replace(
          /^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/,
          "$1-$2-$3 $4:$5:$6.$7"
        );
      }
      return data;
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