<template>
  <el-dialog
    title="详细"
    :visible="visible"
    top="5vh"
    width="60%"
    @close="close"
  >
    <el-form
      :model="detailModel"
      ref="detailModel"
      class="showform"
      label-width="100px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="短信标识">
            <el-input v-model="detailModel.msgid" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="目的号码">
            <el-input v-model="detailModel.phone" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="短信内容">
            <el-input type="textarea" v-model="detailModel.content" disabled></el-input>
            <span style="font-size: 11px;color:#409EFF;">共{{detailModel.contentLength}}个字符</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="归属账号">
            <el-input v-model="detailModel.custno" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="产品编号">
            <el-input v-model="detailModel.prdtid" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="提交时间">
            <el-input v-model="detailModel.rcvtime" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="用户扩展号">
            <el-input v-model="detailModel.extrano" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="签名">
            <el-input v-model="detailModel.sign" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="下行服务号">
            <el-input v-model="detailModel.serviceno" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="计费条数">
            <el-input v-model="detailModel.cnt" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="计额批次号">
            <el-input v-model="detailModel.cntbat" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="计费返还时间" v-if="detailModel.revtime">
            <el-input v-model="detailModel.revtime" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="计费返还批次" v-if="detailModel.revcntbat">
            <el-input v-model="detailModel.revcntbat" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="发送状态">
            <el-select v-model="detailModel.status" clearable placeholder="请选择" disabled>
              <el-option
                v-for="item in showModel.statusOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="发送时间">
            <el-input v-model="detailModel.sndtime" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="发送通道">
            <el-input v-model="detailModel.chnlno" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="通道序号">
            <el-input v-model="detailModel.seqno" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="回执时间">
            <el-input v-model="detailModel.callbacktime" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态报告">
            <el-input v-model="detailModel.stat" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="分发状态">
            <el-select v-model="detailModel.dsptchstate" clearable placeholder="请选择" disabled>
              <el-option
                v-for="item in showModel.dsptchstateOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="分发时间">
            <el-input v-model="detailModel.dsptchtime" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="接入方式">
            <el-input v-model="detailModel.intfin" disabled></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="扩展属性">
            <el-input v-model="detailModel.batno" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="备注">
            <el-input type="textarea" v-model="detailModel.remark" disabled></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </el-dialog>
</template>

