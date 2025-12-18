<template>
  <div class="app-container">
    <div>
      <boxTop title="分时统计" smallTitle="柱形图"></boxTop>
    </div>
    <div style="padding-top: 10px">
      <el-tabs v-model="activeName" type="card" @tab-click="handleClick">
        <el-tab-pane label="机构" name="first">
          <div>
            <el-select v-model="custValue" size="mini" placeholder="请选择" @change="chnlChange">
              <el-option
                v-for="item in custOptions"
                :key="item.custno"
                :label="item.custno + '-' + item.custname"
                :value="item.custno">
              </el-option>
            </el-select>
          </div>
          <div>
            <timeSharingStaEchart
              :lastDay="lastDay"

              :label="label"

              :xData="xData"
              :yData="yData"
              :mData="mData"
              :nData="nData"

              :lastxData="lastxData"
              :lastmData="lastmData"
              :lastnData="lastnData"

              :custValue="custValue"
              :custOptions="custOptions"

              :yAxis1="yAxis1"
              :yAxis2="yAxis2"
              :lastyAxis1="lastyAxis1"
              :lastyAxis2="lastyAxis2"
              v-if="activeName === 'first'">
            </timeSharingStaEchart>
          </div>
        </el-tab-pane>
        <el-tab-pane label="通道" name="second">
          <div>
            <el-select v-model="chnlValue" size="mini" placeholder="请选择" @change="chnlChange">
              <el-option
                v-for="item in chnlOptions"
                :key="item.chnlno"
                :label="item.chnlno + '-' + item.chnlname"
                :value="item.chnlno">
              </el-option>
            </el-select>
          </div>
          <div>
            <timeSharingStaEchart
              :label="label"
              :xData="xData"
              :yData="yData"
              :mData="mData"
              :nData="nData"
              :chnlValue="chnlValue"
              :chnlOptions="chnlOptions"

              :yAxis1="yAxis1"
              :yAxis2="yAxis2"
              v-if="activeName === 'second'">
            </timeSharingStaEchart>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
  import boxTop from "@/views/monitoringPlt/components/boxTop";
  import timeSharingStaEchart from "@/views/monitoringPlt/components/timeSharingStaEchart";
  import {GetChnlRptByDay, getChnlSndByDay, getCustAsyncByDay, getCustRdsByDay} from "@/api/monitoringPlatform";

  export default {
    name: "timeSharingSta",
    components: {
      boxTop,
      timeSharingStaEchart
    },
    data() {
      return {
        activeName: 'first',
        label: '机构',
        ChnlNo: '*',
        chnlValue: '*',
        chnlOptions: [],
        xData: [],
        yData: [],
        mData: [],
        nData: [],
        CustNo: '*',
        custValue: '*',
        custOptions: [],
        lastDay: '',
        lastxData: [],
        lastmData: [],
        lastnData: [],
        timer: null,
        yAxis1: [],     //均等分y轴数据
        yAxis2: [],     //均等分y轴数据
        lastyAxis1: [],      //均等分y轴数据
        lastyAxis2: []      //均等分y轴数据
      };
    },
    mounted() {
      let dd = new Date()
      dd.setDate(dd.getDate() - 1)
      this.lastDay = new Date(dd).format('Ymd')
      this.GetCustAsyncByDay()
      this.GetCustRdsByDay()
      this.lastCustAsyncByDay()
      this.lastGetCustRdsByDay()
      this.refresh()
    },
    methods: {
      handleClick(tab, event) {
        this.label = tab.label
        switch (this.label) {
          case "通道":
            this.GetChnlSndByDay()
            this.GetChnlRptByDay()
            break
          case "机构":
            this.GetCustAsyncByDay()
            this.GetCustRdsByDay()
            this.lastCustAsyncByDay()
            this.lastGetCustRdsByDay()
            break
          default:
            break;
        }
      },
      chnlChange() {
        this.ChnlNo = this.chnlValue
        this.GetChnlSndByDay()
        this.GetChnlRptByDay()
      },
      async GetChnlSndByDay() {

        const formData = new FormData()
        formData.append('ChnlNo', this.ChnlNo)
        formData.append('fUnit', '2')
        formData.append('SumDate', '')
        const res = await getChnlSndByDay(formData)
        this.chnlOptions = res.chnllst
        this.chnlOptions.unshift({chnlno: "*", chnlname: "所有通道"})
        // 图表数据
        let nexttime = 0
        if (res.data.length === 0) {
          this.xData = [[]]
          this.yData = [[]]
        } else {
          this.xData = []
          this.yData = []
          this.yAxis1 = []
          this.yAxis2 = []
          for (const i in res.data) {
            let x = new Date(res.data[i].rectime.replace(/-/g, "/") + ":00").getTime()
            let y = parseInt(res.data[i].smscnt)
            let z = parseFloat(res.data[i].costttl) / y

            while (x > nexttime && nexttime > 0) {
              this.xData.push([nexttime, 0]);
              nexttime = nexttime + 60000 * 60;
            }
            this.xData.push([x, y]);
            this.yData.push([x, Math.round(z * 100) / 100]);
            this.yAxis1.push(y)
            this.yAxis2.push(z)
            nexttime = x + 60000 * 60;
          }
        }
      },
      async GetChnlRptByDay() {
        const formData = new FormData()
        formData.append('ChnlNo', this.ChnlNo)
        formData.append('fUnit', '1')
        const res = await GetChnlRptByDay(formData)
        // 图表数据
        let nexttime = 0 //柱状图的间隔
        if (res.data.length === 0) {
          this.mData = []
          this.nData = []
        } else {
          this.mData = []
          this.nData = []
          this.yAxis1 = []
          this.yAxis2 = []
          for (let i in res.data) {
            let x = new Date(res.data[i].rectime.replace(/-/g, "/") + ":00").getTime()
            let y = parseInt(res.data[i].smscnt)
            let z = parseFloat(res.data[i].costttl) / (y * 60)
            while (x > nexttime && nexttime > 0) {
              this.mData.push([nexttime, 0]);
              nexttime = nexttime + 60000 * 60;
            }
            this.mData.push([x, y])
            this.nData.push([x, Math.round(z * 100) / 100])
            this.yAxis1.push(y)
            this.yAxis2.push(y)
            nexttime = x + 60000 * 60
          }
        }
      },

      async GetCustAsyncByDay() {
        const formData = new FormData()
        formData.append('CustNo', this.CustNo)
        formData.append('SumDate', '')
        const res = await getCustAsyncByDay(formData)

        this.custOptions = res.custlst
        this.custOptions.unshift({custno: "*", custname: "所有机构"})

        // 图表数据
        let nexttime = 0
        if (res.data.length === 0) {
          this.xData = [[]]
          // this.yData = []
        } else {
          this.xData = []
          this.yData = []
          this.yAxis1 = []
          for (const i in res.data) {
            let x = new Date(res.data[i].rectime.replace(/-/g, "/") + ":00").getTime()
            let y = parseInt(res.data[i].feecnt)

            while (x > nexttime && nexttime > 0) {
              this.xData.push([nexttime, 0]);
              nexttime = nexttime + 60000 * 60;
            }
            this.xData.push([x, y]);
            this.yAxis1.push(y)
            nexttime = x + 60000 * 60;
          }
        }
      },
      async GetCustRdsByDay() {
        const formData = new FormData()
        formData.append('CustNo', this.CustNo)
        formData.append('SumDate', '')
        const res = await getCustRdsByDay(formData)

        // 图表数据
        let nexttime = 0 //柱状图的间隔
        if (res.data.length === 0) {
          this.mData = []
          this.nData = []
        } else {
          this.mData = []
          this.nData = []
          this.yAxis1 = []
          this.yAxis2 = []
          for (let i in res.data) {
            let x = new Date(res.data[i].rectime.replace(/-/g, "/") + ":00").getTime()
            let y = parseInt(res.data[i].smscnt)
            let z = parseFloat(res.data[i].costttl) / y
            while (x > nexttime && nexttime > 0) {
              this.mData.push([nexttime, 0]);
              nexttime = nexttime + 60000 * 60;
            }
            this.mData.push([x, y])
            this.nData.push([x, Math.round(z * 100) / 100])
            this.yAxis1.push(y)
            this.yAxis2.push(z)
            nexttime = x + 60000 * 60
          }
        }
      },

      async lastCustAsyncByDay() {
        const formData = new FormData()
        formData.append('CustNo', this.CustNo)
        formData.append('SumDate', this.lastDay)
        const res = await getCustAsyncByDay(formData)

        // 图表数据
        let nexttime = 0 //柱状图的间隔
        if (res.data.length === 0) {
          this.lastmData = []
          this.lastnData = []
        } else {
          this.lastxData = []
          this.lastyAxis1 = []
          for (let i in res.data) {
            let x = new Date(res.data[i].rectime.replace(/-/g, "/") + ":00").getTime()
            let y = parseInt(res.data[i].smscnt)
            while (x > nexttime && nexttime > 0) {
              this.lastxData.push([nexttime, 0]);
              nexttime = nexttime + 60000 * 60;
            }
            this.lastxData.push([x, y])
            this.lastyAxis1.push(y)
            nexttime = x + 60000 * 60
          }
        }
      },
      async lastGetCustRdsByDay() {
        const formData = new FormData()
        formData.append('CustNo', this.CustNo)
        formData.append('SumDate', this.lastDay)
        const res = await getCustRdsByDay(formData)

        // 图表数据
        let nexttime = 0 //柱状图的间隔
        if (res.data.length === 0) {
          this.lastmData = []
          this.lastnData = []
        } else {
          this.lastmData = []
          this.lastnData = []
          this.lastyAxis1 = []
          this.lastyAxis2 = []
          for (let i in res.data) {
            let x = new Date(res.data[i].rectime.replace(/-/g, "/") + ":00").getTime()
            let y = parseInt(res.data[i].smscnt)
            let z = parseFloat(res.data[i].costttl) / (y * 60)
            while (x > nexttime && nexttime > 0) {
              this.lastmData.push([nexttime, 0]);
              nexttime = nexttime + 60000 * 60;
            }
            this.lastmData.push([x, y])
            this.lastnData.push([x, Math.round(z * 100) / 100])
            this.lastyAxis1.push(y)
            this.lastyAxis2.push(z)
            nexttime = x + 60000 * 60
          }
        }
      },
      refresh() {
        let that = this;
        that.timer = setInterval(() => {
          switch (that.label) {
            case "通道":
              this.GetChnlSndByDay()
              this.GetChnlRptByDay()
              break;
            case "机构":
              this.GetCustAsyncByDay()
              this.GetCustRdsByDay()
              this.lastCustAsyncByDay()
              this.lastGetCustRdsByDay()
              break;
          }
        }, 10000)
      },
      cleRefresh() {
        clearInterval(this.timer)
      }
    },
    beforeDestroy() {
      clearInterval(this.timer)
    }
  }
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
