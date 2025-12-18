<template>
  <div class="app-container">
    <el-row>
      <el-form id="searchform"
               label-width="80px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="归属机构：">
              <el-select v-model="searchform.DeptId"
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
          </el-col>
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
                   export
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button-group>
            <el-button type="primary"
                       icon="fa fa-search"
                       size="mini"
                       @click="getDataFirstPage"> 搜索</el-button>
          </el-button-group>
          <el-button-group>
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
                       icon="fa fa-database"
                       @click="seasonsearch"> 季度统计
            </el-button>
            <el-button :type="SumTp == 'Y' ? 'success' : 'primary'"
                       size="mini"
                       icon="fa fa-database"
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
            <vxe-table-column v-for="(column, index) in tableColumnList1"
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
                        v-else-if="column.field == 'SuccCnt'">
                <span v-html="SuccCntFormat(row)"></span>
              </template>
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
                   background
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
    <institution-dialog ref="institutionDialog"
                        :visible.sync="entpFormVisible"
                        @selected-items="updateSelectedItem" />
  </div>
</template>

<script>

import { getcustomerlist, getentp, getLst, sendLnchRdsAg } from "@/api/statistics";
import { getchnllist } from "@/api/stschnldailyquery";
import { paramsToFormData } from "@/utils/tools";
import lnchRdsAgDialog from "@/views/statistics/components/lnchRdsAgDialog";
import store from "@/store";
import institutionDialog from '@/views/Theremanage/components/institutionDialog.vue';
import { stsdailyquery_excel } from "@/utils/url";

