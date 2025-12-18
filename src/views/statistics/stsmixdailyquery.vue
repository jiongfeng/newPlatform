<template>
  <div class="app-container">
    <el-tabs type="card"
             v-model="activeName">
      <el-tab-pane label="渠道统计报表"
                   name="0">
        <div v-show="activeName === '0'">
          <div class="app-container">
            <el-row>
              <el-form id="searchform"
                       label-width="80px">
                <el-row>
                  <el-col :span="8">
                    <el-form-item label="渠道名称："
                                  prop="inchnl">
                      <el-select v-model="searchform.inchnl"
                                 clearable
                                 placeholder="请选择"
                                 filterable
                                 size="mini"
                                 style="width: 80%">
                        <el-option v-for="item in showModel.ChanListOption"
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
                                v-else-if="column.field == 'deptid'">
                        <span :title="depidformatters(row.deptid)"
                              style="color:#337ab7;cursor: pointer;">{{ row.deptid }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'inchnl'">
                        <span :title="inchnlformatters(row.inchnl)"
                              style="color:#337ab7;cursor: pointer;">{{ row.inchnl }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'succcnt'">
                        <span>{{ SuccCntFormat(row) }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'failcnt'">
                        <span v-html="FailCntFormat(row)"></span>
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
              </div>
            </el-row>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="渠道产品报表"
                   name="1">
        <div v-show="activeName === '1'">
          <div class="app-container">
            <el-row>
              <el-form id="searchform"
                       label-width="80px">
                <el-row>
                  <el-col :span="8">
                    <el-form-item label="渠道名称："
                                  prop="inchnl">
                      <el-select v-model="searchform.inchnl"
                                 clearable
                                 placeholder="请选择"
                                 filterable
                                 size="mini"
                                 style="width: 80%">
                        <el-option v-for="item in showModel.ChanListOption"
                                   :key="item.value"
                                   :label="item.label"
                                   :value="item.value">
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="产品："
                                  prop="prdtid">
                      <el-select v-model="searchform.prdtid"
                                 clearable
                                 placeholder="请选择"
                                 filterable
                                 size="mini"
                                 style="width: 80%">
                        <el-option v-for="item in showModel.productListOptions"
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
                                v-else-if="column.field == 'deptid'">
                        <span :title="depidformatters(row.deptid)"
                              style="color:#337ab7;cursor: pointer;">{{ row.deptid }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'prdtid'">
                        <span>{{ prdtidformatters(row.prdtid) }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'inchnl'">
                        <span :title="inchnlformatters(row.inchnl)"
                              style="color:#337ab7;cursor: pointer;">{{ row.inchnl }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'succcnt'">
                        <span>{{ SuccCntFormat(row) }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'failcnt'">
                        <span v-html="FailCntFormat(row)"></span>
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
              </div>
            </el-row>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { getchnl, getentp, getprovince, getStsMixDaily, getuser, prdtgetLst } from "@/api/stsmixdailyquery";
import { stsinchnldailyquery_excel } from "@/utils/url";
import store from "@/store";
import { getinchList } from "@/api/commonApi";
import { getproductinfo } from "@/api/product.js"

export default {
  name: "stsmixdailyquery",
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
    SuccCntFormat () {
      return (row) => {
        if ((parseInt(row.feesucccnt)) == '0') {
          return 0;
        } else {
          return ((parseInt(row.feesucccnt) / (parseInt(row.feesucccnt) + parseInt(row.feefailcnt) + parseInt(row.feenoncnt))) * 100).toFixed(2) + '%';
        }
      }
    },
    // 格式化业务表格失败率
    FailCntFormat () {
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
    },
    //机构格式转换
    depidformatters (row) {
      const map = new Map();
      this.showModel.entpList.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //渠道格式转换
    inchnlformatters (row) {
      const map = new Map();
      this.showModel.ChanListOption.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //产品转换
    prdtidformatters (row) {
      const map = new Map();
      this.showModel.productListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
  },
  data () {
    return {
      activeName: '0',
      searchform: {
        inchnl: '',
        prdtid: ''
      },
      showModel: {
        entpList: [],
        ChanListOption: [],
        customerListOptions: [],
        productListOptions: [],//产品列表 add by zhy 20230804
        daterange: [new Date().setDate(new Date().getDate() - 10), +new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        channelListOptions: [],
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
        { field: "inchnl", title: "渠道" },
        { field: "sbmtcnt", title: "提交总数" },
        { field: "feesucccnt", title: "成功总量" },
        { field: "feefailcnt", title: "失败总量", type: 'html' },
        { field: "feenoncnt", title: "未知总量" },
        { field: "succcnt", title: "成功(率)" },
        { field: "failcnt", title: "失败(率)" },
        { field: "feetocnt", title: "超时总量", visible: false },
      ],
      tableColumnList2: [
        { field: "trxdate", title: "日期" },
        { field: "inchnl", title: "渠道" },
        { field: "prdtid", title: "产品" },
        { field: "sbmtcnt", title: "提交总数" },
        { field: "feesucccnt", title: "成功总量" },
        { field: "feefailcnt", title: "失败总量", type: 'html' },
        { field: "feenoncnt", title: "未知总量" },
        { field: "succcnt", title: "成功(率)" },
        { field: "failcnt", title: "失败(率)" },
        { field: "feetocnt", title: "超时总量", visible: false },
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
    this.getEntpNoLst()
    this.getCustLst('')
    this.getChnlLst()
    this.getProvinceLst()
    this.getData()
    this.getinchList()
    this.getPrdtList()
  },
  watch: {
    activeName (newVal, oldVal) {
      this.totaldata = ''
      this.getData()
    }
  },
  methods: {
    /* 企业客户选择变更事件 */
    agentChange (data) {
      if (data !== "") {
        this.customerListOptions = [];
      } else {
        this.customerListOptions = [{ value: "*", label: "*-汇总" }];
      }
      this.showModel.custnos = '';
      this.searchform.custno = '';
      this.getCustLst(data);
    },
    excelExport: function () {
      // $('#tableList').tableExport({type:'excel',excelFileFormat:'xmlss'});
      var bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      var eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      var SumTp = ""; //新增导出统计类型（月统计/日统计）add by syb 20210406
      var inchnl = "";
      var prdtid = "";
      var deptid = "*";
      var totaldatas = '';
      if (this.SumTp) {
        SumTp = this.SumTp;
      } else {
        SumTp = "D";
      }
      if (this.searchform.inchnl) {
        inchnl = this.searchform.inchnl;
      }
      if (this.activeName == '1') {
        if (this.searchform.prdtid) {
          prdtid = this.searchform.prdtid;
        }
        // 添加汇总数据
        if (this.totaldata) {
          var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
          tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
          tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
          totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109PrdtId
          window.location.href = stsinchnldailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&InChnl=' + inchnl + '&PrdtId=' + prdtid + '&DeptId=' + deptid + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
        } else { // 无数据不让导出 edit by sys 20210825
          this.$message.error('报表无数据');
        }
      } else {
        prdtid = "*";
        // 添加汇总数据
        if (this.totaldata) {
          var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
          tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
          tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
          totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
          window.location.href = stsinchnldailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&InChnl=' + inchnl + '&PrdtId=' + prdtid + '&DeptId=' + deptid + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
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
      params.TeleTp = this.searchform.TeleTp
      if (this.SumTp) params.SumTp = this.SumTp
      if (this.activeName == '0') {
        params.PrdtId = '*'
        params.DeptId = '*'
        if (this.searchform.inchnl) params.InChnl = this.searchform.inchnl
        const res = await prdtgetLst(params)
        if (!res.JnlCnt) {
          this.totalResult = 0
        } else {
          this.totalResult = Number(res.TtlCnt)
        }
        this.tableData = res.Ds1
        this.totaldata = res.Ds1[res.Ds1.length - 1]
        // this.loading = false
      } else if (this.activeName == '1') {
        params.DeptId = '*'
        if (this.searchform.inchnl) params.InChnl = this.searchform.inchnl
        if (this.searchform.prdtid) params.PrdtId = this.searchform.prdtid
        const res = await prdtgetLst(params)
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

    async getEntpNoLst () {
      this.showModel.entpList = []
      const entp = await getentp()
      for (let i = 0; i < entp.data.length; i++) {
        this.showModel.entpList.push({
          label: entp.data[i].entpid + '-' + entp.data[i].entpname, value: entp.data[i].entpid
        })
      }
    },
    async getCustLst (agentid) {
      if (agentid) {
        this.showModel.customerListOptions = []
      } else {
        this.showModel.customerListOptions = [
          { value: ' ', label: '无' }, // 增加‘无’选项 add by czd 2020/6/17
          { value: '*', label: '*-所有账号' }
        ]
      }

      let data1 = new FormData()
      data1.append('entpno', agentid)
      const cust = await getuser(data1)
      for (let i = 0; i < cust.data.length; i++) {
        this.showModel.customerListOptions.push({
          value: cust.data[i].custno,
          label: cust.data[i].custno + '-' + cust.data[i].custname
        });
      }
      if (cust.data.length === 1) {
        this.searchform.custno = cust.data[0].custno
      } else {
        this.searchform.custno = ""
      }

    },
    /* 去除首尾的逗号 */
    commTrim () {
      return this.replace(/^,*|,*$/g, "");
    },

    async getChnlLst () {
      this.showModel.channelListOptions = [
        { value: '*', label: '*-不限制' },
        { value: ' ', label: '无' }
      ]

      const chnl = await getchnl()
      for (let i = 0; i < chnl.data.length; i++) {
        this.showModel.channelListOptions.push({
          label: chnl.data[i].chnlno + '-' + chnl.data[i].chnlname, value: chnl.data[i].chnlno
        })
      }
    },
    async getProvinceLst () {
      this.showModel.provinceListOptions = [
        { value: '*', label: '*-不限制' },
        { value: ' ', label: '未知' }
      ]

      const province = await getprovince()
      for (let i = 0; i < province.data.length; i++) {
        this.showModel.provinceListOptions.push({
          label: province.data[i].name, value: province.data[i].code
        })
      }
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
    //获取渠道列表 add by zhy 20230718
    getinchList () {
      getinchList().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.inchnl
          item.label = item.inchnl + '-' + item.inchnlnm
        })
        this.showModel.ChanListOption = res.data
      })
    },
    //获取渠道列表 add by zhy 20230718
    getinchList () {
      getinchList().then(res => {
        res.data.forEach((item, index) => {
          item.value = item.inchnl
          item.label = item.inchnl + '-' + item.inchnlnm
        })
        this.showModel.ChanListOption = res.data
      })
    },

    /* 获取产品 */
    getPrdtList () {
      this.showModel.productListOptions = [];
      getproductinfo().then(res => {
        var data = res.data;
        for (var i = 0; i < data.length; i++) {
          if (data[i].state === "0") {
            var option = { value: data[i].prdtid, label: data[i].prdtid + '-' + data[i].prdtname };
            this.showModel.productListOptions.push(option);
          }
        }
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
