<template>
  <div :class="className"
       :style="{ height: height, width: width }" />
</template>

<script>
import echarts from "echarts";
require("echarts/theme/macarons"); // echarts theme
import resize from "./mixins/resize";
// import { getStsSubsMon } from "@/api/stsquery";
// import { getSendMon } from "@/api/board";

export default {
  mixins: [resize],
  props: {
    className: {
      type: String,
      default: "chart",
    },
    width: {
      type: String,
      default: "100%",
    },
    height: {
      type: String,
      default: "350px",
    },
    autoResize: {
      type: Boolean,
      default: true,
    },
  },
  data () {
    return {
      chart: null,
      data: [],
      chartData: {
        expectedData: [],
        actualData: [],
      },
    };
  },
  async mounted () {
    await this.getList();
    // await this.getSedMonList();
    await this.$nextTick();
    this.initChart();
  },
  beforeDestroy () {
    if (!this.chart) {
      return;
    }
    this.chart.dispose();
    this.chart = null;
  },
  methods: {
    // 近半年订购用户增长趋势图，按月增长趋势
    async getList () {
      let params = {};
      params.trxbgdate = new Date(+new Date() - (365 / 2) * 24 * 3600 * 1000).format("Ymd"); // 半年前
      params.trxeddate = new Date().format("Ymd");
      const res = await getStsSubsMon(params);
      let list = {};
      for (let i in res.list) {
        if (!list[res.list[i].trxdate]) {
          list[res.list[i].trxdate] = +res.list[i].usercnt;
        } else {
          list[res.list[i].trxdate] += +res.list[i].usercnt;
        }
      }
      let chartData = { expectedData: [], actualData: [] };
      for (let month in list) {
        let find = false;
        for (let j in this.data) {
          if (this.data[j] == month) {
            find = true;
            break;
          }
        }
        if (!find) this.data.push(month);
        chartData.expectedData.push(list[month]);
      }
      this.chartData.expectedData = chartData.expectedData;
    },
    // 近半年短信发送趋势图
    async getSedMonList () {
      const res = await getSendMon();
      const trxbgdate = new Date(+new Date() - (365 / 2) * 24 * 3600 * 1000).format("Ym"); // 半年前
      let list = {};
      for (let i in res.subssendmon) {
        if (res.subssendmon[i].trxdate < trxbgdate) continue;
        if (!list[res.subssendmon[i].trxdate]) {
          list[res.subssendmon[i].trxdate] = +res.subssendmon[i].cnt;
        } else {
          list[res.subssendmon[i].trxdate] += +res.subssendmon[i].cnt;
        }
      }
      let chartData = { expectedData: [], actualData: [] };
      for (let month in list) {
        let find = false;
        for (let j in this.data) {
          if (this.data[j] == month) {
            find = true;
            break;
          }
        }
        if (!find) this.data.push(month);
        chartData.actualData.push(list[month]);
      }
      this.chartData.actualData = chartData.actualData;
    },
    initChart () {
      this.chart = echarts.init(this.$el, "macarons");
      this.setOptions(this.chartData);
    },
    setOptions ({ expectedData, actualData } = {}) {
      this.chart.setOption({
        xAxis: {
          data: this.data,
          boundaryGap: false,
          axisTick: {
            show: false,
          },
        },
        grid: {
          left: 10,
          right: 10,
          bottom: 20,
          top: 30,
          containLabel: true,
        },
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "cross",
          },
          padding: [5, 10],
        },
        yAxis: {
          axisTick: {
            show: false,
          },
        },
        legend: {
          data: ["订购用户", "短信发送"],
        },
        series: [
          {
            name: "订购用户",
            itemStyle: {
              normal: {
                color: "#FF005A",
                lineStyle: {
                  color: "#FF005A",
                  width: 2,
                },
              },
            },
            smooth: true,
            type: "line",
            data: expectedData,
            animationDuration: 2800,
            animationEasing: "cubicInOut",
          },
          {
            name: "短信发送",
            smooth: true,
            type: "line",
            itemStyle: {
              normal: {
                color: "#3888fa",
                lineStyle: {
                  color: "#3888fa",
                  width: 2,
                },
                areaStyle: {
                  color: "#f3f8ff",
                },
              },
            },
            data: actualData,
            animationDuration: 2800,
            animationEasing: "quadraticOut",
          },
        ],
      });
    },
  },
};
</script>
