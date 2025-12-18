<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="通道号："
                          prop="chnlno">
              <el-select v-model="searchform.chnlno"
                         clearable
                         placeholder="请选择"
                         filterable
                         size="mini"
                         style="width: 80%">
                <el-option v-for="item in showModel.channelListOptions"
                           :key="item.value"
                           :label="item.value +'-'+item.servno"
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
          <el-button-group>
            <el-button type="primary"
                       icon="fa fa-search"
                       size="mini"
                       @click="getDataFirstPage"> 搜索</el-button>
          </el-button-group>
          <el-button-group style="margin-left: 10px;margin-right: 10px;">
            <el-button :type="SumTp == 'D' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-cubes"
                       @click="getDayLst"> 日统计</el-button>
            <el-button :type="SumTp == 'M' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-database"
                       @click="getMonLst"> 月统计
            </el-button>
            <el-button :type="SumTp == 'Q' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-sitemap"
                       @click="seasonsearch"> 季度统计
            </el-button>
            <el-button :type="SumTp == 'Y' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-yelp"
                       @click="yearsearch"> 年统计
            </el-button>
          </el-button-group>
          <el-button-group style="margin-right: 10px">
            <el-button type="primary"
                       size="mini"
                       icon="fa fa-file-excel-o"
                       @click="excelExport"> 条件导出</el-button>
          </el-button-group>
          <!-- <el-button-group>
            <el-select v-model="showModel.item"
                       size="mini"
                       filterable
                       @change="changeTable"
                       style="width: 100px">
              <el-option v-for="item in showModel.itemList"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-button-group> -->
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
          <!--  业务统计表格  -->
          <vxe-table-column v-for="(column, index) in tableColumnList1"
                            :key="index"
                            v-bind="column">
            <template v-slot="{row}"
                      v-if="column.field == 'trxdate'">
              {{trxdateFormat(row.trxdate)}}
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'chnlno'">
              <span v-if="row.chnlno == '*'">
                <span title="*-所有通道"
                      style="color:#409EFF;">{{row.chnlno}}</span>
              </span>
              <span v-else>
                <span v-for="(item, index) in chnlList"
                      :key="index">
                  <span v-if="item.chnlno == row.chnlno">
                    <span :title="item.chnlno + '-' + item.chnlname"
                          style="color:#409EFF;cursor: pointer">{{row.chnlno}}-{{item.servno}}</span>
                    <!-- <span slot="reference"
                          :title="item.label"
                          @click="showChnlInfo(row.chnlno)"
                          style="color:#409EFF;cursor: pointer">{{row.chnlno}}-{{item.servno}}</span> -->
                  </span>
                </span>
              </span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'sbmtcnt'">
              {{ feesbmtcntFormat(row) }}
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'smtfailcnt'">
              {{row.smtfailcnt.toLocaleString()}}
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'succcnt'">
              <span v-html="succcntFomart(row)"></span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'failcnt'">
              <span v-html="failcntFomart(row)"></span>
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
import { getchnlinfo, getchnllist, getStsChnlLst } from "@/api/stschnldailyquery";
import { stschnldailyquery_excel } from "@/utils/url";
import store from "@/store";
import { paramsToFormData } from "@/utils/tools";
import {
  getlist,
} from "@/api/SMSchannel/channel";

