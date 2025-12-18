<template>
  <el-dialog
    title="充值"
    :visible="visible"
    custom-class="detailDialog"
    @close="close"
  >
    <div style="margin-top: -30px">
      <el-tabs type="border-card">
        <el-tab-pane label="线下转账录入">
          <el-form
            :model="ruleForm"
            :rules="rules"
            ref="ruleForm"
            label-width="120px"
            class="demo-ruleForm"
          >
            <el-form-item label="代理商" prop="entpid">
              <el-select
                v-model="ruleForm.entpid"
                placeholder="请选择"
                @change="payerEntpidChange"
                style="width: 100%"
              >
                <el-option
                  v-for="item in selectOption.childentpOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="客户付款银行卡" prop="payercard">
              <el-select
                v-model="ruleForm.payercard"
                placeholder="请选择"
                @change="payercardChange"
                style="width: 100%"
              >
                <el-option
                  v-for="item in selectOption.cardListOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="" v-show="ruleForm.payercard !== ''">
              <div style="text-align: center; color: #676a6c; font-size: 14px">
                <span style="font-weight: 700">账号名:</span
                ><span>{{ showModel.payercard.acctnm }}</span>
                <span style="font-weight: 700"> 开户行:</span
                ><span>{{ showModel.payercard.brnchno }}</span>
                <span style="font-weight: 700"> 账 号:</span
                ><span>{{ showModel.payercard.cardno }}</span>
              </div>
            </el-form-item>

            <el-form-item label="平台收款银行卡" prop="payeecard">
              <el-select
                v-model="ruleForm.payeecard"
                placeholder="请选择"
                @change="payeecardChange"
                style="width: 100%"
              >
                <el-option
                  v-for="item in selectOption.myCardListOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="" v-show="ruleForm.payeecard !== ''">
              <div style="text-align: center; color: #676a6c; font-size: 14px">
                <span style="font-weight: 700">账号名:</span
                ><span>{{ showModel.payeecard.acctnm }}</span>
                <span style="font-weight: 700"> 开户行:</span
                ><span>{{ showModel.payeecard.brnchno }}</span>
                <span style="font-weight: 700"> 账 号:</span
                ><span>{{ showModel.payeecard.cardno }}</span>
              </div>
            </el-form-item>

            <el-form-item label="金额" prop="payamt">
              <el-input v-model="ruleForm.payamt"></el-input>
            </el-form-item>

            <el-form-item label="付款描述" prop="remark">
              <el-input v-model="ruleForm.remark"></el-input>
            </el-form-item>

            <el-form-item label="银行流水号" prop="bankseq">
              <el-input v-model="ruleForm.bankseq"></el-input>
            </el-form-item>

            <el-form-item label="转账凭证" prop="vouchpath">
              <el-upload
                action="#"
                :http-request="uploadaction"
                :data="showModel"
                ref="upload"
                list-type="picture-card"
                :on-success="uploadSuccess"
                :before-upload="beforeUpload"
                :on-preview="handlePictureCardPreview"
                :on-remove="onRemove"
                accept=".jpg,.png,jpeg,.gif,.bmp"
              >
                <i class="el-icon-plus"></i>
              </el-upload>
              <el-dialog
                :visible.sync="imgDialogVisible"
                append-to-body
                width="30%"
              >
                <img width="100%" :src="dialogImageUrl" alt="" />
              </el-dialog>
            </el-form-item>
          </el-form>
          <div style="text-align: right; margin-right: 8%">
            <el-button type="primary" @click="submitForm('ruleForm')"
              >保存</el-button
            >
            <el-button @click="resetForm('ruleForm')">重置</el-button>
          </div>
        </el-tab-pane>
        <el-tab-pane label="账户间转帐"></el-tab-pane>
      </el-tabs>
    </div>
  </el-dialog>
</template>

<script>
import {
  bankacctGetlist,
  chargeOffline,
  getChildEntpLst,
  imgUpload,
} from "@/api/account";

