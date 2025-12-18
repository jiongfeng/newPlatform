<template>
  <div class="app-container">
    <el-tabs type="card"
             v-model="activeName">
      <el-tab-pane label="机构渠道报表"
                   name="0">
        <div v-show="activeName === '0'">
          <div class="app-container">
            <el-row>
              <el-form id="searchform"
                       label-width="80px">
                <el-row>
                  <el-col :span="6">
                    <el-form-item label="归属机构："
                                  class="sendentpno">
                      <!-- <el-select v-model="searchform.DeptId"
                                 style="width:80%"
                                 class="custom-select"
                                 disabled
                                 size="mini"
                                 placeholder="">
                        <template #prefix>
                          <i class="el-input__icon el-icon-search"
                             style="cursor: pointer;float: right;"
                             @click="handleinstitutionClick"></i>
                        </template>
                      </el-select> -->
                      <treeselect :options="datalist"
                                  :normalizer="normalizer"
                                  style="font-size: 12px;width: 90%;"
                                  placeholder="请选择发送机构"
                                  noChildrenText="没有数据了"
                                  noOptionsText="没有数据"
                                  noResultsText="没有搜索结果"
                                  v-model="searchform.DeptId" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item label="渠道名称："
                                  prop="InChnl">
                      <el-select v-model="searchform.InChnl"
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
                  <el-col :span="6">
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
                  <el-col :span="6">
                    <el-form-item label="状态类别：">
                      <el-select clearable
                                 filterable
                                 placeholder="请选择"
                                 style="width:70%"
                                 size="mini"
                                 v-model="searchform.statctgy">
                        <el-option :key="item.value"
                                   :label="item.label"
                                   :value="item.value"
                                   v-for="item in showModel.ctgyOptions">
                        </el-option>
                      </el-select>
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
                <div style="min-height: 100px;">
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
                                v-if="column.field == 'TrxDate'">
                        {{trxDateFormat(row.TrxDate)}}
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'DeptId'">
                        <span :title="depidformatters(row.DeptId)"
                              style="color:#337ab7;cursor: pointer;">{{ row.DeptId }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'Ctgy'">
                        <span>{{ ctgyformatter(row.Ctgy) }}</span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'InChnl'">
                        <span :title="InChnlformatters(row.InChnl)"
                              style="color:#337ab7;cursor: pointer;">{{ row.InChnl }}</span>
                      </template>
                      <!--  -->
                      <template v-slot="{row}"
                                v-else-if="column.field == 'FailCnt'">
                        <span v-html="FailCntFormat(row)"></span>
                      </template>
                      <template v-slot="{row}"
                                v-else-if="column.field == 'NonCnt'">
                        <span v-html="NonCntFormat(row)"></span>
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
      <el-tab-pane label="通道运营商报表"
                   name="1">
        <div v-show="activeName === '1'">
          <div class="app-container">
            <el-form id="searchform"
                     label-width="80px">
              <el-row :gutter="20">
                <el-col :span="6">
                  <el-form-item label="通道号">
                    <el-select clearable
                               filterable
                               placeholder="请选择"
                               size="mini"
                               v-model="searchform.ChnlNo"
                               style="width:70%">
                      <el-option :key="item.value"
                                 :label="item.label"
                                 :value="item.value"
                                 v-for="item in showModel.channelListOptions">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label="运营商：">
                    <el-select clearable
                               filterable
                               placeholder="请选择"
                               size="mini"
                               v-model="searchform.TeleTp"
                               style="width:70%">
                      <el-option :key="item.value"
                                 :label="item.label"
                                 :value="item.value"
                                 v-for="item in showModel.operatortypeOptions">
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>

                <el-col :span="6">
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
                <el-col :span="6">
                  <el-form-item label="状态类别：">
                    <el-select clearable
                               filterable
                               size="mini"
                               placeholder="请选择"
                               style="width:70%"
                               v-model="searchform.statctgy">
                      <el-option :key="item.value"
                                 :label="item.label"
                                 :value="item.value"
                                 v-for="item in showModel.ctgyOptions">
                      </el-option>
                    </el-select>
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
              <div style="min-height: 300px;">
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
                              v-if="column.field == 'TrxDate'">
                      {{trxDateFormat(row.TrxDate)}}
                    </template>
                    <template v-slot="{row}"
                              v-else-if="column.field == 'DeptId'">
                      <span :title="depidformatters(row.DeptId)"
                            style="color:#337ab7;cursor: pointer;">{{ row.DeptId }}</span>
                    </template>
                    <template v-slot="{row}"
                              v-else-if="column.field == 'PrdtId'">
                      <span>{{ PrdtIdformatters(row.PrdtId) }}</span>
                    </template>
                    <template v-slot="{row}"
                              v-else-if="column.field == 'InChnl'">
                      <span :title="InChnlformatters(row.InChnl)"
                            style="color:#337ab7;cursor: pointer;">{{ row.InChnl }}</span>
                    </template>

                    <template v-slot="{row}"
                              v-else-if="column.field == 'FailCnt'">
                      <span v-html="FailCntFormat(row)"></span>
                    </template>
                    <template v-slot="{row}"
                              v-else-if="column.field == 'NonCnt'">
                      <span v-html="NonCntFormat(row)"></span>
                    </template>
                    <template v-slot="{row}"
                              v-else-if="column.field == 'ChnlNo'">
                      <span :title="chnlnoformatter(row.ChnlNo)">{{ row.ChnlNo }}</span>
                    </template>
                    <template v-slot="{row}"
                              v-else-if="column.field == 'TeleTp'">
                      <span>{{ teletpFormat(row.TeleTp) }}</span>
                    </template>
                    <template v-slot="{row}"
                              v-else-if="column.field == 'Ctgy'">
                      <span>{{ ctgyformatter(row.Ctgy) }}</span>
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
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { getchnl, getentp, getprovince, getStsMixDaily, getuser } from "@/api/stsmixdailyquery";
import { stsmtstatdaily_excel } from "@/utils/url";
import store from "@/store";
import { getinchList } from "@/api/commonApi";
import { getproductinfo } from "@/api/product.js"
import institutionDialog from '@/views/Theremanage/components/institutionDialog.vue';
import { getEntpList } from "@/api/account";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getEntpNo } from "@/api/commonApi"

