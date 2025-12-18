<template>
  <div class="app-container">
    <div v-show="label === '通道'" id="main_1" style="width: 100%; height: 300px"></div>
    <div v-show="label === '机构'" id="main_2" style="width: 100%; height: 300px"></div>
    <div v-show="label === '机构'" id="main_last" style="width: 100%; height: 300px;margin-top: 20px"></div>
    <div>
      <div v-if="label === '通道'">
        <el-dialog
          :title="titleName"
          :visible.sync="dialogVisible"
          width="30%">
          <span>时间：{{ clickTime }}</span>
          <el-table
            :data="dialogVisibleData"
            border
            stripe
            :header-cell-style="{padding: '5px'}"
            :cell-style="{padding: '5px'}">>
            <el-table-column property="name" label="通道号">
              <template slot-scope="scope">
                <div v-html="chnlnoFormatter(scope.row.name)">
                  {{ scope.row.name }}
                </div>
              </template>
            </el-table-column>
            <el-table-column property="smscnt" label="短信条数"></el-table-column>
            <el-table-column
              v-if="condition === '2'"
              property="costttl"
              label="平均耗时"
            ></el-table-column>
          </el-table>
          <span slot="footer" class="dialog-footer">
          <el-button type="primary" @click="dialogVisible = false">ok</el-button>
        </span>
        </el-dialog>
      </div>
      <div v-else>
        <el-dialog
          :title="titleName"
          :visible.sync="dialogVisible"
          width="30%">
          <span>时间：{{ clickTime }}</span>
          <el-table
            :data="dialogVisibleData"
            border
            stripe
            :header-cell-style="{padding: '5px'}"
            :cell-style="{padding: '5px'}">>
            <el-table-column property="name" label="机构号">
              <template slot-scope="scope">
                <div v-html="custlnoFormatter(scope.row.name)">
                  {{ scope.row.name }}
                </div>
              </template>
            </el-table-column>
            <el-table-column property="smscnt" label="短信条数"></el-table-column>
            <el-table-column
              v-if="condition === '2'"
              property="costttl"
              label="平均耗时"
            ></el-table-column>
          </el-table>
          <span slot="footer" class="dialog-footer">
          <el-button type="primary" @click="dialogVisible = false">ok</el-button>
        </span>
        </el-dialog>
      </div>
    </div>
  </div>
</template>

