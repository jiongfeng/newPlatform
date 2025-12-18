<template>
  <div class="app-container">
    <div>
      <boxTop title="系统总览"
              smallTitle="曲线"></boxTop>
    </div>
    <div style="padding-top: 10px">
      <el-tabs v-model="activeName"
               type="card"
               @tab-click="handleClick">
        <el-tab-pane label="客户提交"
                     name="first"
                     :disabled="label === '客户提交'">
          <div style="margin-top: 5px">
            <chartDisplay :label="label"
                          :options="options"
                          v-if="activeName == 'first'"
                          @conditionChange="conditionChange">
            </chartDisplay>
          </div>
          <div style="margin-top: 20px">
            <echarts :echartOptions="echartOptions"
                     :label="label"
                     :tableList="tableList"
                     :options="options"
                     :NumType="NumType"
                     :CustNo="CustNo"
                     :fUnit="fUnit"
                     :Interval="Interval"
                     :historyTime="historyTime"
                     :startTime="startTime"
                     v-if="activeName === 'first'">
            </echarts>
          </div>
        </el-tab-pane>
        <el-tab-pane label="通道发送"
                     name="second"
                     :disabled="label === '通道发送'">
          <div style="margin-top: 5px">
            <chartDisplay :label="label"
                          :options="options"
                          v-if="activeName === 'second'"
                          @conditionChange="conditionChange">
            </chartDisplay>
          </div>
          <div style="margin-top: 20px">
            <echarts :echartOptions="echartOptions"
                     :label="label"
                     :tableList="tableList"
                     :options="options"
                     :NumType="NumType"
                     :ChnlNo="ChnlNo"
                     averageTime="平均耗时"
                     :fUnit="fUnit"
                     :Interval="Interval"
                     :historyTime="historyTime"
                     :startTime="startTime"
                     v-if="activeName === 'second'">
            </echarts>
          </div>
        </el-tab-pane>
        <el-tab-pane label="状态返回"
                     name="third"
                     :disabled="label === '状态返回'">
          <div style="margin-top: 5px">
            <chartDisplay :label="label"
                          :options="options"
                          v-if="activeName === 'third'"
                          @conditionChange="conditionChange">
            </chartDisplay>
          </div>
          <div style="margin-top: 20px">
            <echarts :echartOptions="echartOptions"
                     :label="label"
                     :tableList="tableList"
                     :options="options"
                     :NumType="NumType"
                     :ChnlNo="ChnlNo"
                     averageTime="平均耗时"
                     :fUnit="fUnit"
                     :Interval="Interval"
                     :historyTime="historyTime"
                     :startTime="startTime"
                     v-if="activeName === 'third'">
            </echarts>
          </div>
        </el-tab-pane>
        <el-tab-pane label="状态推送"
                     name="fourth"
                     :disabled="label === '状态推送'">
          <div style="margin-top: 5px">
            <chartDisplay :label="label"
                          :options="options"
                          v-if="activeName === 'fourth'"
                          @conditionChange="conditionChange">
            </chartDisplay>
          </div>
          <div style="margin-top: 20px">
            <echarts :echartOptions="echartOptions"
                     :label="label"
                     :tableList="tableList"
                     :options="options"
                     :NumType="NumType"
                     :CustNo="CustNo"
                     averageTime="平均耗时"
                     :fUnit="fUnit"
                     :Interval="Interval"
                     :historyTime="historyTime"
                     :startTime="startTime"
                     v-if="activeName === 'fourth'">
            </echarts>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>
