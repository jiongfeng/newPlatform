<template>
  <div class="dashboard-editor-container">
    <panel-group @handleSetLineChartData="handleSetLineChartData" />

    <el-card :body-style="{ 'padding-top': '0px', 'padding-bottom': '0px' }">
      <div slot="header">更新日志</div>
      <el-collapse accordion
                   v-model="versionIndex">
        <el-collapse-item v-for="(value, index) in versionList"
                          :key="index"
                          :title="'版本号：V' + value.version"
                          :name="index">
          <p style="padding: 5px"
             v-html="value.desc.replace(/\n/g, '<br>')"></p>
          <div class="bottom clearfix">
            <span class="time"
                  style="font-size: 14px; float: right"> 更新时间：{{ value.regtime }}</span>
          </div>
        </el-collapse-item>
      </el-collapse>
    </el-card>
    <!-- <el-row style="background:#fff;padding:16px 16px 0;margin-bottom:32px;">
      <line-chart :chart-data="lineChartData" />
    </el-row> -->

    <!-- <el-row :gutter="32">
      <el-col :xs="24" :sm="24" :lg="8">
        <div class="chart-wrapper">
          <pie-chart datetime="M" />
        </div>
      </el-col>
      <el-col :xs="24" :sm="24" :lg="8">
        <div class="chart-wrapper">
          <pie-chart datetime="Q"/>
        </div>
      </el-col>
      <el-col :xs="24" :sm="24" :lg="8">
        <div class="chart-wrapper">
          <pie-chart datetime="Y"/>
        </div>
      </el-col>
    </el-row> -->
  </div>
</template>

<script>
import GithubCorner from "@/components/GithubCorner";
import PanelGroup from "./components/PanelGroup";
import LineChart from "./components/LineChart";
import RaddarChart from "./components/RaddarChart";
import PieChart from "./components/PieChart";
import BarChart from "./components/BarChart";
import TransactionTable from "./components/TransactionTable";
import TodoList from "./components/TodoList";
import BoxCard from "./components/BoxCard";
import { getVersionList } from "@/api/version";

const lineChartData = {
  newVisitis: {
    expectedData: [100, 120, 161, 134, 105, 160, 165],
    actualData: [120, 82, 91, 154, 162, 140, 145],
  },
  messages: {
    expectedData: [200, 192, 120, 144, 160, 130, 140],
    actualData: [180, 160, 151, 106, 145, 150, 130],
  },
  purchases: {
    expectedData: [80, 100, 121, 104, 105, 90, 100],
    actualData: [120, 90, 100, 138, 142, 130, 130],
  },
  shoppings: {
    expectedData: [130, 140, 141, 142, 145, 150, 160],
    actualData: [120, 82, 91, 154, 162, 140, 130],
  },
};

export default {
  name: "DashboardAdmin",
  components: {
    GithubCorner,
    PanelGroup,
    LineChart,
    RaddarChart,
    PieChart,
    BarChart,
    TransactionTable,
    TodoList,
    BoxCard,
  },
  data () {
    return {
      lineChartData: lineChartData.newVisitis,
      versionList: [],
      versionIndex: 0, // 默认显示第一个
    };
  },
  async mounted () {
    const res = await getVersionList();
    this.versionList = res.list;
    // this.versionList.sort(this.sortByVersion);
  },
  methods: {
    handleSetLineChartData (type) {
      this.lineChartData = lineChartData[type];
    },
    // 排序
    sortByVersion (x, y) {
      let v1 = x.version;
      let v2 = y.version;
      if (v1 === v2) {
        return 0;
      }

      const vs1 = v1.split(".").map((a) => parseInt(a));
      const vs2 = v2.split(".").map((a) => parseInt(a));

      const length = Math.min(vs1.length, vs2.length);
      for (let i = 0; i < length; i++) {
        if (vs1[i] > vs2[i]) {
          return -1;
        } else if (vs1[i] < vs2[i]) {
          return 1;
        }
      }

      if (length === vs1.length) {
        return 1;
      } else {
        return -1;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.dashboard-editor-container {
  padding: 32px;
  background-color: rgb(240, 242, 245);
  position: relative;

  .github-corner {
    position: absolute;
    top: 0px;
    border: 0;
    right: 0;
  }

  .chart-wrapper {
    background: #fff;
    padding: 16px 16px 0;
    margin-bottom: 32px;
  }
}

@media (max-width: 1024px) {
  .chart-wrapper {
    padding: 8px;
  }
}
</style>
