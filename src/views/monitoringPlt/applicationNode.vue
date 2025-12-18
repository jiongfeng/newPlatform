<template>
  <div class="app-container">
    <div>
      <boxTop title="应用节点" smallTitle="总览"></boxTop>
    </div>
    <div style="padding-top: 10px">
      <div style='position: relative'>
        <el-tabs v-model="activeName" type="card">
          <el-tab-pane label="应用节点" name="first">
            <div class="box">
              <applicationList
                class="list1117"
                title="短信接收"
                samlltitle="MoAgent"
                bgccolor="#f3c200"
                @onClickRelod="onClickRelod"
                :list="infoList.MtAgent">
              </applicationList>
              <applicationList
                class="list1117"
                title="路由分发"
                samlltitle="MtAsync"
                bgccolor="#67809f"
                @onClickRelod="onClickRelod"
                :list="infoList.MtAsync">
              </applicationList>
            </div>

            <div class="box">
              <applicationList
                class="list1117"
                title="批量处理"
                samlltitle="MtScrb"
                bgccolor="#1bbc9b"
                @onClickRelod="onClickRelod"
                :list="infoList.MtScrb">
              </applicationList>
              <applicationList
                class="list1117"
                title="发送调度"
                samlltitle="MtSnd"
                bgccolor="#e26a6a"
                @onClickRelod="onClickRelod"
                :list="infoList.MtSnd">
              </applicationList>
            </div>

            <div class="box">
              <applicationList
                class="list1117"
                title="状态收取"
                samlltitle="RptAgent"
                bgccolor="#f3c200"
                @onClickRelod="onClickRelod"
                :list="infoList.RptAgent">
              </applicationList>
              <applicationList
                class="list1117"
                title="状态分发"
                samlltitle="RptDsptch"
                bgccolor="#67809f"
                @onClickRelod="onClickRelod"
                :list="infoList.RptDsptch">
              </applicationList>
            </div>

            <div class="box">
              <applicationList
                class="list1117"
                title="上行收取"
                samlltitle="MoAgent"
                bgccolor="#1bbc9b"
                @onClickRelod="onClickRelod"
                :list="infoList.MoAgent">
              </applicationList>
              <applicationList
                class="list1117"
                title="上行分发"
                samlltitle="MoDsptch"
                bgccolor="#e26a6a"
                @onClickRelod="onClickRelod"
                :list="infoList.MoDsptch">
              </applicationList>
            </div>
          </el-tab-pane>
        </el-tabs>
        <el-button type="primary" size='mini' style='position: absolute;right:11%;top:0;' @click="allrelod" icon="el-icon-refresh">全部reload</el-button>
      </div>
      <div id="table1117">
        <h3><i class="el-icon-setting"></i>节点内存数据更新流水</h3>
        <div>
          <el-table
            :data="tableList"
            border
            stripe
            style="width: 100%">
            <el-table-column
              prop="dealtime"
              label="更新时间">
            </el-table-column>
            <el-table-column
              prop="nodeid"
              label="节点">
            </el-table-column>
            <el-table-column
              prop="dealret"
              label="结果">
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
  import boxTop from "@/views/monitoringPlt/components/boxTop";
  import applicationList from "@/views/monitoringPlt/components/applicationList";
  import {getNodesInfo,getNodeMemList,_reload} from "@/api/monitoringPlatform";

  export default {
    name: "applicationNode",
    components: {
      boxTop,
      applicationList
    },
    data() {
      return {
        activeName: 'first',
        timestamp: '',
        infoList: {
          MoAgent: [],
          MoDsptch: [],
          MtAgent: [],
          MtAsync: [],
          MtScrb: [],
          MtSnd: [],
          RptAgent: [],
          RptDsptch: []
        },
        tableList: [],
        sucStrList: [], // 最后显示成功的字符串列表
        errStrList: [], // 最后显示失败的字符串列表
        timer: null
      }
    },
    mounted() {
      this.timestamp = new Date().getTime()
      this.getNodesInfoMessage()
      this.getNodeMemListMessage()
      this.timeRefresh()
    },
    methods: {
      onClickRelod(item) {
        if (item === 'success') {
          this.getNodeMemListMessage()
        }
      },
      getNodesInfoMessage() {
        getNodesInfo({
          timestamp: this.timestamp
        }).then((res) => {
          this.infoList.MoAgent = res.nodeinf.MoAgent
          this.infoList.MoDsptch = res.nodeinf.MoDsptch
          this.infoList.MtAgent = res.nodeinf.MtAgent
          this.infoList.MtAsync = res.nodeinf.MtAsync
          this.infoList.MtScrb = res.nodeinf.MtScrb
          this.infoList.MtSnd = res.nodeinf.MtSnd
          this.infoList.RptAgent = res.nodeinf.RptAgent
          this.infoList.RptDsptch = res.nodeinf.RptDsptch
        })
      },
      getNodeMemListMessage() {
        // 获取节点数据更新流水
        getNodeMemList({
          pagesize: 5,
          pageno: 1,
          timestamp: this.timestamp
        }).then((res) => {
          this.tableList = res.data
        })
      },
      allrelod() {
        this.sucStrList = []
        this.errStrList = []
        let nameList = ([]).concat(this.getNameList(this.infoList.MtAgent))
          .concat(this.getNameList(this.infoList.MtAsync))
          .concat(this.getNameList(this.infoList.MtScrb))
          .concat(this.getNameList(this.infoList.MtSnd))
          .concat(this.getNameList(this.infoList.RptAgent))
          .concat(this.getNameList(this.infoList.RptDsptch))
          .concat(this.getNameList(this.infoList.MoAgent))
          .concat(this.getNameList(this.infoList.MoDsptch))

        this.reloadNotify(nameList).then(()=>{
          let sucMessage = ''
          let errMessage = ''
          for (let i = 0; i < this.sucStrList.length; i++) {
            if (this.sucStrList[i] == undefined){

            } else {
              sucMessage = sucMessage + '<div>' + this.sucStrList[i] + '</div>'
            }
          }
          for (let i = 0; i < this.errStrList.length; i++) {
            if (this.errStrList[i] == undefined){

            } else {
              errMessage = errMessage + '<div>' + this.errStrList[i] + '</div>'
            }
          }
          if (sucMessage === '') {

          } else {
            this.$notify({
              title: '成功',
              dangerouslyUseHTMLString: true,
              message: sucMessage,
              type: 'success'
            })
          }
          if (errMessage === '') {

          } else {
            this.$notify.error({
              title: '错误',
              dangerouslyUseHTMLString: true,
              message: errMessage,
              position: 'bottom-right',
              type: 'error'
            })
          }
        })
        this.getNodeMemListMessage()
      },
      reloadNotify(nameList){
        let that = this
        let cnt = nameList.length; // 还剩多少请求没完成
        return new Promise((resolve, reject) => {
          nameList.forEach((name,index) => {
            const formData = new FormData()
            formData.append('nodenm', name)
            formData.append('timestamp', this.timestamp)
            _reload(formData).then((res) => {
              if (res.rspcode === '00000') {
                that.sucStrList[index] = `重载${name}节点成功！`
              } else {
                that.errStrList[index] = `重载${name}节点失败！原因：${res.rspmsg}`
              }
              cnt --
              if (cnt===0){
                resolve()
              }
            })
          })
        })
      },
      getNameList(obj) {
        let tmpList = [];
        for (let key in obj) {
          const name = obj[key].name
          tmpList.push(name)
        }
        return tmpList
      },
      timeRefresh() {
        let that = this;
        that.cleTimeRefresh()
        that.timer = setInterval(() => {
          this.getNodeMemListMessage()
        }, 15000)
      },
      cleTimeRefresh() {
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
  #table1117 {
    /*margin-left: 20px;*/
    width: 89%;
    border-bottom: 1px solid #67809f;
    border-left: 1px solid #67809f;
    border-right: 1px solid #67809f;
  }
  #table1117 h3{
    line-height: 40px;
    font-size: 18px;
    font-weight: 300;
    color: white;
    background-color: #67809f;
    margin-bottom: 0;
  }
  #table1117 h3 i {
    margin-right: 10px;
    margin-left: 10px;
  }
  .box {
    width: 90%;
    display: flex;
  }
  .list1117 {
    flex: 1;
  }

  /* .list1117{
    float: left;
    height: 150px;
  } */
</style>
