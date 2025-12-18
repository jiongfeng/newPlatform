<template>
  <div class="app-container">
    <el-tabs type="card"
             v-model="activeName">
      <el-tab-pane label="退订统计报表"
                   name="0">
        <div v-show="activeName === '0'">
          <div class="app-container">
            <el-row>
              <el-form id="searchform"
                       label-width="80px">
                <el-row>
                  <el-col :span="8">
                    <el-form-item label="退订代码："
                                  prop="cont">
                      <el-select v-model="searchform.cont"
                                 clearable
                                 placeholder="请选择"
                                 filterable
                                 size="mini"
                                 style="width: 80%">
                        <el-option v-for="item in showModel.MotdListOption"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>

                  <el-col :span="8">
                    <el-form-item label="提交时间："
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
                  <el-button-group>
                    <el-button type="primary"
                               size="mini"
                               icon="fa fa-file-excel-o"
                               @click="excelExport"> 条件导出</el-button>
                  </el-button-group>
                </template>
              </vxe-toolbar>
              <div>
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
                    <vxe-table-column v-for="(column, index) in tableColumnList"
                                      :key="index"
                                      v-bind="column">
                      <template v-slot="{row}"
                                v-if="column.field == 'trxdate'">
                        {{trxdateFormat(row.trxdate)}}
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'cont'">
                        <span style="color:#337ab7;cursor: pointer;">{{ row.cont }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'cnt'">
                        <span>{{ row.cnt }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'succcnt'">
                        <span>{{ row.succcnt }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'failcnt'">
                        <span>{{ row.failcnt }}</span>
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
              </div>
            </el-row>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="上行交易报表"
                   name="1">
        <div v-show="activeName === '1'"> 
          <div class="app-container">
            <el-row>
              <el-form id="searchform"
                       label-width="80px">
                <el-row>
                  <el-col :span="8">
                    <el-form-item label="上行代码"
                                  prop="cont">
                      <el-select v-model="searchform.cont"
                                 clearable
                                 placeholder="请选择"
                                 filterable
                                 size="mini"
                                 style="width: 80%">
                        <el-option v-for="item in showModel.MotdListOption"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="提交时间："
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
                  <el-button-group>
                    <el-button type="primary"
                               size="mini"
                               icon="fa fa-file-excel-o"
                               @click="excelExport"> 条件导出</el-button>
                  </el-button-group>
                </template>
              </vxe-toolbar>
              <div>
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
                    <vxe-table-column v-for="(column, index) in tableColumnList2"
                                      :key="index"
                                      v-bind="column">
                      <template v-slot="{row}"
                                v-if="column.field == 'trxdate'">
                        {{trxdateFormat(row.trxdate)}}
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'cont'">
                        <span style="color:#337ab7;cursor: pointer;">{{ row.cont }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'cnt'">
                        <span>{{ row.cnt }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'succcnt'">
                        <span >{{ row.succcnt }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'failcnt'">
                        <span>{{ row.failcnt }}</span>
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
              </div>
            </el-row>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { mogetLst } from "@/api/stsmoquery";
import { stsmtmodaily_excel } from "@/utils/url";
import store from "@/store";
import { getmotdList } from "@/api/commonApi";

export default {
  name: "stsmoquery",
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
  },
  data () {
    return {
      activeName: '0',
      searchform: {
        cont: '',
      },
      contType: '2',
      showModel: {
        MotdListOption: [],
        customerListOptions: [],
        daterange: [new Date().setDate(new Date().getDate() - 10), +new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        provinceListOptions: [],
        operatortypeOptions: [
          { value: '*', label: '*-不限制' },
          { value: '0', label: '未知' },
          { value: '1', label: '移动' },
          { value: '2', label: '联通' },
          { value: '3', label: '电信' },
          // {value:'4',label:'虚拟运营商'},
          { value: '5', label: '物联网' }
        ],
        chnlInfo: {},   // 显示通道信息
        chnlInfoIsShow: false
      },
      SumTp: 'D',
      tableData: [],
      tableToolbar: {
        slots: {
          buttons: "toolbar_buttons",
        },
        size: 'medium',
        export: true,
        refresh: { query: this.getDataFirstPage },
        custom: { immediate: true },
      },
      tableColumnList: [
        { field: "trxdate", title: "日期" },
        { field: "cont", title: "退订代码" },
        { field: "cnt", title: "退订总量" },
        { field: "succcnt", title: "成功总量" },
        { field: "failcnt", title: "失败总量" },
      ],
      tableColumnList2: [
        { field: "trxdate", title: "日期" },
        { field: "cont", title: "退订代码" },
        { field: "cnt", title: "退订总量" },
        { field: "succcnt", title: "成功总量" },
        { field: "failcnt", title: "失败总量" },
      ],
      loading: false,
      //总条目数
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      totaldata: ''
    }
  },
  mounted () {
    this.getData()
    this.getmotdList()
  },
  watch: {
    activeName (newVal, oldVal) {
      this.totaldata = ''
      this.getData()
    }
  },
  methods: {
    excelExport: function () {
      // $('#tableList').tableExport({type:'excel',excelFileFormat:'xmlss'});
      var bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      var eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      var SumTp = ""; //新增导出统计类型（月统计/日统计）add by syb 20210406
      var cont = "";
      var totaldatas = '';
      if (this.SumTp) {
        SumTp = this.SumTp;
      } else {
        SumTp = "D";
      }
      if (this.searchform.cont) {
        cont = this.searchform.cont;
      }
      if (this.activeName == '1') {   // 上行内容导出
          this.ContType = '1';
        // 添加汇总数据
        if (this.totaldata) {
          var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
          tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
          tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
          totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109PrdtId
          window.location.href = stsmtmodaily_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&Cont=' + cont + '&ContType=' + this.ContType + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
        } else { // 无数据不让导出 edit by sys 20210825
          this.$message.error('报表无数据');
        }
      } else {   
        this.ContType = '2';                      //退订内容导出
        // 添加汇总数据
        if (this.totaldata) {
          var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
          tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
          tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
          totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
          window.location.href = stsmtmodaily_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&Cont=' + cont + '&ContType=' + this.ContType + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
        } else { // 无数据不让导出 edit by sys 20210825
          this.$message.error('报表无数据');
        }
      }
    },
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
    async getData () {
      // this.loading = true
      let params = {}
      params.PageNo = this.tablePage.currentPage
      params.PageSize = this.tablePage.pageSize
      params.BgDate = new Date(this.showModel.daterange[0]).format('Ymd')
      params.EdDate = new Date(this.showModel.daterange[1]).format('Ymd')
      params.Province = this.searchform.Province
      if (this.searchform.cont) params.Cont = this.searchform.cont
      if (this.SumTp) params.SumTp = this.SumTp
      if (this.activeName == '0') //退订数据查询
      {
        params.ContType = '2';
        const res = await mogetLst(params)
        if (!res.JnlCnt) {
          this.totalResult = 0
        } else {
          this.totalResult = Number(res.TtlCnt)
        }
        this.tableData = res.Ds1
        this.totaldata = res.Ds1[res.Ds1.length - 1]
        // this.loading = false
      } else if (this.activeName == '1')  //上行交易查询
      {
        params.ContType = '1';
        const res = await mogetLst(params)
        if (!res.JnlCnt) {
          this.totalResult = 0
        } else {
          this.totalResult = Number(res.TtlCnt)
        }
        this.tableData = res.Ds1
        this.totaldata = res.Ds1[res.Ds1.length - 1]
        // this.loading = false
      }
    },
    /* 去除首尾的逗号 */
    commTrim () {
      return this.replace(/^,*|,*$/g, "");
    },
    //日统计
    getDayLst () {
      this.tablePage.currentPage = 1
      this.SumTp = 'D'
      this.getData()
    },
    //  月统计
    getMonLst () {
      this.tablePage.currentPage = 1
      this.SumTp = 'M'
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
    //获取退订代码列表 add by zhy 20230718
    getmotdList () {
      getmotdList().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.cont
          item.label = item.cont + '-' + item.cdnm
        })
        this.showModel.MotdListOption = res.data
      })
    },
  }
}
</script>

<style scoped>
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}

/* 控制搜索条件选框 */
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