export default {
  name: "stssgnrbDialog",
  components: { lnchRdsAgDialog, institutionDialog },
  computed: {
    trxDateFormat () {
      return (data) => {
        if (this.showModel.trxcode == "D") {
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
    // 格式化计费表格成功条数
    FeeSuccCntFormat () {
      return (row) => {
        let data = row.FeeSuccCnt
        let totalnums = parseInt(row.FeeSuccCnt) + parseInt(row.FeeFailCnt) + parseInt(row.FeeNonCnt);
        if (totalnums == '0') {
          return data.toLocaleString()
        } else {
          if ((parseInt(data) / totalnums) == 1) {
            return data.toLocaleString() + "(<span style='color: #67C23A'>100%</span>)"
          } else if ((parseInt(data) / totalnums) >= 0.99) {
            return data.toLocaleString() + "(<span style='color: #67C23A'>" + ((parseInt(data) / totalnums) * 100).toFixed(2) + "%</span>)"
          } else if ((parseInt(data) / totalnums) >= 0.90) {
            return data.toLocaleString() + "(<span style='color: #E6A23C;'>" + ((parseInt(data) / totalnums) * 100).toFixed(2) + "%</span>)"
          } else {
            return data.toLocaleString() + "(<span style='color: #F56C6C;'>" + ((parseInt(data) / totalnums) * 100).toFixed(2) + "%</span>)"
          }
        }
      }
    },
    // 格式化计费表格失败条数
    FeeFailCntFormat () {
      return (row) => {
        let data = row.FeeFailCnt
        let totalnums = parseInt(row.FeeSuccCnt) + parseInt(row.FeeFailCnt) + parseInt(row.FeeNonCnt);
        if (totalnums == '0') {
          return data.toLocaleString()
        } else {
          if ((parseInt(data) / totalnums) == 1) {
            return data.toLocaleString() + "(<span style='color: #F56C6C;'>100%</span>)"
          } else if ((parseInt(data) / totalnums) > 0.1) {
            return data.toLocaleString() + "(<span style='color: #F56C6C;'>" + ((parseInt(data) / totalnums) * 100).toFixed(2) + "%</span>)"
          } else if ((parseInt(data) / totalnums) > 0.01) {
            return data.toLocaleString() + "(<span style='color: #E6A23C;'>" + ((parseInt(data) / totalnums) * 100).toFixed(2) + "%</span>)"
          } else {
            return data.toLocaleString() + "(<span style='color: #67C23A'>" + ((parseInt(data) / totalnums) * 100).toFixed(2) + "%</span>)"
          }
        }
      }
    },
    // 格式化计费表格的未知条数
    FeeNonCntFormat () {
      return (row) => {
        let data = row.FeeNonCnt
        let totalnums = parseInt(row.FeeSuccCnt) + parseInt(row.FeeFailCnt) + parseInt(row.FeeNonCnt);
        if (totalnums == '0') {
          return data.toLocaleString()
        } else {
          if ((parseInt(data) / totalnums) == 1) {
            return data.toLocaleString() + "(<span style='color: #F56C6C'>100%</span>)"
          } else {
            return data.toLocaleString() + "(<span style='color: #F56C6C;'>" + ((data / totalnums) * 100).toFixed(2) + "%</span>)"
          }
        }
      }
    },
    // 格式化业务表格成功率
    SuccCntFormat () {
      return (row) => {
        let data = row.SuccCnt
        let totalnums = parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt)
        if (totalnums == '0') {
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
      }
    },
    // 格式化业务表格失败率
    FailCntFormat () {
      return (row) => {
        let data = row.FailCnt
        let totalnums = parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt)
        if (totalnums == '0') {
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
      }
    },
    // 格式化业务表格未知率
    NonCntFormat () {
      return (row) => {
        let data = row.NonCnt
        let totalnums = parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt)
        if (totalnums == '0' ) {
          return data.toLocaleString()
        } else {
          if (parseInt(data) / totalnums == 1) {
            return data.toLocaleString()
          } else {
            return data.toLocaleString() + "(<span style='color:#F56C6C;'>" + ((parseInt(data) / (parseInt(row.SuccCnt) + parseInt(row.FailCnt) + parseInt(row.NonCnt))) * 100).toFixed(2) + "%</span>)"
          }
        }
      }
    }
  },
  data () {
    return {
      TrxCode: 'qryStsDept', //判断是月统计还是日统计
      tableData: [],
      tableColumnList1: [
        { field: "TrxDate", title: "日期" },
        { field: "DeptId", title: "机构" },
        { field: "SbmtCnt", title: "提交总数" },
        { field: "FeeSuccCnt", title: "成功总量" },
        { field: "FeeFailCnt", title: "失败总量", type: 'html' },
        { field: "FeeNonCnt", title: "未知总量" },
        { field: "SuccCnt", title: "成功(率)" },
        { field: "FailCnt", title: "失败(率)" },
        { field: "FeeTOCnt", title: "超时总量", visible: false },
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
        DeptId: '',
        custno: '',
        bgtime: '',
        edtime: '',
      },
      showModel: {
        entpList: [],
        channelListOptions: [],
        customerListOptions: [
          { value: " ", label: "无" }, // 增加‘无’选项 add by czd 2020/6/17
          { value: "*", label: "*-所有用户" }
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
        custnos: ''
      },

      lnchRdsAgDialogVisible: false,
      lnchRdsAgDialogOptions: {},
      SumTp: 'D',
      entpFormVisible: false
    }
  },
  mounted () {
    this.getData()
    this.getEntpNoLst()
    this.getCustomerList('')
    this.getChnlLst()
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
    changeTable (value) {
      this.tableData = []
      this.getData()
    },
    //日统计
    getDayLst () {
      this.tablePage.currentPage = 1
      // this.searchform.custno = '*'
      // this.TrxCode = 'qryStsDaily'
      // this.showModel.trxcode = "D";
      this.SumTp = 'D'
      this.getData()
    },
    //  月统计
    getMonLst () {
      this.tablePage.currentPage = 1
      // this.searchform.custno = ''
      // this.TrxCode = 'qryStsMon'
      this.SumTp = 'M'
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
    //  计费返还
    // getRev () {
    //   this.$router.push('/revquery')
    // },
    // 重推流水
    toErdsquery (row) {
      this.$router.push({ name: "状态报告重推流水", params: { custno: row.CustNo, trxdate: row.TrxDate } })
    },
    // 导出
    excelExport () {
      let bgdate = new Date(this.showModel.daterange[0]).format("Ymd");
      let eddate = new Date(this.showModel.daterange[1]).format("Ymd");
      let custno = '';
      if (this.searchform.custno) {
        custno = this.searchform.custno;
      } else {
        if (this.searchform.custno) {
          if (this.showModel.custnos) {
            custno = this.showModel.custnos;
          }
        }
      }
      window.location.href = stsdailyquery_excel + '?BgDate=' + bgdate + '&EdDate=' + eddate + '&PageNo=' + this.tablePage.currentPage + '&PageSize=' + this.tablePage.pageSize + '&custno=' + this.searchform.custno + '&CustNo=' + custno + '&type=' + this.showModel.item + '&token=' + encodeURIComponent(store.getters.token);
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
      this.loading = true
      let params = {}
      params.TrxCode = this.TrxCode
      params.PageNo = this.tablePage.currentPage
      params.PageSize = this.tablePage.pageSize
      params.BgDate = new Date(this.showModel.daterange[0]).format('Ymd')
      params.EdDate = new Date(this.showModel.daterange[1]).format('Ymd')
      params.ChnlNo = '*'
      params.TeleTp = '*'
      if (this.SumTp) params.SumTp = this.SumTp
      if (this.searchform.DeptId) {
        var parts = this.searchform.DeptId.split("-");
        params.DeptId = parts[0]
      }
      const res = await getLst(params)
      if (res.rspcode == "00000") {
        if (res.HostCode == "000000") {
          this.totalResult = Number(res.TtlCnt)
          this.tableData = res.Ds1
        } else {
          this.$message.error(res.HostCode + '-' + res.HostMsg)
        }
      }
      this.loading = false
    },
    async getEntpNoLst () {
      const entp = await getentp()
      for (let i = 0; i < entp.data.length; i++) {
        this.showModel.entpList.push({
          label: entp.data[i].entpid + '-' + entp.data[i].entpname,
          value: entp.data[i].entpid
        })
      }
    },
    async getCustomerList (entpid) {
      if (entpid == '') {
        this.showModel.customerListOptions = [{ value: '*', label: '*-汇总' }]
      } else {
        this.showModel.customerListOptions = []
      }
      var parts = entpid.split("-");
      var result = parts[0];
      const res = await getcustomerlist(paramsToFormData({ 'entpno': result }))
      if (res.rspcode === "00000") {
        var data = res.data;
        for (var i = 0; i < data.length; i++) {
          if (data[i].state === "0") {
            this.showModel.customerListOptions.push({
              value: data[i].custno,
              label: data[i].custno + '-' + data[i].custname
            });
          } else {
            this.showModel.customerListOptions.push({
              value: data[i].custno,
              label: data[i].custno + '(已停用)' + '-' + data[i].custname
            });
          }
          this.showModel.custnos = this.showModel.custnos + "," + data[i].custno;
        }
        this.showModel.custnos = this.showModel.custnos.trim();
      }
      /*短信账号数据显示   note by zhl*/
      if (data.length == 1) {
        this.showModel.custno = data[0].custno;
      } else {
        this.showModel.custno = "";
      }
    },
    // 点击归属机构 add by zhy 20230703
    handleinstitutionClick () {
      this.entpFormVisible = true;
    },
    // 更新父组件的选中项
    updateSelectedItem (items) {
      this.searchform.DeptId = items;
    },
    //机构格式转换
    depidformatters (row) {
      for (var i = 0; i < this.showModel.entpList.length; i++) {
        if (this.showModel.entpList[i].value == row) {
          return this.showModel.entpList[i].label
        }
      }
    },
    //获取通道
    async getChnlLst () {
      this.showModel.channelListOptions = []
      const chnl = await getchnllist()
      for (let i = 0; i < chnl.data.length; i++) {
        this.showModel.channelListOptions.push({
          value: chnl.data[i].chnlno, label: chnl.data[i].chnlno + '-' + chnl.data[i].chnlname
        })
      }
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