<script>
import boxTop from "./components/boxTop";
import chartDisplay from "@/views/monitoringPlt/components/chartDisplay";
import echarts from "@/views/monitoringPlt/components/echarts";
import timeSharingTable from "@/views/monitoringPlt/components/timeSharingTable";
import {
  getCustSmtByInterval,
  getChnlSndByInterval,
  getChnlRptByTInterval,
  getCustRdsByInterval,
} from "@/api/monitoringPlatform";
export default {
  name: "timeSharingCurve",
  components: {
    boxTop,
    chartDisplay,
    echarts,
    timeSharingTable,
  },
  data () {
    return {
      activeName: "first",
      label: "客户提交",
      CustNo: "*",
      ChnlNo: "*",
      historyTime: "",
      startTime: "",
      fUnit: "",
      Interval: "",
      RecTime: "",
      options: [],
      echartOptions: [],
      tableList: [],
      timer: null,
      NumType: "",
      timeData: "", //当表格为今天时计费平均耗时为NaN
    };
  },
  created () {
    this.cont = 0;
    this.RecTime = new Date().format("Y-m-d H:i:s");
  },
  methods: {
    conditionChange (item) {
      this.cleRefresh();
      this.timeData = new Date(item.timeData).format("Y-m-d");
      if (
        new Date(item.timeData).format("Y-m-d") == new Date().format("Y-m-d")
      ) {
        this.historyTime = "";
        if (item.startTime === "" || item.startTime === null) {
          this.startTime = "";
        } else {
          this.startTime = new Date(item.startTime).format("H:i");
        }

        this.fUnit = item.timelengh;
        this.Interval = item.interlengh;
        this.NumType = item.NumType;
        if (this.label === "客户提交" || this.label === "状态推送") {
          this.CustNo = item.value;
        } else {
          this.ChnlNo = item.value;
        }

        switch (this.label) {
          case "客户提交":
            this.cusSub();
            break;
          case "通道发送":
            this.chanTran();
            break;
          case "状态返回":
            this.staReturn();
            break;
          case "状态推送":
            this.staPush();
            break;
        }
        this.refresh();
      } else if (item.timeData === null) {
        this.cleRefresh();
        this.historyTime = "";
        if (item.startTime === "" || item.startTime === null) {
          this.startTime = "";
        } else {
          this.startTime = new Date(item.startTime).format("H:i");
        }
        this.fUnit = item.timelengh;
        this.Interval = item.interlengh;
        this.NumType = item.NumType;
        if (this.label === "客户提交" || this.label === "状态推送") {
          this.CustNo = item.value;
        } else {
          this.ChnlNo = item.value;
        }
        switch (this.label) {
          case "客户提交":
            this.cusSub();
            break;
          case "通道发送":
            this.chanTran();
            break;
          case "状态返回":
            this.staReturn();
            break;
          case "状态推送":
            this.staPush();
            break;
        }
        this.refresh();
      } else {
        this.cleRefresh();
        if (this.label === "客户提交" || this.label === "状态推送") {
          this.CustNo = item.value;
        } else {
          this.ChnlNo = item.value;
        }
        this.historyTime = new Date(item.timeData).format("Y-m-d");
        this.fUnit = item.timelengh;
        this.Interval = item.interlengh;
        this.NumType = item.NumType;
        if (item.startTime === "" || item.startTime === null) {
          this.startTime = "";
        } else {
          this.startTime = new Date(item.startTime).format("H:i");
        }
        switch (this.label) {
          case "客户提交":
            this.cusSub();
            break;
          case "通道发送":
            this.chanTran();
            break;
          case "状态返回":
            this.staReturn();
            break;
          case "状态推送":
            this.staPush();
            break;
        }
      }
    },
    handleClick (tab, event) {
      this.historyTime = "";
      this.startTime = "";
      this.echartOptions = [];
      this.tableList = [];
      this.label = tab.label;
      // switch (this.label) {
      //   case "客户提交":
      //     this.cusSub();
      //     break;
      //   case "通道发送":
      //     this.chanTran();
      //     break;
      //   case "状态返回":
      //     this.staReturn();
      //     break;
      //   case "状态推送":
      //     this.staPush();
      //     break;
      // }
    },
    cusSub () {
      this.getCustSmt();
    },
    chanTran () {
      this.getChnlSmt();
    },
    staReturn () {
      this.getstaReturnSmt();
    },
    staPush () {
      this.getstaPushSmt();
    },
    getCustSmt () {
      this.options = []
      const formData = new FormData();
      formData.append("CustNo", this.CustNo);
      formData.append("historyTime", this.historyTime);
      formData.append("fUnit", this.fUnit);
      formData.append("Interval", this.Interval);
      formData.append("startTime", this.startTime);
      getCustSmtByInterval(formData).then((res) => {
        this.options = res.custlst;
        if (res.custlst) {
          this.options.unshift({ custno: "*", custname: "所有客户" });
        } else {
          this.options = [{ custno: "*", custname: "所有客户" }]
        }
        this.echartOptions = res.data;
      });
    },
    getChnlSmt () {
      this.options = []
      const formData = new FormData();
      formData.append("ChnlNo", this.ChnlNo);
      formData.append("historyTime", this.historyTime);
      formData.append("fUnit", this.fUnit);
      formData.append("Interval", this.Interval);
      formData.append("startTime", this.startTime);
      getChnlSndByInterval(formData).then((res) => {
        this.echartOptions = [];
        this.options = res.chnllst;
        this.options.unshift({ chnlno: "*", chnlname: "所有通道" });
        for (let i = 0; i < res.data.length; i++) {
          this.echartOptions.push({
            chnlno: res.data[i].chnlno,
            costttl: res.data[i].costttl,
            feecnt: res.data[i].feecnt,
            smscnt: res.data[i].smscnt,
            rectime: res.data[i].rectime,
          });
        }
      });
    },
    getstaReturnSmt () {
      this.options = []
      const formData = new FormData();
      formData.append("ChnlNo", this.ChnlNo);
      formData.append("historyTime", this.historyTime);
      formData.append("fUnit", this.fUnit);
      formData.append("Interval", this.Interval);
      formData.append("startTime", this.startTime);
      getChnlRptByTInterval(formData).then((res) => {
        this.echartOptions = [];
        this.options = res.chnllst;
        this.options.unshift({ chnlno: "*", chnlname: "所有通道" });
        for (let i = 0; i < res.data.length; i++) {
          this.echartOptions.push({
            chnlno: res.data[i].chnlno,
            costttl: res.data[i].costttl,
            feecnt: res.data[i].feecnt,
            smscnt: res.data[i].smscnt,
            rectime: res.data[i].rectime,
          });
        }
      });
    },
    getstaPushSmt () {
      this.options = []
      const formData = new FormData();
      formData.append("CustNo", this.CustNo);
      formData.append("historyTime", this.historyTime);
      formData.append("fUnit", this.fUnit);
      formData.append("Interval", this.Interval);
      formData.append("startTime", this.startTime);
      getCustRdsByInterval(formData).then((res) => {
        this.options = res.custlst;
        this.options.unshift({ custno: "*", custname: "所有客户" });
        this.echartOptions = res.data;
      });
    },
    refresh () {
      let that = this;
      that.timer = setInterval(() => {
        switch (that.label) {
          case "客户提交":
            that.cusSub();
            break;
          case "通道发送":
            that.chanTran();
            break;
          case "状态返回":
            that.staReturn();
            break;
          case "状态推送":
            that.staPush();
            break;
        }
      }, 1000);
    },
    cleRefresh () {
      clearInterval(this.timer);
    },
  },
  beforeDestroy () {
    clearInterval(this.timer);
  },
};
</script>

<style scoped>
.app-container {
  padding-top: 10px;
}
/deep/ .el-tabs__item {
  line-height: 30px;
  height: 30px;
  font-size: 12px;
}
/deep/ .el-tabs__item.is-disabled {
  color: #1890ff;
}
</style>
