<template>
  <el-dialog title="详情"
             :visible="visible"
             custom-class="trade-detail-dialog"
             @close="close">
    <el-form ref="detailModel"
             :model="detailModel"
             class="trade-deatil-ruleForm"
             label-width="100px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="订单流水号">
            <el-input v-model="detailModel.orderno"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-if="detailModel.mti!='额度调整'">
          <el-form-item label="交易金额">
            <el-input v-model="detailModel.trxamt"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-else>
          <el-form-item label="调整条数">
            <el-input v-model="detailModel.smscnt"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="短信账号">
            <el-input v-model="detailModel.custno"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="产品编号">
            <el-input v-model="detailModel.prdtid"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-if="detailModel.mti!='额度调整'">
          <el-form-item label="购买条数">
            <el-input v-model="detailModel.smscnt"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-if="detailModel.mti!='额度调整'">
          <el-form-item label="优惠条数">
            <el-input v-model="detailModel.privcnt"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-if="detailModel.mti!='额度调整'">
          <el-form-item label="计费包编码">
            <el-input v-model="detailModel.fpkgcode"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-if="detailModel.mti!='额度调整'">
          <el-form-item label="计费周期">
            <el-input v-model="detailModel.frcyl"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-if="detailModel.mti!='额度调整'">
          <el-form-item label="费率编号">
            <el-input v-model="detailModel.feecode"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-if="detailModel.mti!='额度调整'">
          <el-form-item label="优惠项目号">
            <el-input v-model="detailModel.privcode"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-if="detailModel.mti=='额度调整'">
          <el-form-item label="调整人">
            <el-input v-model="detailModel.dealuser"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-if="detailModel.mti=='额度调整'">
          <el-form-item label="调整理由">
            <el-input v-model="detailModel.dealreason"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="交易类型">
            <el-input v-model="detailModel.mti"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="交易日期">
            <el-input v-model="detailModel.trxdate"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="交易码">
            <el-input v-model="detailModel.trxcode"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-if="detailModel.mti=='额度调整'">
          <el-form-item label="类型">
            <el-input v-model="detailModel.crdr"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12"
                v-if="detailModel.mti!='额度调整'">
          <el-form-item label="渠道类型">
            <el-input v-model="detailModel.chnltype"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态">
            <el-input v-model="detailModel.state"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="调整时间">
            <el-input v-model="detailModel.instime"
                      readonly></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注">
            <el-input type="textarea"
                      v-model="detailModel.remark"
                      readonly></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="$emit('update:visible', false)">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { getshowtradeinfo } from "@/api/SMSaccoung/ruserprdt";

export default {
  name: "reserprd-trade-detail-dialog",
  props: ['visible', 'linedata'],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        this.$nextTick(() => {
          this.$refs.detailModel.resetFields()
        })
        await this.getInfo()
      }
    }
  },
  data () {
    return {
      detailModel: {
        orderno: '',
        custno: '',
        trxamt: '',
        prdtid: '',
        dealuser: '',
        dealreason: '',
        smscnt: '',
        mti: '',
        trxdate: '',
        trxcode: '',
        crdr: '',
        state: '',
        instime: '',
        remark: '',
        privcnt: '',
        fpkgcode: '',
        frcyl: '',
        feecode: '',
        chnltype: ''
      },
    }
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    // 获取信息
    async getInfo () {
      const formData = new FormData
      formData.append('tradeid', this.linedata.id)
      const res = await getshowtradeinfo(formData)
      if (res.rspcode === '00000') {
        /* 给Vue的Data赋值 */
        this.detailModel.orderno = res.orderno;
        this.detailModel.custno = res.custno;
        this.detailModel.prdtid = res.prdtid;
        this.detailModel.dealuser = res.dealuser;
        this.detailModel.dealreason = res.dealreason;
        this.detailModel.smscnt = res.smscnt;
        this.detailModel.trxamt = res.trxamt;
        this.detailModel.privcnt = res.privcnt;
        this.detailModel.fpkgcode = res.fpkgcode;
        let frcyl = res.frcyl;
        let frcylName = "";
        switch (frcyl) {
          case "0":
            frcylName = "无限周期";
            break;
          case "1":
            frcylName = "固定周期";
            break;
          case "2":
            frcylName = "滚动周期";
            break;
        }
        this.detailModel.frcyl = frcylName;
        this.detailModel.feecode = res.feecode;
        this.detailModel.privcode = res.privcode;
        let chnlType = res.chnltype;
        let chnlTypeName = "";
        switch (chnlType) {
          case "01":
            chnlTypeName = "机构自助Web";
            break;
          case "02":
            chnlTypeName = "机构自助APP";
            break;
          case "11":
            chnlTypeName = "管理后台";
            break;
          case "21":
            chnlTypeName = "第三方接口调用";
            break;
        }
        this.detailModel.chnltype = chnlTypeName;
        let mti = res.mti;
        let mtilName = "";
        switch (mti) {
          case "BUY":
            mtilName = "购买";
            break;
          case "RVS":
            mtilName = "购买反冲";
            break;
          case "ADJ":
            mtilName = "额度调整";
            break;
        }
        this.detailModel.mti = mtilName;
        this.detailModel.trxdate = res.trxdate;
        this.detailModel.trxcode = res.trxcode;
        let crDr = res.crdr;
        let crDrName = "";
        switch (crDr) {
          case "1":
            crDrName = "减少";
            break;
          case "2":
            crDrName = "增加";
            break;
        }
        this.detailModel.crdr = crDrName;
        let state = res.state;
        let stateName = "";
        switch (state) {
          case "0":
            stateName = "未处理";
            break;
          case "1":
            stateName = "已处理";
            break;
          case "2":
            stateName = "已撤销";
            break;
          case "3":
            stateName = "已冲正";
            break;
        }
        this.detailModel.state = stateName;
        this.detailModel.instime = res.instime;
        this.detailModel.remark = res.remark;
      }
    }
  }
}
</script>

<style>
@media screen and (min-width: 1201px) {
  .trade-detail-dialog {
    top: -10%;
    width: 50%;
  }
}
@media screen and (max-width: 1600px) {
  .trade-detail-dialog {
    top: -10%;
    width: 55%;
  }
}
@media screen and (max-width: 1300px) {
  .trade-detail-dialog {
    top: -10%;
    width: 65%;
  }
  .trade-deatil-ruleForm {
    height: 55vh;
    overflow-y: auto;
    padding-right: 10px;
  }
}
@media screen and (max-width: 1100px) {
  .trade-detail-dialog {
    top: -10%;
    width: 75%;
  }
  .trade-deatil-ruleForm {
    height: 50vh;
    overflow-y: auto;
    padding-right: 10px;
  }
}
</style>