export default {
  name: "stsmixdailyquery",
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
    formatCharToDateTime () {
      return (strDate) => {
        if (strDate) {
          return strDate.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
        }
        return strDate;
      }
    },
    custnoFormat () {
      return (row) => {
        for (let i = 0; i < this.showModel.customerListOptions.length; i++) {
          if (row.CustNo == this.showModel.customerListOptions[i].value) {
            return this.showModel.customerListOptions[i].label
          }
        }
        return row.CustNo
      }
    },

    provinceFormat () {
      return (row) => {
        for (let i = 0; i < this.showModel.provinceListOptions.length; i++) {
          if (row.Province == this.showModel.provinceListOptions[i].value) {
            return this.showModel.provinceListOptions[i].label
          }
        }
        return row.Province
      }
    },
    //机构格式转换
    depidformatters (row) {
      const map = new Map();
      this.showModel.entpList.forEach(item => {
        map.set(item.entpid, item.entpname);
      });
      return (data) => {
        const entpno = map.get(data);
        return `${data}-${entpno}`;
      }
    },
    //渠道格式转换
    InChnlformatters (row) {
      const map = new Map();
      this.showModel.ChanListOption.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //产品转换
    PrdtIdformatters (row) {
      const map = new Map();
      this.showModel.productListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //状态报告格式转换
    ctgyformatter (row) {
      const map = new Map();
      this.showModel.ctgyOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    //通道格式转换
    chnlnoformatter (data) {
      const map = new Map();
      this.showModel.channelListOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
    // 运营商格式转换
    teletpFormat (data) {
      const map = new Map();
      this.showModel.operatortypeOptions.forEach(item => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      }
    },
  },
  components: { institutionDialog, Treeselect },
  data () {
    let that = this
    return {
      activeName: '0',
      searchform: {
        InChnl: '',
        PrdtId: '',
        DeptId: null,
        statctgy: '',
        ChnlNo: ''
      },
      showModel: {
        entpList: [],
        ChanListOption: [],
        customerListOptions: [],
        ctgyOptions: [
          { value: '0', label: '未分类' },
          { value: '2', label: '黑名单' },
          { value: '3', label: '空号' },
          { value: '4', label: '内容管控' }
        ],
        productListOptions: [],//产品列表 add by zhy 20230804
        daterange: [new Date().setDate(new Date().getDate() - 5), +new Date()],
        pickerOptions: {
          // 日期选择范围控制
          disabledDate (time) {
            return time.getTime() > Date.now();
          },
        },
        channelListOptions: [],
        provinceListOptions: [],
        operatortypeOptions: [
          // { value: '*', label: '*-不限制' },
          { value: '0', label: '未知' },
          { value: '1', label: '移动' },
          { value: '2', label: '联通' },
          { value: '3', label: '电信' },
          // {value:'4',label:'虚拟运营商'},
          // { value: '5', label: '物联网' }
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
        {
          field: 'TrxDate',
          title: '日期',
          align: "center",
          sortable: true,
        }, {
          field: 'DeptId',
          title: '机构',
          align: "center",
        }, {
          field: 'InChnl',
          title: '渠道名称',
          align: "center",
        },
        {
          field: 'Ctgy',
          title: '状态报告类别',
          align: "center",
        }, {
          field: 'Cnt',
          title: '计数',
          align: "center",
        }, {
          field: 'StatRate',
          title: '占比率',
          align: "center",
          formatter (row, column, cellValue, index) {
            if ((parseInt(row.row.Cnt)) == '0') {
              return 0;
            } else {
              return ((parseInt(row.row.Cnt) / parseInt(that.totaldata.Cnt)) * 100).toFixed(2) + '%';
            }
          }
        }, {
          field: 'Remark',
          title: '备注',
          align: "center",
          visible: false,
        }
      ],
      tableColumnList2: [{
        field: 'TrxDate',
        title: '日期',
        align: "center",
        sortable: true,
      }, {
        field: 'ChnlNo',
        title: '短信通道',
        align: "center",
      }, {
        field: 'TeleTp',
        title: '运营商',
        align: "center",
      },
      // {
      //     field: 'Stat',
      //     title: '状态报告',
      //     align: "center",
      // },
      {
        field: 'Ctgy',
        title: '状态报告类别',
        align: "center",
      }, {
        field: 'Cnt',
        title: '计数',
        align: "center",
      }, {
        field: 'StatRate',
        title: '占比率',
        align: "center",
        formatter (row, column, cellValue, index) {
          if ((parseInt(row.row.Cnt)) == '0') {
            return 0;
          } else {
            return ((parseInt(row.row.Cnt) / parseInt(that.totaldata.Cnt)) * 100).toFixed(2) + '%';
          }
        }
      }, {
        field: 'Remark',
        title: '备注',
        align: "center",
        visible: false,
      }],
      loading: false,
      //总条目数
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      entpFormVisible: false,
      totaldata: [],
      datalist: [{
        id: '',
        label: '',
        children: []
      }],
      //如果机构下面没有内容的话去除下拉图标以及样式  add by zhy 20231031
      normalizer: (node) => {
        return {
          id: node.entpid,
          label: node.label,
          children: node.children && node.children.length > 0 ? node.children : 0,
        }
        // return {
        //   children: node.children && node.children.length > 0 ? node.children : 0,
        // }
      },
    }
  },
  mounted () {
    this.getEntpNo()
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
    /* 导出 */
    excelExport: function () {
      var that = this;
      var bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      var eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      var InChnl = "";
      var DeptId = "";
      var StatCtgy = "";
      var SumTp = "";
      var ChnlNo = "";
      var Teletp = "";
      var totaldatas = "";
      if (this.SumTp) {
        SumTp = this.SumTp;
      }
      if (this.searchform.statctgy) {
        StatCtgy = this.searchform.statctgy;
      }
      if (this.activeName == "0") {
        if (that.searchform.inchnl) {
          InChnl = that.searchform.inchnl;
        }
        if (this.searchform.DeptId) {
          DeptId = this.searchform.DeptId;
        }
        // 添加汇总数据
        if (this.totaldata) {
          var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
          tempTotaldata.TrxDate = ''; // 去除“汇总数据”中文字
          totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
          window.location.href = stsmtstatdaily_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&StatCtgy=' + StatCtgy + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + '&InChnl=' + InChnl + '&DeptId=' + DeptId + '&ChnlNo=*&TeleTp=*&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
        } else { // 无数据不让导出 edit by sys 20210825
          this.$message.error('报表无数据');
        }
      } else {
        if (that.searchform.chnlno) {
          ChnlNo = $.trim(that.searchform.chnlno);
        }
        if (that.searchform.teletp) {
          Teletp = that.searchform.teletp;
        }
        // 添加汇总数据
        if (this.totaldata) {
          var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
          tempTotaldata.TrxDate = ''; // 去除“汇总数据”中文字
          totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
          window.location.href = stsmtstatdaily_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + SumTp + '&StatCtgy=' + StatCtgy + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + '&ChnlNo=' + ChnlNo + '&TeleTp=' + Teletp + '&DeptId=*&InChnl=*&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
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
      params.TeleTp = this.searchform.TeleTp
      if (this.SumTp) params.SumTp = this.SumTp
      if (this.activeName == '0') {
        params.ChnlNo = '*'
        params.TeleTp = '*'
        params.TrxCode = 'qryStsStat'
        if (this.searchform.InChnl) params.InChnl = this.searchform.InChnl
        if (this.searchform.StatCtgy) params.StatCtgy = this.searchform.StatCtgy
        if (this.searchform.DeptId) {
          const parts = this.searchform.DeptId.split('-');
          const contentBeforeDash = parts[0];
          params.DeptId = contentBeforeDash
        }
      } else if (this.activeName == '1') {
        params.TrxCode = 'qryStsStat'
        params.DeptId = '*'
        params.InChnl = '*'
        if (this.searchform.ChnlNo) params.ChnlNo = this.searchform.ChnlNo
        if (this.searchform.StatCtgy) params.StatCtgy = this.searchform.StatCtgy
        if (this.searchform.TeleTp) params.TeleTp = this.searchform.TeleTp
      }
      const res = await getStsMixDaily(params)
      if (!res.JnlCnt) {
        this.totalResult = 0
      } else {
        this.totalResult = Number(res.TtlCnt)
      }
      this.tableData = res.Ds1
      this.totaldata = res.Ds1[res.Ds1.length - 1]
      // this.loading = false
    },

    async getEntpNoLst () {
      await getEntpList().then(res => {
        this.showModel.entpList = res.data;
        const matchingItems = []
        for (let index = 0; index < res.data.length; index++) {
          const item = res.data[index]
          if (item.status == '0') {
            if (this.datalist[0].entpid == item.pentpno || !item.pentpno && this.datalist[0].entpid !== item.entpid) {
              item.children = []
              item.id = item.entpid
              item.label = item.entpid + '-' + item.entpname
              this.datalist[0].children.push(item)
            } else {
              matchingItems.push(item)
            }
          }
        }
        for (let index = 0; index < matchingItems.length; index++) {
          const item = matchingItems[index]
          for (let ex = 0; ex < this.datalist[0].children.length; ex++) {
            const el = this.datalist[0].children[ex]
            if (el.entpid == item.pentpno && el.status == '0') {
              item.children = []
              item.id = item.entpid
              item.label = item.entpid + '-' + item.entpname
              el.children.push(item)
            }
          }
        }
      })
    },
    //获取子组件列表
    async getEntpNo () {
      await getEntpNo().then(res => {
        this.datalist[0].label = res.data[0].entpid + '-' + res.data[0].entpname
        this.datalist[0].entpid = res.data[0].entpid
        this.datalist[0].children = []
      })
    },
    async getCustLst (DeptId) {
      if (DeptId) {
        this.showModel.customerListOptions = []
      } else {
        this.showModel.customerListOptions = [
          { value: ' ', label: '无' }, // 增加‘无’选项 add by czd 2020/6/17
          { value: '*', label: '*-所有账号' }
        ]
      }

      let data1 = new FormData()
      data1.append('entpno', DeptId)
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
    // 格式化业务表格成功率
    SuccCntFormat (row) {
      let data = row.SuccCnt
      let totalnums = parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt)
      if (totalnums == '0' || data == '0') {
        return data.toLocaleString()
      } else {
        if (parseInt(data) / totalnums == 1) {
          return data.toLocaleString() + "(<span style='color:#67C23A;'>100%</span>)"
        } else if (parseInt(data) / totalnums > 0.99) {
          return data.toLocaleString() + "(<span style='color:#67C23A;'>" + ((parseInt(data) / (parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt))) * 100).toFixed(2) + "%</span>)"
        } else if (parseInt(data) / totalnums > 0.90) {
          return data.toLocaleString() + "(<span style='color:#E6A23C;'>" + ((parseInt(data) / (parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt))) * 100).toFixed(2) + "%</span>)"
        } else {
          return data.toLocaleString() + "(<span style='color:#F56C6C;'>" + ((parseInt(data) / (parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt))) * 100).toFixed(2) + "%</span>)"
        }
      }
    },
    // 格式化业务表格失败率
    FailCntFormat (row) {
      let data = row.FailCnt
      let totalnums = parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt)
      if (totalnums == '0' || data == '0') {
        return data.toLocaleString()
      } else {
        if (parseInt(data) / totalnums == 1) {
          return "<span'>100%</span>"
        } else if (parseInt(data) / totalnums > 0.1) {
          return "<span'>" + ((parseInt(data) / (parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt))) * 100).toFixed(2) + "%</span>"
        } else if (parseInt(data) / totalnums > 0.01) {
          return "<span>" + ((parseInt(data) / (parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt))) * 100).toFixed(2) + "%</span>"
        } else {
          return "<span>" + ((parseInt(data) / (parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt))) * 100).toFixed(2) + "%</span>";
        }
      }
    },
    // 格式化业务表格未知率
    NonCntFormat () {
      return (row) => {
        let data = row.NonCnt
        let totalnums = parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt)
        if (totalnums == '0' || data == '0') {
          return data.toLocaleString()
        } else {
          if (parseInt(data) / totalnums == 1) {
            return data.toLocaleString()
          } else {
            return data.toLocaleString() + "(<span style='color:#F56C6C;'>" + ((parseInt(data) / (parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt))) * 100).toFixed(2) + "%</span>)"
          }
        }
      }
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
    //占比率转换
    zhanformatter (data) {
      if ((parseInt(data)) == '0') {
        return 0;
      } else {
        return ((parseInt(data) / parseInt(this.totaldata.Cnt)) * 100).toFixed(2)
      }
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
<style>
.custom-select .el-input__suffix {
  display: none;
}
.custom-select .el-input__prefix {
  right: 5%;
}
.sendentpno .vue-treeselect__control {
  height: 26px;
  line-height: 26px;
  margin-top: 4px;
}
.sendentpno .vue-treeselect__placeholder,
.vue-treeselect__single-value {
  line-height: 28px;
}
</style>
