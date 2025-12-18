<template>
  <el-dialog
    :title="title"
    :visible="visible"
    :lock-scroll="false"
    append-to-body
    custom-class="approvePayBank-dialog"
    top="5vh"
    @close="close"
  >
    <el-tabs type="border-card" style="margin-top: -30px">
      <el-tab-pane label="详情">
        <el-form
          :model="ruleForm"
          ref="ruleForm"
          label-width="120px"
          class="demo-ruleForm"
          v-loading="showModel.loading"
        >
          <el-form-item label="收款银行卡" prop="sanbankcard">
            <el-input v-model="ruleForm.sanbankcard" disabled></el-input>
          </el-form-item>
          <el-form-item label="付款银行卡" prop="bankcard">
            <el-input v-model="ruleForm.bankcard" disabled></el-input>
          </el-form-item>
          <el-form-item label="机构" prop="entpid">
            <el-input v-model="ruleForm.entpid" disabled></el-input>
          </el-form-item>
          <el-form-item label="金额" prop="payamt">
            <el-input v-model="ruleForm.payamt" disabled></el-input>
          </el-form-item>
          <el-form-item label="银行流水" prop="bankseq">
            <el-input v-model="ruleForm.bankseq" disabled></el-input>
          </el-form-item>
          <el-form-item label="付款描述" prop="remark">
            <el-input v-model="ruleForm.remark" disabled></el-input>
          </el-form-item>
          <el-form-item label="转账凭证" prop="vouchpath">
            <a id="picPreviewLink" :href="ruleForm.vouchpath" target="_blank">
              <img
                style="max-width: 220px; max-height: 160px"
                :src="ruleForm.vouchpath"
              />
            </a>
          </el-form-item>
        </el-form>
        <div style="text-align: center; margin-right: 60%">
          <el-button
            prop=""
            type="primary"
            size="mini"
            @click="approvePayBankConfirm()"
            v-show="isShowBtn == this.isShow"
            >确认
          </el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
</template>

<script>
import {
  bankacctGetlist,
  getChildEntpLst,
  approvePayBankgetinfo,
  approvePayBankSave,
} from "@/api/account";
// import {getPayJnlLst, getuserinfo} from "@/api/account";

export default {
  name: "approvePayBank-dialog",
  props: {
    id: {
      type: String,
      default() {
        return "0";
      },
    },
    visible: {
      type: Boolean,
      default() {
        return false;
      },
    },
    type: {
      type: String,
      default() {
        return "";
      },
    },
    isShow: {
      type: Boolean,
      default() {
        return false;
      },
    },
  },
  mounted() {},
  watch: {
    // 弹框显示、关闭时的操作
    async visible(value, oldValue) {
      if (value) {
        this.showModel.loading = true;
        await this.getInfo(this.id);

        this.showModel.loading = false;
        // this.showModel.submitloading = true;
        // this.getPayJnlLst();
        // this.getuserinfo();
        // this.GetChildEntpLst();
        // this.getMyCardList();
        // this.getInfo(this.id);
      }
    },
  },
  data() {
    return {
      ruleForm: {
        // 表单
        orderno: "",
        sanbankcard: "",
        bankcard: "",
        entpid: "",
        payamt: "",
        bankseq: "",
        remark: "",
        vouchpath: "",

        status: "0",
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
        // type: "", // save-审核
        loading: false, // 弹框是否加载中
        submitloading: false,
      },
      isShowBtn: true,
      dialogImageUrl: "",
      imgDialogVisible: false,
    };
  },
  computed: {
    title() {
      return this.type === "save" ? "线下转入审核" : "查看转账凭证";
    },
  },

  methods: {
    // 获取单条信息
    async getInfo(id) {
      const formData = new FormData();
      formData.append("orderno", this.id);
      const res = await approvePayBankgetinfo(formData)
        .then(async (res) => {
          /* 给Vue的Data赋值 */
          if (res.rspcode === "00000") {
            for (let p in this.ruleForm) {
              if (res[p]) {
                this.ruleForm[p] = res[p];
              }
            }
          }
          this.showModel.loading = false;
        })
        .catch((err) => {
          this.showModel.loading = false;
        });
    },
    // 线下转入审核确认
    async approvePayBankConfirm() {
      const formData = new FormData();
      formData.append("entp", this.ruleForm.entpid);
      formData.append("payamt", this.ruleForm.payamt);
      formData.append("orderno", this.ruleForm.orderno);
      formData.append("fchk", 1);
      formData.append("adduid", "");
      const res = await approvePayBankSave(formData);
      if (res.rspcode === "00000") {
        this.$message.success("确认成功");
        this.$emit("update:visible", false);
        this.$emit("get-data");
      }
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
  },
};
</script>

<style>
@media screen and (min-width: 1300px) {
  .detailDialog {
    top: -10%;
    width: 35%;
  }
}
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
