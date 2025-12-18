<template>
  <div>
    <el-dialog :visible="visible"
               @close="close"
               append-to-body
               :lock-scroll="false"
               width="40%"
               top="15vh">
      <div slot="title">
        <span style="font-size: 20px">全部重推</span>
        <span style="color: #409eff; font-size: 12px">({{ custname }})</span>
      </div>

      <el-form label-width="70px"
               style="padding-top: 10px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="流水日期">
              <el-date-picker v-model="trxdate"
                              style="width: 100%"
                              type="date"
                              value-format="Ymd"
                              :disabled="true">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="请求时间">
              <el-time-picker v-model="lnchRdsAgModel.daterange"
                              style="width: 100%"
                              type="time"
                              is-range
                              :clearable="false"
                              format="HH:mm"
                              range-separator="至">
              </el-time-picker>
            </el-form-item>
          </el-col>
        </el-row>

        <div style="text-align: right; margin-bottom: 2px">
          <el-button size="mini"
                     @click="close()">关闭</el-button>
          <el-button type="primary"
                     size="mini"
                     @click="lnchRdsAg()">提交</el-button>
        </div>
      </el-form>
    </el-dialog>
  </div>
</template>

    <script>
import { sendLnchRdsAg } from "@/api/stsrjctquery";

export default {
  name: "lnchrdsagmodel-dialog",
  props: {
    // 弹窗id
    id: {
      type: String,
      default () {
        return false;
      },
    },
    // 弹框是否显示
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    // 账号名
    custname: {
      type: String,
      default () {
        return false;
      },
    },
  },
  components: {},
  computed: {},
  watch: {
    async visible (value, oldValue) {
      if (value) {
        this.showLnchRdsAgModel(this.id, 1);
      }
    },
  },
  data () {
    return {
      trxdate: new Date(),
      // 以下为全部重推模态框 add by sys 20200423
      lnchRdsAgModel: {
        daterange: [],
        custnoLabel: "",
        custno: "",
        msgdate: "",
        isall: "",
        loading: false,
      },
      customerListOptions: [{ value: "*", label: "*-所有账号" }],
    };
  },
  mounted () {
    // 设置时间
    let beginTime = new Date(new Date().toLocaleDateString());
    let endTime = new Date();
    this.lnchRdsAgModel.daterange = [beginTime, endTime];
  },
  methods: {
    /*状态报告重推 add by zzw 20190322*/
    // copy by sys 20200423
    showLnchRdsAgModel (custno, isall) {
      var msgdate = new Date().format("Ymd");
      this.lnchRdsAgModel.msgdate = msgdate;
      this.lnchRdsAgModel.isall = isall;
    },

    // 重推提交
    async lnchRdsAg () {
      let that = this;
      /*后台响应前提交按钮不可使用 add by sys 20200513*/
      this.lnchRdsAgModel.loading = true;
      var custno = this.id;
      var msgdate = this.lnchRdsAgModel.msgdate;
      var isall = this.lnchRdsAgModel.isall;
      let params = {};
      params.custno = custno;
      params.msgdate = msgdate;
      params.bgrcvtime = that.lnchRdsAgModel.daterange[0].format("Ymd:Hi");
      params.edrcvtime = that.lnchRdsAgModel.daterange[1].format("Ymd:Hi");
      params.isall = isall;

      /* 全天的情况 不发送开始结束时间 add by sys 20200506 */
      if (
        new Date(that.lnchRdsAgModel.daterange[0]).format("Hi") == "0000" &&
        new Date(that.lnchRdsAgModel.daterange[1]).format("Hi") == "2359"
      ) {
        delete params.bgrcvtime;
        delete params.edrcvtime;
      }
      const res = await sendLnchRdsAg(params);
      if (res.rspcode == "00000") {
        if (res.HostCode === "000000") {
          this.$message.success("指令发送成功,请等待程序异步推送");
          this.$emit("update:visible", false);
          this.$emit("get-data");
        }
        // else {
        //   this.$message.error(res.HostMsg);
        // }
      }
    },
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
  },
};
</script>

    <style scoped>
.tableHeight {
  min-height: 20vh;
  max-height: 60vh;
}
</style>
