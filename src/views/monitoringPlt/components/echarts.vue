<template>
  <div>
    <div id="chart-part1"
         style="width: 100%; height: 300px"></div>
    <div v-if="label === '客户提交'">
      <el-dialog title="客户提交明细"
                 :visible.sync="dialogVisible"
                 width="30%">
        <span style="margin-bottom: 15px">时间：{{ clickTime }}</span>
        <el-table :data="dialogtable"
                  border
                  stripe
                  :header-cell-style="{padding: '5px'}"
                  :cell-style="{padding: '5px'}">
          <el-table-column property="custname"
                           label="客户">
            <template slot-scope="scope">
              <div v-html="custnoFormatter(scope.row.custname)">
                {{ scope.row.custname }}
              </div>
            </template>
          </el-table-column>
          <el-table-column v-if="NumType === '1'"
                           property="smscnt"
                           label="短信条数"
                           width="160"></el-table-column>
          <el-table-column v-if="NumType === '2'"
                           property="smscnt"
                           label="计费条数"
                           width="160"></el-table-column>
        </el-table>
        <span slot="footer"
              class="dialog-footer">
          <el-button type="primary"
                     @click="dialogVisible = false">ok</el-button>
        </span>
      </el-dialog>
    </div>

    <div v-else-if="label === '通道发送'">
      <el-dialog title="通道发送明细"
                 :visible.sync="dialogVisible"
                 width="30%">
        <span>时间：{{ clickTime }}</span>
        <el-table :data="dialogtable"
                  border
                  stripe
                  :header-cell-style="{padding: '5px'}"
                  :cell-style="{padding: '5px'}">
          <el-table-column property="custname"
                           label="通道号">
            <template slot-scope="scope">
              <div v-html="chnlnoFormatter(scope.row.custname)">
                {{ scope.row.custname }}
              </div>
            </template>
          </el-table-column>
          <el-table-column v-if="NumType === '1'"
                           property="smscnt"
                           label="短信条数"></el-table-column>
          <el-table-column v-if="NumType === '2'"
                           property="smscnt"
                           label="计费条数"></el-table-column>
          <el-table-column property="costttl"
                           label="平均耗时"></el-table-column>
        </el-table>
        <span slot="footer"
              class="dialog-footer">
          <el-button type="primary"
                     @click="dialogVisible = false">ok</el-button>
        </span>
      </el-dialog>
    </div>

    <div v-else-if="label === '状态返回'">
      <el-dialog title="状态返回明细"
                 :visible.sync="dialogVisible"
                 width="30%">
        <span>时间：{{ clickTime }}</span>
        <el-table :data="dialogtable"
                  border
                  stripe
                  :header-cell-style="{padding: '5px'}"
                  :cell-style="{padding: '5px'}">
          <el-table-column property="custname"
                           label="通道号">
            <template slot-scope="scope">
              <div v-html="chnlnoFormatter(scope.row.custname)">
                {{ scope.row.custname }}
              </div>
            </template>
          </el-table-column>
          <el-table-column property="smscnt"
                           label="计费条数"></el-table-column>
          <el-table-column property="costttl"
                           label="平均耗时"></el-table-column>
        </el-table>
        <span slot="footer"
              class="dialog-footer">
          <el-button type="primary"
                     @click="dialogVisible = false">ok</el-button>
        </span>
      </el-dialog>
    </div>

    <div v-else>
      <el-dialog title="状态发送明细"
                 :visible.sync="dialogVisible"
                 width="30%">
        <span>时间：{{ clickTime }}</span>
        <el-table :data="dialogtable"
                  border
                  stripe
                  :header-cell-style="{padding: '5px'}"
                  :cell-style="{padding: '5px'}">
          <el-table-column property="custname"
                           label="客户">
            <template slot-scope="scope">
              <div v-html="custnoFormatter(scope.row.custname)">
                {{ scope.row.custname }}
              </div>
            </template>
          </el-table-column>
          <el-table-column v-if="NumType === '1'"
                           property="smscnt"
                           label="短信条数"></el-table-column>
          <el-table-column v-if="NumType === '2'"
                           property="smscnt"
                           label="计费条数"></el-table-column>
          <el-table-column property="costttl"
                           label="平均耗时"></el-table-column>
        </el-table>
        <span slot="footer"
              class="dialog-footer">
          <el-button type="primary"
                     @click="dialogVisible = false">ok</el-button>
        </span>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts';
