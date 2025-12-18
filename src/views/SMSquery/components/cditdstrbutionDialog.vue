<!--上行短信条件分发弹窗 add by wcy 20221125-->
<template>
  <el-dialog title="条件分发"
             :visible="visible"
             @close="close"
             width="30%">
    <el-form label-width="100px">
      <el-row>
        <el-col :span="24">
          <el-form-item label="原短信账号"
                        required>
            <el-select v-model="formModel.CustNo"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="目的短信账号"
                        required>
            <el-select v-model="formModel.NewCustNo"
                       filterable
                       clearable
                       size="mini"
                       placeholder="请选择">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="手机号">
            <el-input v-model="formModel.Phone"
                      size="mini"
                      style="width: 60%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="原始上行服务号">
            <el-input v-model="formModel.ServiceNo"
                      size="mini"
                      style="width: 60%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="制定时间">
            <el-date-picker v-model="this.daterange"
                            :clearable="false"
                            :editable="false"
                            type="daterange"
                            size="mini"
                            style="width: 70%"
                            placeholder="选择日期范围"></el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
      <br />
      <el-row>
        <el-button size="mini"
                   style="float: right"
                   type="primary"
                   @click="distribute">重发</el-button>
      </el-row>
    </el-form>
  </el-dialog>
</template>

<script>
import { getCustNoList } from "@/utils/commonRequests";
import { getuserinfo, getresend } from "@/api/SMSquery";

export default {
  name: "cditdstrbution-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    daterange: {
      type: Array,
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        await this.GetCustNoList();
        await this.Getmyusername(); //获取操作用户
      }
    },
  },
  data () {
    return {
      formModel: {
        CustNo: "",
        NewCustNo: "",
        Phone: "",
        ServiceNo: "",
        DealUser: "",
      },
      customerListOptions: [],
    };
  },
  methods: {
    //关闭弹窗事件
    close () {
      this.$emit("update:visible", false);
    },
    //获取客户列表
    async GetCustNoList () {
      const list = await getCustNoList();
      this.customerListOptions = list;
      this.customerListOptions.unshift({
        value: "*",
        label: "*-未能匹配用户",
      });
    },
    //获取操作用户
    async Getmyusername () {
      const res = await getuserinfo();
      this.formModel.DealUser = res.uname;
    },
    //重发
    async distribute () {
      if (this.formModel.CustNo == this.formModel.NewCustNo) {
        this.$message.error("目的账号和原账号不能相同");
      }
      let params = {};
      params.TrxCode = "modMoJnlCustNo";
      params.BgDate = this.daterange[0].format("Ymd");
      params.EdDate = this.daterange[1].format("Ymd");
      params.CustNo = this.formModel.CustNo;
      params.NewCustNo = this.formModel.NewCustNo;
      params.ServiceNo = this.formModel.ServiceNo;
      params.Phone = this.formModel.Phone;
      params.DealUser = this.formModel.DealUser;
      const res = await getresend(params);
      if (res.rspcode == "00000") {
        if (res._hostcode != "000000") {
          this.$message.error(res._errmsg);
        } else {
          this.$message.success(
            "操作成功  总条数：" +
            res.TotalCnt +
            "更新并重发成功数：" +
            res.UpdateCnt +
            "重发失败数：" +
            res.FailCnt
          );
          this.close();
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
/deep/ .el-form-item {
  margin-bottom: 5px;
}
/deep/.el-range-editor--medium .el-range-input {
  font-size: 10px;
}
</style>
