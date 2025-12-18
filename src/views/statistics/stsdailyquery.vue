<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row>
          <!-- <el-col :span="8">
            <el-form-item label="客户："
                          prop="agentid">
              <el-select v-model="searchform.agentid"
                         clearable
                         placeholder="请选择"
                         filterable
                         @change="agentChange"
                         size="mini"
                         style="width: 80%">
                <el-option v-for="item in showModel.entpList"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col> -->
          <!-- <el-col :span="8">
            <el-form-item label="归属机构：">
              <el-select v-model="searchform.agentid"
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
              </el-select>
            </el-form-item>
          </el-col> -->
          <el-col :span="8">
            <el-form-item label="短信账号："
                          prop="custno">
              <el-select v-model="searchform.custno"
                         clearable
                         placeholder="请选择"
                         filterable
                         size="mini"
                         style="width: 80%">
                <el-option v-for="item in showModel.customerListOptions"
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
                   ref="xTable1"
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
          <!-- <el-button-group style="margin-right: 10px">
            <el-button type="primary"
                       size="mini"
                       icon="fa fa-pencil-square-o"
                       @click="getRev"> 计费返还</el-button>
          </el-button-group> -->
          <el-button-group>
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
                {{trxDateFormat(row.trxdate)}}
              </template>
              <template v-slot="{row}"
                        v-else-if="column.field == 'rptcnt'">
                <span v-if="parseInt(row.ERdsCnt)">
                  <span v-if="row.custno === '' || row.custno === '*' || row.rptcnt === '0'">
                    <span>
                      <span :title="'推送失败:' + row.ERdsCnt.toLocaleString()"
                            style="color:#F56C6C;cursor: pointer">{{row.ERdsCnt.toLocaleString()}}</span>
                      /{{row.rptcnt.toLocaleString()}}
                    </span>
                  </span>
                  <span v-else>
                    <span style="cursor: pointer;color:#409EFF;margin-right: 5px"
                          @click="toErdsquery(row)">
                      <span :title="'推送失败:' + row.ERdsCnt.toLocaleString()"
                            style="color:#F56C6C">{{row.ERdsCnt.toLocaleString()}}</span>
                      /{{row.rptcnt.toLocaleString()}}
                    </span>
                    <span title="失败重推"
                          @click="failLnchRdsAg(row.custno, row.trxdate, row.ERdsCnt.toLocaleString())"
                          style="color:#F56C6C;cursor:pointer;margin-right: 5px">
                      <i class="fa fa-share-alt"></i>
                    </span>
                    <span title="全部重推"
                          @click="showLnchRdsAgModel(row.custno,row.trxdate, 1)"
                          style="color:#E6A23C;cursor:pointer">
                      <i class="fa fa-random"></i>
                    </span>
                  </span>
                </span>
                <span v-else>
                  <span v-if="row.custno === '' || row.custno === '*' || row.rptcnt === '0'">
                    <span>{{row.rptcnt.toLocaleString()}}</span>
                  </span>
                  <span v-else>
                    <span style="cursor: pointer;color:#409EFF;margin-right: 5px">
                      <span>{{row.rptcnt.toLocaleString()}}</span>
                    </span>
                    <span title="全部重推"
                          @click="showLnchRdsAgModel(row.custno,row.trxdate, 1)"
                          style="color:#E6A23C;cursor:pointer">
                      <i class="fa fa-random"></i>
                    </span>
                  </span>
                </span>
              </template>
              <template v-slot="{row}"
                        v-else-if="column.field == 'succcnt'">
                <span v-html="SuccCntFormat(row)"></span>
              </template>
              <template v-slot="{row}"
                        v-else-if="column.field == 'failcnt'">
                <span v-html="FailCntFormat(row)"></span>
              </template>
              <template v-slot="{row}"
                        v-else-if="column.field == 'feesbmtcnt'">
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
    <lnch-rds-ag-dialog ref="lnchRdsAgDialog"
                        :options="lnchRdsAgDialogOptions"
                        :visible.sync="lnchRdsAgDialogVisible"></lnch-rds-ag-dialog>
    <!-- <institution-dialog ref="institutionDialog"
                        :visible.sync="entpFormVisible"
                        @selected-items="updateSelectedItem" /> -->
  </div>
</template>

<script>

import { getcustomerlist, getentp, getLst, sendLnchRdsAg } from "@/api/statistics";
import { getCustNoList } from "@/utils/commonRequests";
import { paramsToFormData } from "@/utils/tools";
import lnchRdsAgDialog from "@/views/statistics/components/lnchRdsAgDialog";
import store from "@/store";
import institutionDialog from '@/views/Theremanage/components/institutionDialog.vue';
import { stsdailyquery_excel } from "@/utils/url";

