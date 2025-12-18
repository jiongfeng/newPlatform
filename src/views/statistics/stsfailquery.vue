<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="通道号："
                          prop="channelno">
              <el-select v-model="searchform.chnlno"
                         filterable
                         clearable
                         placeholder="请选择"
                         size="mini"
                         style="width: 80%;">
                <el-option v-for="item in showModel.channelListOptions"
                           :key="item.value"
                           :label="item.value +'-'+ item.servno"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="短信账号："
                          prop="custno">
              <el-select v-model="searchform.custno"
                         filterable
                         clearable
                         placeholder="请选择"
                         size="mini"
                         style="width: 80%;">
                <el-option v-for="item in showModel.customerListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="日期："
                          prop="daterange">
              <el-date-picker v-model="showModel.daterange"
                              type="daterange"
                              size="mini"
                              :clearable="false"
                              :editable="false"
                              range-separator="至"
                              start-placeholder="开始日期"
                              end-placeholder="结束日期"
                              :picker-options="showModel.pickerOptions"
                              style="width: 80%;"></el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <vxe-toolbar :custom="{ immediate: true }"
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button type="primary"
                     icon="fa fa-search"
                     size="mini"
                     @click="getDataFirstPage"> 搜索</el-button>
        </template>
      </vxe-toolbar>
      <div>
        <vxe-table highlight-hover-row
                   size="mini"
                   border
                   row-key
                   show-overflow
                   stripe
                   round
                   auto-resize
                   ref="xTable1"
                   row-id="id"
                   :column-config="{ resizable: true }"
                   :export-config="{}"
                   :tooltip-config="{ theme: 'light' }"
                   empty-text="暂无数据"
                   :data="tableData"
                   v-loading="loading">
          <vxe-table-column v-for="(column, index) in tableColumnList"
                            :key="index"
                            v-bind="column">
            <template v-slot="{row}"
                      v-if="column.field == 'ChnlNo'">
              <span v-for="(item, index) in showModel.channelListOptions"
                    :key="index">
                <span v-if="item.value == row.ChnlNo">
                  <el-popover placement="right"
                              min-width="320"
                              trigger="click"
                              popper-class="stschnl-popover">
                    <div class="popover-content"
                         v-if="showModel.chnlInfoIsShow">
                      <table>
                        <tr>
                          <td><span class="popover-label">通道名称：</span>{{showModel.chnlInfo.chnlname}}</td>
                        </tr>
                        <tr>
                          <td><span class="popover-label">接口类型：</span>{{showModel.chnlInfo.inttp}}</td>
                          <td><span class="popover-label">链路数：</span>{{showModel.chnlInfo.lnknum}}</td>
                        </tr>
                        <tr>
                          <td><span class="popover-label">接入码：</span>{{showModel.chnlInfo.iserviceno}}</td>
                          <td><span class="popover-label">流速：</span>{{showModel.chnlInfo.speed}}</td>
                        </tr>
                        <tr>
                          <td colspan="2"><span class="popover-label">URL地址：</span>{{showModel.chnlInfo.IUrl}}</td>
                        </tr>
                        <tr>
                          <td colspan="2"
                              style="text-align: right">
                            <span @click="toChnl(row.ChnlNo)"
                                  style="cursor: pointer;color:#409EFF;">查看详情</span>
                          </td>
                        </tr>
                      </table>
                    </div>
                    <span slot="reference"
                          :title="item.label"
                          @click="showChnlInfo(row.ChnlNo)"
                          style="color:#409EFF;cursor: pointer">{{serverchange(row.ChnlNo)}}</span>
                  </el-popover>
                </span>
              </span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'RspMsg'">
              <span>{{RspMsgFormat(row)}}</span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'Cnt'">
              {{row.Cnt.toLocaleString()}}
            </template>
          </vxe-table-column>
        </vxe-table>
      </div>
      <!-- 表格分页器 -->
      <vxe-pager v-show="totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager v-show="totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange"></vxe-pager>
    </el-row>
  </div>
</template>