<script>
  import {getRevInfo} from "@/api/statistics";
  import {paramsToFormData} from "@/utils/tools";

  export default {
    name: "revquery-detail",
    props: ['msgId', 'visible', 'content'],
    watch: {
      visible(value, oldValue) {
        if (value) {
          if (this.msgid == '0') {
            this.detailModel.msgid = content.MsgId;
            this.detailModel.phone = content.Phone;
            this.detailModel.content = content.Content;
            this.detailModel.contentLength = content.Content.length;
            this.detailModel.custno = content.CustNo;
            this.detailModel.prdtid = content.PrdtId;
            this.detailModel.rcvtime = this.formatDateTime(content.RcvTime);
            this.detailModel.extrano = content.ExtraNo;
            this.detailModel.cnt = content.Cnt;
            this.detailModel.cntbat = content.CntBat;
            this.detailModel.status = content.Status;
            this.detailModel.sndtime = this.formatDateTime(content.SndTime);
            this.detailModel.chnlno = content.ChnlNo;
            this.detailModel.seqno = content.SeqNo;
            this.detailModel.callbacktime = this.formatDateTime(content.CallbackTime);
            this.detailModel.stat = content.Stat;
            this.detailModel.dsptchstate = content.DsptchState;
            this.detailModel.dsptchtime = this.formatDateTime(content.DsptchTime);
            this.detailModel.remark = content.Remark;
            this.detailModel.serviceno = content.ServiceNo;
            this.detailModel.sign = content.Sign;
            this.detailModel.intfin = content.IntfIn;
            this.detailModel.batno = content.MulExt;
            this.detailModel.revtime = this.formatDateTime(content.RevTime);
            this.detailModel.revcntbat = content.RevCntBat;
          } else {
            this.getInfo(this.msgId)
          }
        }
      }
    },
    data() {
      return {
        detailModel: {
          msgid: '',
          phone: '',
          content: '',
          contentLength: '',
          custno: '',
          prdtid: '',
          rcvtime: '',
          extrano: '',
          cnt: '',
          cntbat: '',
          status: '',
          sndtime: '',
          chnlno: '',
          seqno: '',
          callbacktime: '',
          stat: '',
          dsptchstate: '',
          dsptchtime: '',
          serviceno: '',
          sign: '',
          intfin: '',
          remark: '',
          cont: '',//导出模板内容
          tplnm: '',
          batno: '',
          revcntbat: '',
          revtime: ''
        },
        showModel: {
          /* 发送状态 */
          statusOptions: [
            {value: '0', label: '已发送'},
            {value: '1', label: '已完成'},
            {value: '2', label: '发送失败'},
            {value: '3', label: '路由失败'}
          ],
          /* 分发状态 */
          dsptchstateOptions: [
            {value: '0', label: '未转发'},
            {value: '1', label: '已转发'},
            {value: '2', label: '转发失败'},
            {value: '3', label: '自行获取'}
          ],
        }
      }
    },
    methods: {
      /* 关闭弹窗事件 */
      close() {
        this.$emit("update:visible", false);
      },
      formatDateTime(strDate) {
        if (strDate) {
          return strDate.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3 $4:$5:$6.$7");
        }
        return strDate;
      },
      async getInfo(id) {
        let obj = {MsgId: id, TrxCode: "qryMtInfo"}
        const res = await getRevInfo(paramsToFormData(obj))
        if (res.rspcode == "00000") {
          if(res.HostCode == "000000") {
            this.detailModel.msgid = res.MsgId;
            this.detailModel.phone = res.Phone;
            this.detailModel.content = res.Content;
            this.detailModel.contentLength = res.Content.length;
            this.detailModel.custno = res.CustNo;
            this.detailModel.prdtid = res.PrdtId;
            this.detailModel.rcvtime = this.formatDateTime(res.RcvTime);
            this.detailModel.extrano = res.ExtraNo;
            this.detailModel.cnt = res.Cnt;
            this.detailModel.cntbat = res.CntBat;
            this.detailModel.status = res.Status;
            this.detailModel.sndtime = this.formatDateTime(res.SndTime);
            this.detailModel.chnlno = res.ChnlNo;
            this.detailModel.seqno = res.SeqNo;
            this.detailModel.callbacktime = this.formatDateTime(res.CallbackTime);
            this.detailModel.stat = res.Stat;
            this.detailModel.dsptchstate = res.DsptchState;
            this.detailModel.dsptchtime = this.formatDateTime(res.DsptchTime);
            this.detailModel.remark = res.Remark;
            this.detailModel.serviceno = res.ServiceNo;
            this.detailModel.sign = res.Sign;
            this.detailModel.intfin = res.IntfIn;
            this.detailModel.batno = res.MulExt;
            this.detailModel.revtime = this.formatDateTime(res.RevTime);
            this.detailModel.revcntbat = res.RevCntBat;
          } else {
            this.$message.error(res.HostCode+'-'+res.HostMsg);
          }
        }
      }
    }
  }
</script>

<style scoped>
  >>> .el-dialog__body {
    padding-top: 0;
  }

  >>> .el-divider--horizontal {
    margin: 10px;
  }

  /* disabled的输入框样式 */
  >>> .el-input.is-disabled .el-input__inner,
  >>> .el-textarea.is-disabled .el-textarea__inner {
    color: #303133 !important;
    cursor: text !important;
  }

  /* showform展示用的 */
  /* 表单项间距去小 */
  >>> .showform .el-form-item {
    margin-bottom: 6px;
  }

  /* 标签去除间距 */
  >>> .showform .el-form-item label {
    margin-bottom: 0;
  }
</style>
