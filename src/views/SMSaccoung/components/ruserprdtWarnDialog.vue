<template>
  <el-dialog
    title="预警设置"
    :visible="visible"
    custom-class="prdwarn-dialog"
    @close="close"
  >
    <el-form
      :model="warnForm"
      :rules="warnRules"
      ref="warnForm"
      label-width="100px"
      class="demo-ruleForm"
    >
      <el-form-item label="机构" prop="CustName" required>
        <el-input v-model="warnForm.CustName" disabled></el-input>
      </el-form-item>
      <el-form-item label="产品" prop="PrdtName">
        <el-input v-model="warnForm.PrdtName" disabled></el-input>
      </el-form-item>
      <el-form-item label="阈值" prop="WarnCnt">
        <el-input-number
          :min="1"
          :max="999999"
          v-model="warnForm.WarnCnt"
        ></el-input-number>
        <span
          >&nbsp;&nbsp;&nbsp;当前可用条数<span class="badge-warning">{{
            warnForm.validcnt
          }}</span></span
        >
      </el-form-item>
      <el-form-item label="接收号码" prop="Receiver">
        <el-input
          type="textarea"
          :rows="3"
          placeholder="多个号码用“,”隔开"
          v-model="warnForm.Receiver"
          v-on:blur="blurPhonestrlist"
        >
        </el-input>
        <div style="color: #f56c6c">
          注意：多号码请用英文逗号“,”隔开，上限5个号码。
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button
        type="primary"
        @click="warnSubmitForm('warnForm')"
        :disabled="isPostPay"
        :title="isPostPay && '后付费账号无需设置预警'"
        >保存
      </el-button>
      <el-button @click="warnResetForm('warnForm')">重置</el-button>
      <el-button
        type="danger"
        v-if="warnForm.edittype != 'add'"
        @click="deleteUserWarn"
        >取消预警设置</el-button
      >
    </template>
  </el-dialog>
</template>

<script>
import {
  adduserwarn,
  deluserwarn,
  getUserInfo,
  getuserwarninfo,
  updateuserwarn,
} from "@/api/SMSaccoung/ruserprdt";
import { getCustLst, getPrdtIdLst } from "@/api/commonApi";