<script>
import { getchnl, getcustlst, getErdSum, getErrorCoeList } from "@/api/stsfailquery";
import { getchnlinfo } from "@/api/stschnldailyquery";
import { paramsToFormData } from "@/utils/tools";
import { paging } from "@/utils";
export default {
  name: "stsfailquery",
  components: {},
  computed: {
    RspMsgFormat () {
      return (row) => {
        /* 先取到通道模板类型 */
        let inttp = 'System';
        for (let i = 0; i < this.showModel.channelListOptions.length; i++) {
          if (row.ChnlNo == this.showModel.channelListOptions[i].value) {
            inttp = this.showModel.channelListOptions[i].inttp
            break
          }
        }
        /* 再根据返回码和通道协议，查找具体错误信息 */
        let key = row.RspCode + '-' + inttp;
        for (let i = 0; i < this.showModel.errorCodeList.length; i++) {
          if (key == this.showModel.errorCodeList[i].value) {
            return this.showModel.errorCodeList[i].label
          }
        }
        return '';
      }
    },
    serverchange (data) {
      const map = new Map();
      this.showModel.channelListOptions.forEach(item => {
        map.set(item.value, item.servno);
      });
      return (data) => {
        const servno = map.get(data);
        if (servno) {
          return `${data}-${servno}`;
        } else {
          return data;
        }
      }
    },
  },
  data () {
    return {
      searchform: {
        channelno: '',
        custno: '',
      },
      showModel: {
        customerListOptions: [],
        channelListOptions: [],
        daterange: [+new Date(), +new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        chnlInfo: {},   // 显示通道信息
        chnlInfoIsShow: false,
        errorCodeList: []
      },
      tableData: [],
      tableColumnList: [
        { field: "InsDate", title: "日期" },
        { field: "ChnlNo", title: "发送通道" },
        { field: "RspCode", title: "通道返回码" },
        { field: "Cnt", title: "失败数" },
      ],
      loading: false,
      //总条目数
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
    }
  },
  mounted () {
    this.getChnlLst()
    this.getCustLst()
    this.getErrorCoeList()
    this.getData()
  },
  methods: {
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData()
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 前往通道
    toChnl (item) {
      this.$router.push({ name: "通道管理", params: { chnlno: item } })
    },
    /* 显示通道信息 add by zzw 20190126 */
    async showChnlInfo (data) {
      this.showModel.chnlInfoIsShow = false
      const res = await getchnlinfo(paramsToFormData({ chnlno: data }))
      if (res.rspcode == "00000") {
        let logconf = JSON.parse(res.logconf);
        this.showModel.chnlInfo = {};
        this.showModel.chnlInfo.chnlname = res.chnlname;
        this.showModel.chnlInfo.iserviceno = res.iserviceno;
        this.showModel.chnlInfo.lnknum = res.lnknum;
        this.showModel.chnlInfo.IUrl = logconf.IUrl;
        this.showModel.chnlInfo.inttp = res.inttp;
        this.showModel.chnlInfo.speed = res.speed;
      }
      this.showModel.chnlInfoIsShow = true
    },
    async getData () {
      this.loading = true
      let params = {}
      params.TrxCode = 'getFailCnt'
      params.PageNo = this.tablePage.currentPage
      params.PageSize = this.tablePage.pageSize
      params.BgDate = new Date(this.showModel.daterange[0]).format('Ymd')
      params.EdDate = new Date(this.showModel.daterange[1]).format('Ymd')
      params.fGrp = '1'
      if (this.searchform.chnlno) params.ChnlNo = this.searchform.chnlno
      if (this.searchform.custno) params.CustNo = this.searchform.custno
      const res = await getErdSum(params)
      if (!res.TtlCnt) {
        this.totalResult = 0
        this.tableData = []
      } else {
        let data = res.Ds1
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          data
        ).data; // 前端分页
        this.totalResult = Number(res.TtlCnt)
      }
      this.loading = false
    },
    async getChnlLst () {
      this.showModel.channelListOptions = []
      const chnl = await getchnl()
      for (let i = 0; i < chnl.data.length; i++) {
        this.showModel.channelListOptions.push({
          label: chnl.data[i].chnlno + '-' + chnl.data[i].chnlname,
          value: chnl.data[i].chnlno,
          servno: chnl.data[i].servno
        })
      }
    },
    async getCustLst () {
      this.showModel.customerListOptions = []
      const cust = await getcustlst()
      for (let i = 0; i < cust.data.length; i++) {
        this.showModel.customerListOptions.push({
          value: cust.data[i].custno,
          label: cust.data[i].custno + '-' + cust.data[i].custname
        });
      }
    },
    async getErrorCoeList () {
      this.showModel.errorCodeList = []
      const res = await getErrorCoeList(paramsToFormData({ intfin: '' }))
      if (res.rspcode == "00000") {
        for (let i = 0; i < res.data.length; i++) {
          this.showModel.errorCodeList.push({ value: res.data[i].errorcode + '-' + res.data[i].intfin, label: res.data[i].errormsg })
        }
      }
    }
  }
}
</script>

<style scoped>
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}

#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}
.el-form-item {
  margin-bottom: 2px;
}
</style>