export default {
  name: "stsdailyquery",
  components: { lnchRdsAgDialog, institutionDialog },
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
      return (data) => {
        if (data) {
          return data.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
        }
        return data;
      }
    },
    // 格式化业务表格成功率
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
    }
  },
  data () {
    return {
      tableData: [],
      tableColumnList1: [
        { field: "trxdate", title: "日期" },
        { field: "custno", title: "短信账号" },
        { field: "feesbmtcnt", title: "提交总量" },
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
      //当前页数
      searchform: {
        agentid: '',
        custno: '',
        bgtime: '',
        edtime: '',
      },
      showModel: {
        // entpList: [],
        customerListOptions: [
        ],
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
        trxcode: 'D', // D - 日 ， M - 月
        custnos: '',
        totaldata: '' //汇总数据  add by gdc 20200109
      },

      lnchRdsAgDialogVisible: false,
      lnchRdsAgDialogOptions: {},
      SumTp: 'D',
      entpFormVisible: false
    }
  },
  mounted () {
    this.getData()
    // this.getEntpNoLst()
    this.getCustomerList()
  },
  methods: {
    /* 企业客户选择变更事件 */
    agentChange (data) {
      this.getCustomerList(data)
      this.searchform.custno = '';
    },
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData()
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
    // 重推流水
    toErdsquery (row) {
      this.$router.push({ name: "状态报告重推流水", params: { custno: row.custno, trxdate: row.trxdate } })
    },
    /* 导出 */
    excelExport () {
      let bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      let eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      var custno = '';
      var sumtp = ""; //新增导出统计类型（月统计/日统计）add by syb 20210406
      var totaldatas = '';
      if (this.searchform.custno) {
        custno = this.searchform.custno;
      }
      // else {
      //   if (this.searchform.agentid) {
      //     if (this.showModel.custnos) {
      //       custno = this.showModel.custnos;
      //     }
      //   }
      // }
      if (this.SumTp) {
        sumtp = this.SumTp;
      } else {
        SumTp = "D";
      }
      // 添加汇总数据
      if (this.totaldata) {
        var tempTotaldata = JSON.parse(JSON.stringify(this.totaldata)); // 深拷贝
        tempTotaldata.trxdate = ''; // 去除“汇总数据”中文字
        tempTotaldata.sbmtcnt = parseInt(tempTotaldata.feesucccnt) + parseInt(tempTotaldata.feefailcnt) + parseInt(tempTotaldata.feenoncnt);
        totaldatas = JSON.stringify(tempTotaldata); //汇总数据  add by gdc 20200109
        window.location.href = stsdailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&SumTp=' + sumtp + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&CustNo=' + custno + '&TotalData=' + totaldatas + '&token=' + encodeURIComponent(store.getters.token);
      } else { // 无数据不让导出 edit by sys 20210825
        this.$message.error('报表无数据');
      }
    },
    // 失败重推
    failLnchRdsAg (custno, msgdate, eRdsCnt) {
      if (msgdate === undefined) {
        msgdate = new Date().format("Ymd");
      }
      this.$confirm('账号【' + custno + '】在' + this.formatCharToDateTime(msgdate) + '的短信，共有' + eRdsCnt + '条状态报告推送失败，确认要重新推送么？', '失败重推', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        let params = {
          custno: custno,
          msgdate: msgdate,
          isall: 0
        }
        const res = await sendLnchRdsAg(paramsToFormData(params))
        if (res.rspcode == '00000') {
          if (res.HostCode == '000000') {
            this.$message.success('指令发送成功,请等待程序异步推送');
          } else {
            this.$message.error(res.HostMsg);
          }
        }
      }).catch(() => {

      })
    },
    // 全部重推
    showLnchRdsAgModel (custno, msgdate, isall) {
      let obj = {}
      obj.custno = custno
      obj.msgdate = msgdate
      obj.isall = isall
      obj.customerListOptions = this.showModel.customerListOptions
      this.lnchRdsAgDialogOptions = obj
      this.lnchRdsAgDialogVisible = true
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
      if (this.searchform.custno) {
        params.CustNo = this.searchform.custno;
      }
      // else {
      //   if (!this.searchform.agentid) {
      //     params.custno = ''; // 没有选择用户
      //   } else {
      //     if (this.showModel.custnos) {
      //       params.custno = this.showModel.custnos;
      //     } else {
      //       params.custno = 'zzz'; //不存在用户的情况
      //     }
      //   }
      // }
      if (this.SumTp) params.SumTp = this.SumTp
      const res = await getLst(params)
      if (res.rspcode == "00000") {
        this.totalResult = Number(res.TtlCnt)
        this.tableData = res.Ds1
        this.totaldata = res.Ds1[res.Ds1.length - 1];
      }
      // else {
      //   this.$message.error(res.rspcode)
      // }
      // this.loading = false
    },
    // async getEntpNoLst () {
    //   const entp = await getentp()
    //   for (let i = 0; i < entp.data.length; i++) {
    //     this.showModel.entpList.push({
    //       label: entp.data[i].entpid + '-' + entp.data[i].entpname, value: entp.data[i].entpid
    //     })
    //   }
    // },
    async getCustomerList (entpid) {
      this.showModel.customerListOptions = await getCustNoList();
    },
    // 点击归属机构 add by zhy 20230703
    handleinstitutionClick () {
      this.entpFormVisible = true;
    },
    // 更新父组件的选中项
    updateSelectedItem (items) {
      this.searchform.agentid = items;
      if (this.searchform.agentid != "") {
        this.showModel.customerListOptions = [];
      } else {
        this.showModel.customerListOptions = [{
          value: "*",
          label: "*-所有用户"
        }];
      }
      this.showModel.custnos = '';
      this.searchform.custno = '';
      this.getCustomerList(this.searchform.agentid)
    },
  },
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
.custom-select .el-input__suffix {
  display: none;
}
.custom-select .el-input__prefix {
  right: 5%;
}
</style>
