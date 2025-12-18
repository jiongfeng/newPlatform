<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="产品：">
              <el-select v-model="searchform.prdtid"
                         clearable
                         placeholder="请选择"
                         filterable
                         size="mini"
                         style="width: 80%">
                <el-option v-for="item in productListOptions"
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
                      v-if="column.field == 'prdtid'">
              {{ prdtidfommter(row.prdtid) }}
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'succcnt'">
              <span v-html="succcntFomart(row)"></span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'failcnt'">
              <span v-html="failcntFomart(row)"></span>
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'trxdate'">
              {{trxDateFormat(row.trxdate)}}
            </template>
            <template v-slot="{row}"
                      v-else-if="column.field == 'sbmtcnt'">
              <span v-html="feesbmtcntFormat(row)"></span>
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
import { stsinchnldailyquery_excel } from "@/utils/url";
import store from "@/store";
import { paramsToFormData } from "@/utils/tools";
import { getproductinfo } from "@/api/product";
import { PrdtgetLst } from "@/api/statistics";

export default {
  name: "stsprdtyquery",
  components: {},
  computed: {
    trxDateFormat () {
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
    failcntFomart () {
      return (row) => {
        if ((parseInt(row.feefailcnt)) == '0') {
          return "0";
        } else {
          return ((parseInt(row.feefailcnt) / (parseInt(row.feesucccnt) + parseInt(row.feefailcnt) + parseInt(row.feenoncnt))) * 100).toFixed(2) + '%';
        }
      }
    },//提交总量
    feesbmtcntFormat () {
      return (row) => {
        return parseInt(row.feesucccnt) + parseInt(row.feefailcnt) + parseInt(row.feenoncnt)
      }
    },
    prdtidfommter (row) {
      const map = new Map();
      this.productListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    }
  },
  data () {
    return {
      TrxCode: 'qryStsPrdt', //判断是月统计还是日统计
      tableData: [],
      tableColumnList1: [
        { field: "trxdate", title: "日期" },
        { field: "prdtid", title: "产品" },
        { field: "sbmtcnt", title: "提交总量" },
        { field: "feesucccnt", title: "成功总量" },
        { field: "feefailcnt", title: "失败总量" },
        { field: "feenoncnt", title: "未知总量" },
        { field: "succcnt", title: "成功率" },
        { field: "failcnt", title: "失败率" },
        { field: "feetocnt", title: "超时总量", visible: false },
        // { field: "NonCnt", title: "报告未知" },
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
        bgtime: '',
        edtime: '',
        prdtid: ''
      },
      showModel: {
        daterange: [new Date().setDate(new Date().getDate() - 10), +new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        item: '1',
      },
      SumTp: 'D',
      productListOptions: [],
      totaldata: ''
    }
  },
  mounted () {
    this.getData()
    this.getproductinfo()
  },
  methods: {
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData()
    },
    //日统计
    getDayLst () {
      this.tablePage.currentPage = 1
      this.SumTp = "D";
      this.getData()
    },
    //  月统计
    getMonLst () {
      this.tablePage.currentPage = 1
      this.SumTp = "M";
      this.getData()
    },
    //季度统计
    seasonsearch () {
      this.tablePage.currentPage = 1
      this.SumTp = 'Q'
      this.getData()
    },
    //年统计
    yearsearch () {
      this.tablePage.currentPage = 1
      this.SumTp = 'Y'
      this.getData()
    },
    /* 导出 */
    excelExport () {
      var bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      var eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      var SumTp = ""; //新增导出统计类型（月统计/日统计）add by syb 20210406
      var DeptId = "*";
      var inchnl = "*";
      var prdtid = "";
      if (this.SumTp) {
        SumTp = this.SumTp;
      } else {
        SumTp = "D";
      }
      if (this.searchform.prdtid) {
        prdtid = this.searchform.prdtid;
      }
      var totaldatas = '';
      // 添加汇总数据
      if (this.totaldata) {
        var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
        tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
        tempTotaldata.sbmtcnt = parseInt(tempTotaldata.Feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
        totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
        window.location.href = stsinchnldailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&DeptId=' + DeptId + '&InChnl=' + inchnl + '&PrdtId=' + prdtid + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
      } else { // 无数据不让导出 edit by sys 20210825
        this.$message.error('报表无数据');
      }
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
      params.InChnl = '*'
      params.DeptId = '*'
      if (this.searchform.prdtid) params.PrdtId = this.searchform.prdtid
      if (this.SumTp) params.SumTp = this.SumTp
      const res = await PrdtgetLst(params)
      if (res.rspcode == "00000") {
        this.totalResult = Number(res.TtlCnt)
        this.tableData = res.Ds1
        this.totaldata = res.Ds1[res.Ds1.length - 1]
      }
      // else {
      //   this.$message.error(res.rspmsg)
      // }
      // this.loading = false
    },
    //获取退订产品 add by zhy 20230720
    getproductinfo () {
      getproductinfo().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.prdtid
          item.label = `${item.prdtid} - ${item.prdtname}`
        })
        this.productListOptions = res.data
      })
    },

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