export default {
  name: "stschnlquery",
  components: {},
  computed: {
    trxdateFormat () {
      return (data) => {
        if (this.SumTp == "D") {
          return data.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
        } else {
          return data.replace(/^(\d{4})(\d{2})$/, "$1-$2");
        }
        return data
      }
    },
    succcntFomart () {
      return (row) => {
        if ((parseInt(row.feesucccnt)) == '0') {
          return 0;
        } else {
          return ((parseInt(row.feesucccnt) / (parseInt(row.feesucccnt) + parseInt(row.feefailcnt) + parseInt(row.feenoncnt))) * 100).toFixed(2) + '%';
        }
      }
    },
    // 格式化业务表格失败率
    failcntFomart () {
      return (row) => {
        if ((parseInt(row.feefailcnt)) == '0') {
          return "0";
        } else {
          return ((parseInt(row.feefailcnt) / (parseInt(row.feesucccnt) + parseInt(row.feefailcnt) + parseInt(row.feenoncnt))) * 100).toFixed(2) + '%';
        }
      }
    },
    //提交总量
    feesbmtcntFormat () {
      return (row) => {
        return parseInt(row.feesucccnt) + parseInt(row.feefailcnt) + parseInt(row.feenoncnt)
      }
    }
  },
  data () {
    let that = this
    return {
      TrxCode: 'qryStsChnl', //判断是月统计还是日统计
      showTable: '1',//1是计费统计，0是业务统计
      tableData: [],
      tableColumnList1: [
        { field: "trxdate", title: "日期" },
        {
          field: "chnlno",
          title: "通道",
        },
        { field: "sbmtcnt", title: "提交总量" },
        { field: "feesucccnt", title: "成功总量" },
        { field: "feefailcnt", title: "失败总量" },
        { field: "feenoncnt", title: "未知总量" },
        { field: "succcnt", title: "成功率" },
        { field: "failcnt", title: "失败率" },
        { field: "feetocnt", title: "超时总量", visible: false },
      ],
      loading: false,
      //总条目数
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      //当前页数
      searchform: {
        chnlno: '',
        bgtime: '',
        edtime: '',
      },
      showModel: {
        channelListOptions: [],
        daterange: [new Date().setDate(new Date().getDate() - 10), +new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        item: '1',
        itemList: [
          { value: "0", label: "业务统计" },
          { value: "1", label: "计费统计" },
          // {value:"2",label:"账号计额"}
        ],
        trxcode: 'D',   // D - 日 ， M - 月
        chnlInfo: {},   // 显示通道信息
        chnlInfoIsShow: false
      },
      SumTp: 'D',
      totaldata: '',
      servno: '',
      chnlList: []
    }
  },
  mounted () {
    this.stschnlList()
    this.getData()
    this.getChnlLst()
  },
  methods: {
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData()
    },
    changeTable (value) {
      this.showTable = value
      this.tableData = []
      this.getData()
    },
    //日统计
    getDayLst () {
      this.tablePage.currentPage = 1
      // this.TrxCode = 'qryStsChnl'
      this.SumTp = "D";
      this.getData()
    },
    //  月统计
    getMonLst () {
      this.tablePage.currentPage = 1
      // this.TrxCode = 'qryStsChnlMon'
      this.SumTp = "M";
      this.getData()
    },
    //季度统计
    seasonsearch () {
      this.tablePage.currentPage = 1
      // this.searchform.custno = ''
      // this.TrxCode = 'qryStsMon'
      this.SumTp = 'Q'
      this.getData()
    },
    //年统计
    yearsearch () {
      this.tablePage.currentPage = 1
      // this.searchform.custno = ''
      // this.TrxCode = 'qryStsMon'
      this.SumTp = 'Y'
      this.getData()
    },
    /* 导出通道表 */
    excelExport: function () {
      // $('#tableList').tableExport({type:'excel',excelFileFormat:'xmlss'});
      var bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      var eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      var SumTp = ""; //新增导出统计类型（月统计/日统计）add by syb 20210406
      var totaldatas = '';
      var chnlno = "";
      if (this.SumTp) {
        SumTp = this.SumTp;
      } else {
        SumTp = "D";
      }
      if (this.searchform.chnlno) {
        chnlno = this.searchform.chnlno;
      }
      // 添加汇总数据
      if (this.totaldata) {
        var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
        tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
        tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
        totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
        //  if (vm.entpModel.entpNm.split('-')[0]) {
        //     entpid = vm.entpModel.entpNm.split('-')[0];
        // }
        // 二批次-去除汇总数据 add by gdc 20190829
        window.location.href = stschnldailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&ChnlNo=' + chnlno + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
      } else { // 无数据不让导出 edit by sys 20210825
        toastr.error('报表无数据');
      }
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
    // 前往通道
    toChnl (item) {
      this.$router.push({ name: "通道管理", params: { chnlno: item } })
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    async getData () {
      // this.loading = true
      let params = {}
      params.TrxCode = this.TrxCode
      params.PageNo = this.tablePage.currentPage
      params.PageSize = this.tablePage.pageSize
      params.BgDate = new Date(this.showModel.daterange[0]).format('Ymd')
      params.EdDate = new Date(this.showModel.daterange[1]).format('Ymd')
      if (this.SumTp) params.SumTp = this.SumTp
      if (this.searchform.entpno) {
        const index = this.searchform.entpno.indexOf("-");
        const contentBeforeDash = this.searchform.entpno.substring(0, index);
        params.entpno = contentBeforeDash
      };
      if (this.searchform.chnlno) params.ChnlNo = this.searchform.chnlno
      const res = await getStsChnlLst(params)
      if (res.rspcode == "00000") {
        this.totalResult = Number(res.TtlCnt)
        this.tableData = res.Ds1
        this.totaldata = res.Ds1[res.Ds1.length - 1];
      }
      // else {
      //   this.$message.error(res.rspmsg)
      // }
      // this.loading = false
    },
    async getChnlLst () {
      this.showModel.channelListOptions = []
      const chnl = await getchnllist()
      for (let i = 0; i < chnl.data.length; i++) {
        this.showModel.channelListOptions.push({
          value: chnl.data[i].chnlno,
          label: chnl.data[i].chnlno + '-' + chnl.data[i].chnlname,
          servno: chnl.data[i].servno
        })
      }
    },
    async stschnlList () {
      await getlist({ isneedbak: 1 })
        .then(async (res) => {
          if (res.rspcode === "00000") {
            this.chnlList = res.data
          }
        })
    }
    /* 获取单条信息 */
    // getInfo (id) {
    //   const formData = new FormData
    //   formData.append('chnlno', id)
    //   getChnlInfo(formData).then(res => {
    //     if (res.rspcode === '00000') {
    //       this.showModel.channelListOptions.forEach((item, index) => {
    //         if (item.value == id) {
    //           this.$set(item, 'servno', res.servno);
    //         }
    //       });
    //     }
    //   })
    // },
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
<style>
.stschnl-popover {
  background-color: white;
  color: #333333;
  font-size: 12px;
}
.popover-label {
  color: gray;
}
</style>
