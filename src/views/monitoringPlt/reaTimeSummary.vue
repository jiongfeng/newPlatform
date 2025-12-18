<template>
  <div class="app-container">
    <div id="box-top">
      <boxTop title="实时汇总"
              smallTitle="总览"></boxTop>
    </div>
    <div id="content"
         style="position: relative; padding-top: 10px">
      <el-tabs v-model="activeName"
               type="card"
               @tab-click="handleClick">
        <el-tab-pane label="客户提交"
                     name="first">
          <contentTable :label="label"
                        :list="list"
                        ref="contentTable"
                        :message="message"
                        :listLength="listLength"
                        v-if="activeName === 'first'"></contentTable>
        </el-tab-pane>
        <el-tab-pane label="通道发送"
                     name="second">
          <contentTable :label="label"
                        :list="list"
                        ref="contentTable"
                        :message="message"
                        :listLength="listLength"
                        v-if="activeName === 'second'"></contentTable>
        </el-tab-pane>
        <el-tab-pane label="状态返回"
                     name="third">
          <contentTable :label="label"
                        :list="list"
                        ref="contentTable"
                        :message="message"
                        :listLength="listLength"
                        v-if="activeName === 'third'"></contentTable>
        </el-tab-pane>
        <el-tab-pane label="状态推送"
                     name="fourth">
          <contentTable :label="label"
                        :list="list"
                        ref="contentTable"
                        :message="message"
                        :listLength="listLength"
                        v-if="activeName === 'fourth'"></contentTable>
        </el-tab-pane>
        <el-tab-pane label="机构计费"
                     name="fifth">
          <contentTable :label="label"
                        :list="list"
                        ref="contentTable"
                        :message="message"
                        :listLength="listLength"
                        v-if="activeName === 'fifth'"></contentTable>
        </el-tab-pane>
      </el-tabs>
      <el-button type="primary"
                 size="mini"
                 style="position: absolute; right: 1.2%; top: 2%"
                 @click="refresh"
                 icon="el-icon-refresh">刷新</el-button>
    </div>
  </div>
</template>

<script>
import boxTop from "@/views/monitoringPlt/components/boxTop";
import contentTable from "@/views/monitoringPlt/components/contentTable";
import {
  sumRTimeCustSmt,
  sumRTimeChnlSnd,
  sumRTimeChnlRpt,
  sumRTimeCustRds,
  sumRTimeCustAsync,
} from "@/api/monitoringPlatform";

export default {
  name: "reaTimeSummary",
  components: {
    boxTop,
    contentTable,
  },
  data () {
    return {
      activeName: "first",
      label: "客户提交",
      list: [],
      timestamp: "",
      timer: null,
      message: "",
      listLength: 0,
    };
  },
  mounted () {
    this.getCustList();
    this.timestamp = new Date().getTime();
    this.timeRefresh();
  },
  methods: {
    handleClick (tab, event) {
      this.label = tab.label;
      this.message = "";
      switch (this.label) {
        case "客户提交":
          this.getCustList();
          break;
        case "通道发送":
          this.getChnlList();
          break;
        case "状态返回":
          this.getChnlReturnList();
          break;
        case "状态推送":
          this.getCustPushList();
          break;
        case "机构计费":
          this.getCustFeeList();
          break;
      }
    },
    getCustList () {
      sumRTimeCustSmt({
        CustNo: "all",
        timestamp: this.timestamp,
      }).then((res) => {
        this.list = [];
        if (res.data.length === 0) {
          this.message = "没有数据可供显示";
          this.listLength = 0;
        } else {
          this.list = res.data.sort(this.compare("custno"));
          this.listLength = this.list.length;
        }
      });
    },
    getChnlList () {
      sumRTimeChnlSnd({
        ChnlNo: "all",
        timestamp: this.timestamp,
      }).then((res) => {
        this.list = [];
        if (res.data.length === 0) {
          this.message = "没有数据可供显示";
          this.listLength = 0;
        } else {
          this.list = res.data.sort(this.compare("chnlno"));
          this.listLength = this.list.length;
        }
      });
    },
    getChnlReturnList () {
      sumRTimeChnlRpt({
        ChnlNo: "all",
        timestamp: this.timestamp,
      }).then((res) => {
        this.list = [];
        if (res.data.length === 0) {
          this.message = "没有数据可供显示";
          this.listLength = 0;
        } else {
          this.list = res.data.sort(this.compare("chnlno"));
          this.listLength = this.list.length;
        }
      });
    },
    getCustPushList () {
      sumRTimeCustRds({
        CustNo: "all",
        timestamp: this.timestamp,
      }).then((res) => {
        this.list = [];
        if (res.data.length === 0) {
          this.message = "没有数据可供显示";
          this.listLength = 0;
        } else {
          this.list = res.data.sort(this.compare("custno"));
          this.listLength = this.list.length;
        }
      });
    },
    getCustFeeList () {
      sumRTimeCustAsync({
        CustNo: "all",
        timestamp: this.timestamp,
      }).then((res) => {
        this.list = [];
        if (res.data.length === 0) {
          this.message = "没有数据可供显示";
          this.listLength = 0;
        } else {
          this.list = res.data.sort(this.compare("custno"));
          this.listLength = this.list.length;
        }
      });
    },
    // 刷新按钮
    refresh () {
      switch (this.label) {
        case "客户提交":
          this.getCustList();
          break;
        case "通道发送":
          this.getChnlList();
          break;
        case "状态返回":
          this.getChnlReturnList();
          break;
        case "状态推送":
          this.getCustPushList();
          break;
        case "机构计费":
          this.getCustFeeList();
          break;
      }
    },
    timeRefresh () {
      let that = this;
      that.cleTimeRefresh();
      that.timer = setInterval(() => {
        switch (that.label) {
          case "客户提交":
            that.getCustList();
            break;
          case "通道发送":
            that.getChnlList();
            break;
          case "状态返回":
            that.getChnlReturnList();
            break;
          case "状态推送":
            that.getCustPushList();
            break;
          case "机构计费":
            this.getCustFeeList();
            break;
        }
        this.$refs.contentTable.clearSerch();
      }, 15000);
    },
    cleTimeRefresh () {
      clearInterval(this.timer);
    },
    // slot排序
    compare (property) {
      return function (b, a) {
        let x = a[property].substr(0, 1).charCodeAt();
        let y = b[property].substr(0, 1).charCodeAt();
        return x - y;
      };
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
</style>