import { getChnlRptByTime, getChnlSndByTime, getCustRdsByTime, getCustSmtByTime } from "@/api/monitoringPlatform";
export default {
  name: "",
  props: [
    "echartOptions",
    "label",
    "tableList",
    "options",
    "NumType",
    "CustNo",
    "ChnlNo",
    "averageTime",
    "fUnit",
    "Interval",
    "historyTime",
    "startTime"
  ],
  data () {
    return {
      dialogVisible: false,
      clickTime: "",
      dialogtable: [],
      sum: 0,
      sumcostttl: 0,
      subtitle: ''
    };
  },
  mounted () {
    this.getEchartData1();
  },
  watch: {
    echartOptions: {
      handler (value) {
        this.getEchartData1(value);
      },
    },
    tableList: {
      handler (value) {
        this.getEchartData1(value);
      },
    }
  },
  methods: {
    custnoFormatter (item) {
      if (item === "合计") {
        return item;
      } else {
        for (let i = 0; i < this.options.length; i++) {
          if (item === this.options[i].custno) {
            return item + "-" + this.options[i].custname;
          }
        }
      }
    },
    chnlnoFormatter (item) {
      if (item === "合计") {
        return item;
      } else {
        for (let i = 0; i < this.options.length; i++) {
          if (item === this.options[i].chnlno) {
            return item + "-" + this.options[i].chnlname;
          }
        }
      }
    },
    getEchartData1 () {
      let that = this;

      const myChart = echarts.init(
        document.getElementById("chart-part1")
      );
      myChart.off("click");
      let xData = [];
      let yData = [];
      let zData = [];
      let yaxis1 = []     //均等分y轴数据
      let yaxis2 = []     //均等分y轴数据
      let nexttime = 0
      if (this.echartOptions.length === 0) {
        xData = [];
        yData = [];
        zData = [];
      } else {
        for (let i = 0; i < this.echartOptions.length; i++) {
          let x = new Date(this.echartOptions[i].rectime.replace(/-/g, "/")).getTime()
          let y = parseInt(this.echartOptions[i].smscnt)
          let z = this.getnum(this.echartOptions[i].costttl / this.echartOptions[i].smscnt)
          while (x > nexttime && nexttime > 0) {
            yData.push([nexttime, 0]);
            if (this.fUnit === "0") {
              nexttime = nexttime + 60000;
            }
            else {
              nexttime = nexttime + 60000;
            }
          }
          xData.push(x);
          yData.push([x, y]);
          zData.push([x, z]);
          yaxis1.push(y)
          yaxis2.push(z)
          if (this.fUnit === "0") {
            nexttime = x + 1000;
          }
          else {
            nexttime = x + 60000;
          }
        }
      }
      if (this.label === "客户提交" || this.label === "通道发送") {
        xData.reverse();
        yData.reverse();
        zData.reverse();
      }

      if (this.label === "客户提交" || this.label === "状态推送") {
        for (let i in this.options) {
          if (this.options[i].custno === this.CustNo) {
            this.subtitle = this.CustNo + '-' + this.options[i].custname
          }
        }
      } else {
        for (let i in this.options) {
          if (this.options[i].chnlno === this.ChnlNo) {
            this.subtitle = this.ChnlNo + '-' + this.options[i].chnlname
          }
        }
      }

      const option = {
        color: ['#84B9ED', '#DDDF00', '#ED561B', '#DDDF00'],
        title: {
          left: "center",
          text: this.label,
          subtext: this.subtitle
        },
        legend: {
          bottom: 0,
          data: [this.label, this.averageTime]
        },
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "cross",
            label: {
              backgroundColor: "#6a7985",
              formatter: function (value, index) {
                if (value.axisDimension == 'y') {
                  return that.getnum(value.value);
                } else {
                  return new Date(value.value).format('H:i');
                }

              }
            },
          },
          formatter: function (datas) {
            let res
            if (that.fUnit === '0') {
              res = new Date(datas[0].value[0]).format('Y-m-d H:i:s') + '<br/>'
            } else {
              res = new Date(datas[0].value[0]).format('Y-m-d H:i') + '<br/>'
            }
            for (let i = 0, length = datas.length; i < length; i++) {
              if (datas[i].seriesName !== "series\u00001") {
                res += datas[i].seriesName + '：'
                  + datas[i].value[1] + '<br/>'
              }
            }
            return res
          }

        },
        toolbox: {
          feature: {
            saveAsImage: {},
          },
        },
        grid: {
          left: "3%",
          right: "4%",
          bottom: '15%',
          containLabel: true,
        },
        xAxis: [
          {
            type: "time",
            boundaryGap: false,
            splitNumber: 20,
            data: xData,
            axisLabel: {
              formatter: (value, index) => {
                let timeDate = ''
                if (that.historyTime == '') {
                  if (that.fUnit === '0') {
                    timeDate = new Date(value).format('H:i:s')
                  } else if (this.fUnit !== '0' && that.Interval === '60') {
                    timeDate = new Date(value).format('H:i:s')
                  } else {
                    timeDate = new Date(value).format('H:i')
                  }
                } else {
                  if (that.fUnit === '0') {
                    timeDate = new Date(value).format('H:i:s')
                  } else if (this.fUnit !== '0' && that.startTime != '') {
                    timeDate = new Date(value).format('H:i:s')
                  } else {
                    timeDate = new Date(value).format('H:i')
                  }
                }


                return timeDate
              }
            }
          },
        ],
        yAxis: [
          {
            type: 'value',
            name: '发送条数',
            min: 0,
            max: Math.max.apply(null, yaxis1),
            splitNumber: 4,
            interval: (Math.max.apply(null, yaxis1)) / 4,
            position: 'left',
            axisLine: {
              show: true,
            },
            axisLabel: {
              formatter: function (value, index) {
                // return value.toFixed(0);
                return that.getnum(value);
              }
            }
          },
          {
            type: 'value',
            name: this.averageTime,
            min: 0,
            max: Math.max.apply(null, yaxis2) * 1.5,
            splitNumber: 4,
            interval: (Math.max.apply(null, yaxis2) * 1.5) / 4,
            position: 'right',
            axisLine: {
              show: this.label !== '客户提交',
            },
            axisLabel: {
              formatter: function (value, index) {
                return that.getnum(value);
              }
            }
          }
        ],
        series: [
          {
            name: this.label,
            type: "line",
            areaStyle: {},
            emphasis: {
              focus: "series",
            },
            data: yData,
          },
          {
            name: this.averageTime,
            type: "line",
            connectNulls: false,
            yAxisIndex: 1,
            data: zData,
          },
        ]
      }
      myChart.on("click", function (params) {
        let tsize = that.fUnit
        let sendTime
        let historyTime = that.historyTime

        if (tsize == '0') {
          sendTime = new Date(params.data[0]).format('Y-m-d H:i:s')
        } else {
          sendTime = new Date(params.data[0]).format('Y-m-d H:i')
        }
        let dateTime = sendTime.split(' ')

        if (historyTime == new Date().format("Y-m-d") || historyTime == '') {
          historyTime = ""
        } else {
          historyTime = historyTime + ' ' + dateTime[1]
        }

        switch (that.label) {
          case '客户提交':
            that.GetCustSmtByTime(sendTime, tsize, historyTime)
            break
          case '通道发送':
            that.GetChnlSndByTime(sendTime, tsize, historyTime)
            break
          case '状态返回':
            that.GetChnlRptByTime(sendTime, tsize, historyTime)
            break
          case '状态推送':
            that.GetCustRdsByTime(sendTime, tsize, historyTime)
            break
        }
        that.dialogVisible = true;
      });

      myChart.setOption(option);
      window.addEventListener("resize", function () {
        myChart.resize();
      });
    },
    async GetCustSmtByTime (sendTime, tsize, historyTime) {
      this.sum = 0
      this.dialogtable = []
      this.clickTime = sendTime
      const formData = new FormData
      formData.append('RecTime', sendTime)
      formData.append('fUnit', tsize)
      formData.append('historyTime', historyTime)
      const res = await getCustSmtByTime(formData)
      for (let i = 0; i < res.data.length; i++) {
        if (this.NumType == '1') {
          this.dialogtable.push({
            custname: res.data[i].custno,
            smscnt: res.data[i].smscnt,
          })
          this.sum = this.sum + parseInt(res.data[i].smscnt)
        } else {
          this.dialogtable.push({
            custname: res.data[i].custno,
            smscnt: res.data[i].feecnt,
          })
          this.sum = this.sum + parseInt(res.data[i].feecnt)
        }

      }
      this.dialogtable.push({ custname: '合计', smscnt: this.sum })
    },
    async GetChnlSndByTime (sendTime, tsize, historyTime) {
      this.sum = 0
      this.sumcostttl = 0
      this.dialogtable = []
      this.clickTime = sendTime
      const formData = new FormData
      formData.append('RecTime', sendTime)
      formData.append('fUnit', tsize)
      formData.append('historyTime', historyTime)
      const res = await getChnlSndByTime(formData)
      for (let i = 0; i < res.data.length; i++) {
        let value = res.data[i].costttl / res.data[i].smscnt
        let max = parseFloat(res.data[i].maxcostavg)
        let min = parseFloat(res.data[i].mincostavg)
        let costtl = 0
        if (this.fUnit === '0') {
          costtl = costtl + Math.round(value * 100) / 100
        } else {
          costtl = costtl + Math.round(value * 100) / 100 + '（' + Math.round(min * 100) / 100 + '-' + Math.round(max * 100) / 100 + '）'
        }

        if (this.NumType == '1') {
          this.dialogtable.push({
            custname: res.data[i].chnlno,
            smscnt: res.data[i].smscnt,
            costttl: costtl
          })
          this.sum = this.sum + parseInt(res.data[i].smscnt)
          this.sumcostttl = this.sumcostttl + parseFloat(this.getnum(value))
        } else {
          this.dialogtable.push({
            custname: res.data[i].chnlno,
            smscnt: res.data[i].feecnt,
            costttl: costtl
          })
          this.sum = this.sum + parseInt(res.data[i].feecnt)
          this.sumcostttl = this.sumcostttl + parseFloat(this.getnum(value))
        }
      }
      this.dialogtable.push({ custname: '合计', smscnt: this.sum, costttl: this.sumcostttl })
    },
    async GetChnlRptByTime (sendTime, tsize, historyTime) {
      this.sum = 0
      this.sumcostttl = 0
      this.dialogtable = []
      this.clickTime = sendTime
      const formData = new FormData
      formData.append('RecTime', sendTime)
      formData.append('fUnit', tsize)
      formData.append('historyTime', historyTime)
      const res = await getChnlRptByTime(formData)
      for (let i = 0; i < res.data.length; i++) {
        let value = res.data[i].costttl / res.data[i].smscnt
        this.dialogtable.push({
          custname: res.data[i].chnlno,
          smscnt: res.data[i].smscnt,
          costttl: Math.round(value * 100) / 100
        })
        this.sum = this.sum + parseInt(res.data[i].smscnt)
        this.sumcostttl = this.sumcostttl + parseFloat(this.getnum(value))

      }
      this.dialogtable.push({ custname: '合计', smscnt: this.sum, costttl: this.sumcostttl })
    },
    async GetCustRdsByTime (sendTime, tsize, historyTime) {
      this.sum = 0
      this.sumcostttl = 0
      this.dialogtable = []
      this.clickTime = sendTime
      const formData = new FormData
      formData.append('RecTime', sendTime)
      formData.append('fUnit', tsize)
      formData.append('historyTime', historyTime)
      const res = await getCustRdsByTime(formData)
      for (let i = 0; i < res.data.length; i++) {
        if (this.NumType == '1') {
          let value = res.data[i].costttl / res.data[i].smscnt
          this.dialogtable.push({
            custname: res.data[i].custno,
            smscnt: res.data[i].smscnt,
            costttl: Math.round(value * 100) / 100
          })
          this.sum = this.sum + parseInt(res.data[i].smscnt)
          this.sumcostttl = this.sumcostttl + parseFloat(this.getnum(value))
        } else {
          let value = res.data[i].costttl / res.data[i].feecnt
          this.dialogtable.push({
            custname: res.data[i].custno,
            smscnt: res.data[i].feecnt,
            costttl: Math.round(value * 100) / 100
          })
          this.sum = this.sum + parseInt(res.data[i].feecnt)
          this.sumcostttl = this.sumcostttl + parseFloat(this.getnum(value))
        }
      }
      this.dialogtable.push({ custname: '合计', smscnt: this.sum, costttl: this.sumcostttl })
    },
    // 保留两位小数
    getnum (num) {
      num = String(num)
      if (num.indexOf('.') === -1) {
        return num
      } else {
        return num.substring(0, num.indexOf(".") + 3);
      }
    }
  },
};
</script>

<style scoped>
/deep/ .el-table {
  margin-top: 10px;
}
/deep/ .el-dialog__header {
  border-bottom: 1px solid #eeeeee;
}
/deep/ .el-dialog__body {
  padding: 20px;
}
</style>
