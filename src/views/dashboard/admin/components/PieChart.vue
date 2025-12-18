<template>
  <div :class="className"
       :style="{ height: height, width: width }" />
</template>

<script>
import echarts from "echarts";
require("echarts/theme/macarons"); // echarts theme
import resize from "./mixins/resize";
// import { getSubsMon } from "@/api/board";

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
      default: "300px",
    },
    // 月\季度\年
    datetime: {
      type: String,
      default: "M",
    },
  },
  data () {
    return {
      chart: null,
      legendData: [],
      data: [],
    };
  },
  async mounted () {
    // await this.getList();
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
    // 本月\季度\年各个栏目订购占比图
    async getList () {
      const res = await getSubsMon({ month: new Date().format("Ym") });
      let list = res.getsubsmon;
      list.sort((a, b) => {
        return (+b.cnt) - (+a.cnt);
      });
      for (let i in list) {
        if (i >= 6) {
          this.data[6] = { value: list[i].cnt, name: "其他" };
          this.legendData[6] = list[i].subsid;
        } else {
          this.data[i] = { value: list[i].cnt, name: list[i].subsid };
          this.legendData[i] = list[i].subsid;
        }
      }
    },
    initChart () {
      this.chart = echarts.init(this.$el, "macarons");

      this.chart.setOption({
        tooltip: {
          trigger: "item",
          formatter: "{a} <br/>{b} : {c} ({d}%)",
        },
        legend: {
          left: "center",
          bottom: "10",
          data: this.legendData,
        },
        series: [
          {
            name: "本月各个栏目发送占比",
            type: "pie",
            roseType: "radius",
            radius: [15, 95],
            center: ["50%", "38%"],
            data: this.data,
            animationEasing: "cubicInOut",
            animationDuration: 2600,
          },
        ],
      });
    },
  },
};
</script>