export default {
  name: "ruserprdt-warn-dialog",
  props: ["visible", "linedata"],
  watch: {
    async visible(value, oldValue) {
      if (value) {
        await this.GetCustLst();
        await this.GetPrdtIdLst();

        let cname = "";
        let pname = "";
        for (let i = 0; i < this.customerListOptions.length; i++) {
          if (this.customerListOptions[i].value === this.linedata.custno) {
            cname = this.customerListOptions[i].label;
          }
        }
        for (let i = 0; i < this.prdtListOptions.length; i++) {
          if (this.prdtListOptions[i].value === this.linedata.prdtid) {
            pname = this.prdtListOptions[i].label;
          }
        }

        this.warnForm.CustNo = this.linedata.custno;
        this.warnForm.PrdtId = this.linedata.prdtid;
        this.warnForm.CustName = cname;
        this.warnForm.PrdtName = pname;
        this.warnForm.validcnt = this.linedata.validcnt;
        await this.GetUserInfo(this.linedata.custno);
        await this.Getuserwarninfo(this.linedata.custno, this.linedata.prdtid);
      }
    },
  },
  data() {
    return {
      customerListOptions: [],
      prdtListOptions: [],
      warnForm: {
        edittype: "",
        CustNo: "",
        PrdtId: "",
        CustName: "",
        PrdtName: "",
        WarnCnt: "1000",
        validcnt: "0",
        Receiver: "",
        SmsContent1: "",
        SmsContent2: "",
      },
      warnRules: {
        Receiver: [
          { required: true, message: "请输入接收号码", trigger: "blur" },
          { min: 0, max: 60, message: "请输入1~60个字符", trigger: "blur" },
        ],
      },
      isPostPay: true, //是否为后付费 add by sys 20200722
    };
  },
  mounted() {},
  methods: {
    // 预警设置 监听号码输入
    blurPhonestrlist() {
      let reg =
        /(\b\+?1((((3[4-9])|(47)|(5[0-2])|(5[7-9])|(65)|(72)|(78)|(8[2-4])|(8[7-8])|(98))[0-9]{8})|(70[356][0-9]{7}))\b)|(\b\+?1((((3[0-2])|(45)|(5[5-6])|(6[6-7])|(71)|(7[5-6])|(8[5-6]))[0-9]{8})|(70[4789][0-9]{7}))\b)|(\b\+?1((33[0-9])|(49[0-9])|(53[0-9])|(70[0-2])|(73[0-9])|(77[0-9])|(80[0-9])|(81[0-9])|(89[0-9])|(91)[0-9]|(99[0-9]))([0-9]{7})\b)/g;
      let mobiles = this.warnForm.Receiver;
      let mobileList = mobiles.match(reg);
      if (mobileList) {
        if (mobileList.length > 5) {
          this.$message.error("最多可输入5个接收号码，请检查！");
          return;
        }
        let showMobiles = mobileList.join(",");
        this.warnForm.Receiver = showMobiles;
      } else {
        this.warnForm.Receiver = "";
      }
    },

    // 预警设置 表单提交
    warnSubmitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (this.warnForm.edittype === "add") {
            this.addInfo();
          } else {
            this.updateInfo();
          }
        } else {
          this.$message.error("验证错误");
        }
      });
    },

    // 预警设置 重置表单
    warnResetForm(formName) {
      this.warnForm.WarnCnt = "1000";
      this.warnForm.Receiver = "";
    },

    /* 新增 用户信息  note by zhl*/
    async addInfo() {
      const formData = new FormData();
      formData.append("CustNo", this.warnForm.CustNo);
      formData.append("PrdtId", this.warnForm.PrdtId);
      formData.append("CustName", this.warnForm.CustName);
      formData.append("PrdtName", this.warnForm.PrdtName);
      formData.append("WarnCnt", this.warnForm.WarnCnt);
      formData.append("Receiver", this.warnForm.Receiver);
      formData.append("SmsContent1", this.warnForm.SmsContent1);
      formData.append("SmsContent2", this.warnForm.SmsContent2);
      const res = await adduserwarn(formData);
      if (res.rspcode === "00000") {
        this.$emit("update:visible", false);
        this.$message.success("保存成功");
      }
    },

    /* 更新用户信息  note by zhl */
    async updateInfo() {
      const formData = new FormData();
      formData.append("CustNo", this.warnForm.CustNo);
      formData.append("PrdtId", this.warnForm.PrdtId);
      formData.append("CustName", this.warnForm.CustName);
      formData.append("PrdtName", this.warnForm.PrdtName);
      formData.append("WarnCnt", this.warnForm.WarnCnt);
      formData.append("Receiver", this.warnForm.Receiver);
      formData.append("SmsContent1", this.warnForm.SmsContent1);
      formData.append("SmsContent2", this.warnForm.SmsContent2);
      const res = await updateuserwarn(formData);
      if (res.rspcode === "00000") {
        this.$emit("update:visible", false);
        this.$message.success("保存成功");
      }
    },

    /* 删除 用户信息  note by zhl*/
    deleteUserWarn() {
      this.$confirm("确认要删除该预警设置吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        const formData = new FormData();
        formData.append("CustNo", this.warnForm.CustNo);
        formData.append("PrdtId", this.warnForm.PrdtId);
        formData.append("CustName", this.warnForm.CustName);
        formData.append("PrdtName", this.warnForm.PrdtName);
        formData.append("WarnCnt", this.warnForm.WarnCnt);
        formData.append("Receiver", this.warnForm.Receiver);
        formData.append("SmsContent1", this.warnForm.SmsContent1);
        formData.append("SmsContent2", this.warnForm.SmsContent2);
        deluserwarn(formData).then((res) => {
          if (res.rspcode === "00000") {
            this.$emit("update:visible", false);
            this.$message.success("取消预警成功");
          }
        });
      });
    },
    // 查看是否为后付费 add by sys 20200722
    async GetUserInfo(id) {
      const formData = new FormData();
      formData.append("custno", id);
      const res = await getUserInfo(formData);
      if (res.rspcode === "00000") {
        this.isPostPay = res.feestyle == 2;
      }
    },
    /* 获取用户单条信息并赋值   note by zhl */
    async Getuserwarninfo(cid, pid) {
      const formData = new FormData();
      formData.append("CustNo", cid);
      formData.append("PrdtId", pid);
      const res = await getuserwarninfo(formData);
      if (res.rspcode === "00000") {
        /* 给Vue的Data赋值 */
        this.warnForm.CustNo = res.custno;
        this.warnForm.PrdtId = res.prdtid;
        this.warnForm.CustName = res.custname;
        this.warnForm.PrdtName = res.prdtname;
        this.warnForm.WarnCnt = res.warncnt;
        this.warnForm.Receiver = res.receiver;
        this.warnForm.SmsContent1 = res.smscontent1;
        this.warnForm.SmsContent2 = res.smscontent2;
        this.warnForm.edittype = "update";
      } else if (res.rspcode === "041002") {
        this.warnForm.edittype = "add";
      } else {
      }
    },
    /* 获取机构列表 */
    async GetCustLst() {
      let that = this;
      const rsp = await getCustLst();
      let data = rsp.data;
      for (let i = 0; i < data.length; i++) {
        that.customerListOptions.push({
          value: data[i].custno,
          label: data[i].custno + "-" + data[i].custname,
          feestyle: data[i].feestyle,
        });
      }
    },
    /* 获取产品列表 */
    async GetPrdtIdLst() {
      let that = this;
      const rsp = await getPrdtIdLst();
      let data = rsp.data;
      for (let i = 0; i < data.length; i++) {
        that.prdtListOptions.push({
          value: data[i].prdtid,
          label: data[i].prdtid + "-" + data[i].prdtname,
        });
      }
    },
    /* 关闭弹窗事件 */
    close() {
      this.$emit("update:visible", false);
      this.warnResetForm();
    },
  },
};
</script>

<style>
.badge-warning {
  background-color: #f8ac59;
  color: white;
  padding: 3px 6px;
  border-radius: 30px;
}

@media screen and (min-width: 1201px) {
  .prdwarn-dialog {
    width: 50%;
    /*height: 450px;*/
  }
}
@media screen and (max-width: 1300px) {
  .prdwarn-dialog {
    top: -10%;
    width: 70%;
  }
  .demo-ruleForm {
    height: 55vh;
    overflow-y: auto;
    padding-right: 10px;
  }
}
@media screen and (max-width: 1100px) {
  .prdwarn-dialog {
    top: -10%;
    width: 70%;
  }
  .demo-ruleForm {
    height: 50vh;
    overflow-y: auto;
    padding-right: 10px;
  }
}
</style>