export default {
  name: "agentpayment-dialog",
  props: {
    visible: {
      type: Boolean,
      default() {
        return false;
      },
    },
  },
  mounted() {},
  watch: {
    visible(value, oldValue) {
      if (value) {
        this.$nextTick(() => {
          this.$refs.ruleForm.resetFields();
        });
        this.GetChildEntpLst();
        this.getMyCardList();
      }
    },
  },
  data() {
    return {
      ruleForm: {
        entpid: "",
        payercard: "",
        payeecard: "",
        payamt: "0",
        remark: "",
        bankseq: "",
        vouchpath: "",
      },
      selectOption: {
        childentpOptions: [],
        cardListOptions: [],
        myCardListOptions: [],
      },
      showModel: {
        payeecard: {
          acctnm: "",
          brnchno: "",
          cardno: "",
        },
        payercard: {
          acctnm: "",
          brnchno: "",
          cardno: "",
        },
      },
      entpno: "",
      dialogImageUrl: "",
      imgDialogVisible: false,
      rules: {
        entpid: [
          { required: true, message: "请选择代理商", trigger: "change" },
        ],
        payeecard: [
          { required: true, message: "请选择收款银行卡", trigger: "change" },
        ],
        payercard: [
          { required: true, message: "请选择付款银行卡", trigger: "change" },
        ],
        payamt: [
          {
            required: true,
            pattern: /^[0-9]+([.]{1}[0-9]+){0,1}$/,
            message: "请输入数字",
            trigger: "blur",
          },
        ],
        vouchpath: [
          { required: true, message: "请上传转账凭证", trigger: "change" },
        ],
      },
    };
  },
  methods: {
    // 代理商选中事件
    async payerEntpidChange() {
      await this.getCardList();
      this.ruleForm.payercard = "";
      this.showModel.payercard.acctnm = "";
      this.showModel.payercard.brnchno = "";
      this.showModel.payercard.cardno = "";
    },
    // 客户付款银行卡选中事件
    payercardChange() {
      if (this.ruleForm.payercard === "") {
        this.showModel.payercard.acctnm = "";
        this.showModel.payercard.brnchno = "";
        this.showModel.payercard.cardno = "";
      } else {
        for (let i = 0; i < this.selectOption.cardListOptions.length; i++) {
          if (
            this.ruleForm.payercard ===
            this.selectOption.cardListOptions[i].cardno
          ) {
            this.showModel.payercard.acctnm =
              this.selectOption.cardListOptions[i].acctnm;
            this.showModel.payercard.brnchno =
              this.selectOption.cardListOptions[i].brnchno;
            this.showModel.payercard.cardno =
              this.selectOption.cardListOptions[i].cardno;
          }
        }
      }
    },
    // 平台收款银行卡选中事件
    payeecardChange() {
      if (this.ruleForm.payeecard === "") {
        this.showModel.payeecard.acctnm = "";
        this.showModel.payeecard.brnchno = "";
        this.showModel.payeecard.cardno = "";
      } else {
        for (let i = 0; i < this.selectOption.myCardListOptions.length; i++) {
          if (
            this.ruleForm.payeecard ===
            this.selectOption.myCardListOptions[i].cardno
          ) {
            this.showModel.payeecard.acctnm =
              this.selectOption.myCardListOptions[i].acctnm;
            this.showModel.payeecard.brnchno =
              this.selectOption.myCardListOptions[i].brnchno;
            this.showModel.payeecard.cardno =
              this.selectOption.myCardListOptions[i].cardno;
          }
        }
      }
    },
    // 上传图片
    async uploadaction(param) {
      const formData = new FormData();
      formData.append("file", param.file);
      await imgUpload(formData);
      this.ruleForm.vouchpath = param.filename;
    },
    // 图片上传成功
    uploadSuccess(response, file, fileList) {
    },
    // 图片上传之前
    beforeUpload(file) {
      if (this.ruleForm.vouchpath !== "") {
        this.$message({ message: "只能上传一个文件", type: "error" });
        this.ruleForm.vouchpath = "";
        this.$refs.upload.clearFiles();
        return false;
      }
    },
    // 图片上传
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.imgDialogVisible = true;
    },
    // 图片移除事件
    onRemove(file, fileList) {
      this.ruleForm.vouchpath = "";
    },
    // 提交表单
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (this.ruleForm.vouchpath === "") {
          this.$message.error("验证错误");
        }
        if (valid) {
          if (formName === "ruleForm") {
            if (this.ruleForm.payamt === "0") {
              this.$message.error("金额不能为0");
              return false;
            }
            if (this.ruleForm.payamt * 1 > 999999) {
              this.$message.error("金额不能大于999999");
              return false;
            }
            // if (this.ruleForm.vouchpath === "") {
            //   this.$message.error("请上传转账凭证！");
            //   return false;
            // }
            this.ChargeOffline();
          }
        } else {
          return false;
        }
      });
    },

    // 重置表单
    resetForm(formName) {
      this.$refs[formName].resetFields();
      this.$refs.upload.clearFiles();
    },

    /* 关闭弹窗事件 */
    close() {
      this.$emit("update:visible", false);
    },

    // 获取代理商
    async GetChildEntpLst() {
      this.selectOption.childentpOptions = [];
      const res = await getChildEntpLst();
      for (let i = 0; i < res.data.length; i++) {
        this.selectOption.childentpOptions.push({
          value: res.data[i].entpid,
          label: res.data[i].entpname,
        });
      }
    },
    // 获取付款方银行卡号列表
    async getCardList() {
      this.selectOption.cardListOptions = [];
      const res = await bankacctGetlist({ entpno: this.ruleForm.entpid });
      for (let i = 0; i < res.data.length; i++) {
        this.selectOption.cardListOptions.push({
          value: res.data[i].cardno,
          label: res.data[i].acctdesc,
          acctnm: res.data[i].acctnm,
          brnchno: res.data[i].brnchno,
          cardno: res.data[i].cardno,
        });
      }
    },
    // 获取平台收款银行卡号列表
    async getMyCardList() {
      this.selectOption.myCardListOptions = [];
      const res = await bankacctGetlist();
      for (let i = 0; i < res.data.length; i++) {
        this.selectOption.myCardListOptions.push({
          value: res.data[i].cardno,
          label: res.data[i].acctdesc,
          acctnm: res.data[i].acctnm,
          brnchno: res.data[i].brnchno,
          cardno: res.data[i].cardno,
        });
      }
    },
    // 保存
    async ChargeOffline() {
      const formData = new FormData();
      formData.append("entpid", this.ruleForm.entpid);
      formData.append("payercard", this.ruleForm.payercard);
      formData.append("payeecard", this.ruleForm.payeecard);
      formData.append("payamt", this.ruleForm.payamt);
      formData.append("remark", this.ruleForm.remark);
      formData.append("bankseq", this.ruleForm.bankseq);
      formData.append("vouchpath", this.ruleForm.vouchpath);
      const res = await chargeOffline(formData);
      if (res.rspcode === "00000") {
        this.$message({ message: "保存成功", type: "success" });
        this.resetForm("ruleForm");
        this.$refs.upload.clearFiles();
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
    },
  },
};
</script>

<style>
@media screen and (max-width: 1600px) {
  .detailDialog {
    top: -10%;
    width: 40%;
  }
  .demo-ruleForm {
    height: 60vh;
    padding-right: 10px;
    overflow-y: auto;
  }
}
@media screen and (max-width: 1300px) {
  .detailDialog {
    top: -10%;
    width: 55%;
  }
  .demo-ruleForm {
    height: 55vh;
    padding-right: 10px;
    overflow-y: auto;
  }
}
@media screen and (max-width: 1200px) {
  .detailDialog {
    top: -10%;
    width: 55%;
  }
  .demo-ruleForm {
    height: 45vh;
    padding-right: 10px;
    overflow-y: auto;
  }
}
</style>