<script>
  import * as echarts from 'echarts';
  import {
    getChnlRptByTime,
    getChnlSndByTime,
    getCustAsyncByTime,
    getCustRdsByTime
  } from "@/api/monitoringPlatform";

  export default {
    name: "timeSharingStaEchart",
    props: [
      'lastDay',
      'label',
      'xData',
      'yData',
      'mData',
      'nData',
      'custValue',
      'custOptions',
      'chnlValue',
      'chnlOptions',
      'lastxData',
      'lastmData',
      'lastnData',
    ],
    mounted() {
      this.getChnlEchart()
      this.getCustEchart()
      this.getCustLastEchart()
    },
    data() {
      return {
        subtitle: '',
        subtitleLast: '',
        dialogVisible: false,
        dialogVisibleData: [],
        dialogVisibleDataTime: '',
        clickTime: '',
        condition: '',
        titleName: '',
        sumSmscnt: 0,
        sumCostttl: 0,
      }
    },
    computed: {
      changeData() {
        const {label, xData, yData, mData, nData} = this;
        return {
          xData,
          yData,
          mData,
          nData,
          label
        };
      },
      changeLastData() {
        const {label, lastxData, lastmData, lastnData} = this;
        return {
          label,
          lastxData,
          lastmData,
          lastnData
        }
      }
    },
    watch: {
      changeData: {
        deep: true,
        handler(value) {
          switch (this.label) {
            case '通道':
              this.getChnlEchart(value)
              break
            case '机构':
              this.getCustEchart(value)
              break
          }
        }
      },
      changeLastData: {
        deep: true,
        handler(value) {
          this.getCustLastEchart(value)
        }
      }
    },
    methods: {
      chnlnoFormatter(item) {
        if (item === '合计') {
          return item
        } else {
          for (let i = 0; i < this.chnlOptions.length; i++) {
            if (item === this.chnlOptions[i].chnlno) {
              return item + "-" + this.chnlOptions[i].chnlname;
            }
          }
        }
      },
      custlnoFormatter(item) {
        if (item === '合计') {
          return item
        } else {
          for (let i = 0; i < this.custOptions.length; i++) {
            if (item === this.custOptions[i].chnlno) {
              return item + "-" + this.custOptions[i].custname;
            }
          }
        }
      },
      getChnlEchart() {
        let that = this;

        const myChart = echarts.init(
          document.getElementById("main_1")
        );
        myChart.off("click")

          for (let i in this.chnlOptions) {
            if (this.chnlOptions[i].chnlno === this.chnlValue) {
              this.subtitle = this.chnlValue + '-' + this.chnlOptions[i].chnlname
            }
          }

          const option = {
            color: ['#84B9ED','#6AF9C4', '#ED561B', '#DDDF00'],
            title: {
              left: "center",
              text: '通道(发送-回调)分时图',
              subtext: this.subtitle
            },

            tooltip: {
              trigger: 'axis'
            },
            legend: {
              bottom: 0,
              data: ['通道发送', '发送耗时(ms)', '状态收取', '状态返回发送间隔']
            },
            grid: {
              left: '3%',
              right: '4%',
              bottom: '10%',
              containLabel: true
            },
            toolbox: {
              feature: {
                saveAsImage: {}
              }
            },
            xAxis: {
              type: 'time',
              // splitNumber:20,
              axisLabel: {
                formatter: (value, index) => {
                  let timeDate = new Date(value).format('H:i')
                  return timeDate
                }
              }
            },
            yAxis: [
              {
                type: 'value',
                name: '发送条数',
                position: 'left',
                axisLine: {
                  show: true,
                }
              },
              {
                type: 'value',
                name: '平均耗时',
                position: 'right',
                axisLine: {
                  show: true,
                }
              }
            ],
            series: [
              {
                name: '通道发送',
                type: 'bar',
                yAxisIndex: 0,
                barWidth: '10%',
                // barMinHeight: '1', // 当柱状图为0时，点击事件不生效
                data: this.xData
              },
              {
                name: '发送耗时(ms)',
                type: 'line',
                yAxisIndex: 1,
                data: this.yData
              },
              {
                name: '状态收取',
                type: 'bar',
                yAxisIndex: 0,
                barWidth: '10%',
                // barMinHeight: '1',
                data: this.mData
              },
              {
                name: '状态返回发送间隔',
                type: 'line',
                yAxisIndex: 1,
                data: this.nData
              },
            ]
          }
          myChart.setOption(option);


        myChart.on("click", function (params) {

          let sendTime = new Date(params.value[0]).format('Y-m-d H')

          if (params.seriesName === '发送耗时(ms)' || params.seriesName === '通道发送') {
            that.sumSmscnt = 0
            that.sumCostttl = 0
            const formData = new FormData()
            formData.append('RecTime', sendTime)
            formData.append('fUnit', '2')
            getChnlSndByTime(formData).then(res => {
              that.titleName = '通道发送明细表'
              if (params.seriesName === '发送耗时(ms)'){
                that.condition = '2'
              } else {
                that.condition = '1'
              }
              that.dialogVisibleData = []
              that.clickTime = sendTime

              for (const i in res.data) {

                if (that.chnlValue === '*') {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / res.data[i].smscnt
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].chnlno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                } else if (that.chnlValue !== '*' && that.chnlValue === res.data[i].chnlno) {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / res.data[i].smscnt
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].chnlno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                }
              }
              that.dialogVisibleData.push({
                name: '合计',
                smscnt: that.sumSmscnt,
                costttl: that.sumCostttl
              })
            })
          }
          if (params.seriesName === '状态返回发送间隔' || params.seriesName === '状态收取') {
            that.sumSmscnt = 0
            that.sumCostttl = 0
            const formData = new FormData()
            formData.append('RecTime', sendTime)
            formData.append('fUnit', '2')
            getChnlRptByTime(formData).then(res => {
              that.titleName = '状态收取明细表'
              if (params.seriesName === '状态返回发送间隔'){
                that.condition = '2'
              } else {
                that.condition = '1'
              }
              that.dialogVisibleData = []
              that.clickTime = sendTime
              for (const i in res.data) {

                if (that.chnlValue === '*') {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / (res.data[i].smscnt * 60)
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].chnlno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                } else if (that.chnlValue !== '*' && that.chnlValue === res.data[i].chnlno) {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / (res.data[i].smscnt * 60)
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].chnlno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                }
              }
              that.dialogVisibleData.push({
                name: '合计',
                smscnt: that.sumSmscnt,
                costttl: that.sumCostttl
              })
            })
          }

          that.dialogVisible = true

        });

        window.addEventListener("resize", function () {
          myChart.resize()
        })
      },
      getCustEchart() {
        let that = this;

        const myChart = echarts.init(
          document.getElementById("main_2")
        )
        myChart.off("click")

        for (let i in this.custOptions) {
          if (this.custOptions[i].custno === this.custValue) {
            this.subtitle = this.custValue + '-' + this.custOptions[i].custname
          }
        }
        const option = {
          color: ['#84B9ED','#6AF9C4', '#ED561B', '#DDDF00'],
          title: {
            left: "center",
            text: '机构(发送-推送)分时图',
            subtext: this.subtitle
          },

          tooltip: {
            trigger: 'axis'
          },
          legend: {
            bottom: 0,
            data: ['路由分发', '分发耗时(ms)', '机构推送', '推送耗时']
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '10%',
            containLabel: true
          },
          toolbox: {
            feature: {
              saveAsImage: {}
            }
          },
          xAxis: {
            type: 'time',
            axisLabel: {
              formatter: (value, index) => {
                let timeDate = new Date(value).format('H:i')
                return timeDate
              }
            }
          },
          yAxis: [
            {
              type: 'value',
              name: '发送条数',
              position: 'left',
              axisLine: {
                show: true,
              }
            },
            {
              type: 'value',
              name: '平均耗时',
              position: 'right',
              axisLine: {
                show: true,
              }
            }
          ],
          series: [
            {
              name: '路由分发',
              type: 'bar',
              yAxisIndex: 0,
              barWidth: '10%',
              // barMinHeight: '1',
              data: this.xData
            },
            {
              name: '分发耗时(ms)',
              type: 'line',
              yAxisIndex: 1,
              data: [[]]
            },
            {
              name: '机构推送',
              type: 'bar',
              yAxisIndex: 0,
              barWidth: '10%',
              // barMinHeight: '1',
              data: this.mData
            },
            {
              name: '推送耗时',
              type: 'line',
              yAxisIndex: 1,
              data: this.nData
            },
          ]
        }
        myChart.setOption(option);

        myChart.on("click", function (params) {

          let sendTime = new Date(params.value[0]).format('Y-m-d H')
          // let qryTime = new Date(params.value[0]).format('Ymd:H')

          if (params.seriesName === '路由分发') {
            that.sumSmscnt = 0
            const formData = new FormData()
            formData.append('RecTime', sendTime)
            formData.append('fUnit', '2')
            getCustAsyncByTime(formData).then(res => {
              that.titleName = '路由分发明细表'
              that.condition = '1'
              that.dialogVisibleData = []
              that.clickTime = sendTime

              for (const i in res.data) {
                if (that.custValue === '*') {
                  that.dialogVisibleData.push({name: res.data[i].custno, smscnt: res.data[i].smscnt})
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)
                } else if (that.custValue !== '*' && that.custValue === res.data[i].custno) {
                  that.dialogVisibleData.push({name: res.data[i].custno, smscnt: res.data[i].smscnt})
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)
                }
              }
              that.dialogVisibleData.push({
                name: '合计',
                smscnt: that.sumSmscnt,
              })
            })
          }
          if (params.seriesName === '分发耗时(ms)') {
            that.sumSmscnt = 0
            that.sumCostttl = 0
            const formData = new FormData()
            formData.append('RecTime', sendTime)
            formData.append('fUnit', '2')
            getCustAsyncByTime(formData).then(res => {
              for (const i in res.data) {

                if (that.custValue === '*') {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / res.data[i].smscnt
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].custno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                } else if (that.custValue !== '*' && that.custValue === res.data[i].CustNo) {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / res.data[i].smscnt
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].custno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                }
              }
              that.dialogVisibleData.push({
                name: '合计',
                smscnt: that.sumSmscnt,
                costttl: that.sumCostttl
              })
            })
          }
          if (params.seriesName === '推送耗时' || params.seriesName === '机构推送') {
            that.sumSmscnt = 0
            that.sumCostttl = 0
            const formData = new FormData()
            formData.append('RecTime', sendTime)
            formData.append('fUnit', '2')
            getCustRdsByTime(formData).then(res => {
              that.titleName = '状态分发明细表'
              if (params.seriesName === '推送耗时') {
                that.condition = '2'
              } else {
                that.condition = '1'
              }
              that.dialogVisibleData = []
              that.clickTime = sendTime

              for (const i in res.data) {

                if (that.custValue === '*') {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / res.data[i].smscnt
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].custno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                } else if (that.custValue !== '*' && that.custValue === res.data[i].CustNo) {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / res.data[i].smscnt
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].custno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                }
              }
              that.dialogVisibleData.push({
                name: '合计',
                smscnt: that.sumSmscnt,
                costttl: that.sumCostttl
              })
            })
          }

          that.dialogVisible = true
        })

        window.addEventListener("resize", function () {
          myChart.resize()
        })
      },
      getCustLastEchart() {
        let that = this;

        let chartDom = document.getElementById('main_last');
        let myChart = echarts.init(chartDom);
        myChart.off("click")
        // // 格式化副标题
        for (let i in this.custOptions) {
          if (this.custOptions[i].custno === this.custValue) {
            this.subtitleLast = this.custValue + '-' + this.custOptions[i].custname + this.lastDay
          }
        }
        const option = {
          color: ['#84B9ED','#6AF9C4', '#ED561B', '#DDDF00'],
          title: {
            left: "center",
            text: '通道(发送-回调)分时图',
            subtext: this.subtitleLast
          },

          tooltip: {
            trigger: 'axis'
          },
          legend: {
            bottom: 0,
            data: ['路由分发', '分发耗时(ms)', '机构推送', '推送耗时']
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '10%',
            containLabel: true
          },
          toolbox: {
            feature: {
              saveAsImage: {}
            }
          },
          xAxis: {
            type: 'time',
            // splitNumber:20,
            axisLabel: {
              formatter: (value, index) => {
                let timeDate = new Date(value).format('H:i')
                return timeDate
              }
            }
          },
          yAxis: [
            {
              type: 'value',
              name: '发送条数',
              position: 'left',
              axisLine: {
                show: true,
              }
            },
            {
              type: 'value',
              name: '平均耗时',
              position: 'right',
              axisLine: {
                show: true,
              }
            }
          ],
          series: [
            {
              name: '路由分发',
              type: 'bar',
              yAxisIndex: 0,
              barWidth: '10%',
              // barMinHeight: '1',
              data: this.lastxData
            },
            {
              name: '分发耗时(ms)',
              type: 'line',
              yAxisIndex: 1,
              data: [[]]
            },
            {
              name: '机构推送',
              type: 'bar',
              yAxisIndex: 0,
              barWidth: '10%',
              // barMinHeight: '1',
              data: this.lastmData
            },
            {
              name: '推送耗时',
              type: 'line',
              yAxisIndex: 1,
              data: this.lastnData
            },
          ]
        }
        myChart.setOption(option);

        myChart.on("click", function (params) {

          let sendTime = new Date(params.value[0]).format('Y-m-d H')
          // let qryTime = new Date(params.value[0]).format('Ymd:H')

          if (params.seriesName === '路由分发') {
            that.sumSmscnt = 0
            const formData = new FormData()
            formData.append('RecTime', sendTime)
            formData.append('fUnit', '2')
            getCustAsyncByTime(formData).then(res => {
              that.titleName = '路由分发明细表'
              that.condition = '1'
              that.dialogVisibleData = []
              that.clickTime = sendTime

              for (const i in res.data) {
                if (that.custValue === '*') {
                  that.dialogVisibleData.push({name: res.data[i].custno, smscnt: res.data[i].smscnt})
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)
                } else if (that.custValue !== '*' && that.custValue === res.data[i].custno) {
                  that.dialogVisibleData.push({name: res.data[i].custno, smscnt: res.data[i].smscnt})
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)
                }
              }
              that.dialogVisibleData.push({
                name: '合计',
                smscnt: that.sumSmscnt,
              })
            })
          }
          if (params.seriesName === '分发耗时(ms)') {
            that.sumSmscnt = 0
            that.sumCostttl = 0
            const formData = new FormData()
            formData.append('RecTime', sendTime)
            formData.append('fUnit', '2')
            getCustAsyncByTime(formData).then(res => {
              for (const i in res.data) {

                if (that.custValue === '*') {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / res.data[i].smscnt
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].custno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                } else if (that.custValue !== '*' && that.custValue === res.data[i].CustNo) {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / res.data[i].smscnt
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].custno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                }
              }
              that.dialogVisibleData.push({
                name: '合计',
                smscnt: that.sumSmscnt,
                costttl: that.sumCostttl
              })
            })
          }
          if (params.seriesName === '推送耗时' || params.seriesName === '机构推送') {
            that.sumSmscnt = 0
            that.sumCostttl = 0
            const formData = new FormData()
            formData.append('RecTime', sendTime)
            formData.append('fUnit', '2')
            getCustRdsByTime(formData).then(res => {
              that.titleName = '状态分发明细表'
              if (params.seriesName === '推送耗时') {
                that.condition = '2'
              } else {
                that.condition = '1'
              }
              that.dialogVisibleData = []
              that.clickTime = sendTime

              for (const i in res.data) {

                if (that.custValue === '*') {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / res.data[i].smscnt
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].custno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                } else if (that.custValue !== '*' && that.custValue === res.data[i].CustNo) {
                  that.sumSmscnt = parseFloat(that.sumSmscnt) + parseFloat(res.data[i].smscnt)

                  let costtl = res.data[i].costttl / res.data[i].smscnt
                  that.sumCostttl = that.sumCostttl + parseFloat(that.getnum(costtl))
                  that.dialogVisibleData.push({
                    name: res.data[i].custno,
                    smscnt: res.data[i].smscnt,
                    costttl: that.getnum(costtl)
                  })
                }
              }
              that.dialogVisibleData.push({
                name: '合计',
                smscnt: that.sumSmscnt,
                costttl: that.sumCostttl
              })
            })
          }

          that.dialogVisible = true
        })

        window.addEventListener("resize", function () {
          myChart.resize()
        })
      },
      getnum(num){
        num = String(num)
        return num.substring(0,num.indexOf(".")+3);
      }
    }
  }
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
