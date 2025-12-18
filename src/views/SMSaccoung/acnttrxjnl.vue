<template>
  <div class="app-container">
    <el-form id="searchform" label-width="80px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="短信账号：">
            <el-select clearable placeholder="请选择" v-model="listQuery.custno" size="mini" style="width: 80%;">
              <el-option
                :key="item.value"
                :label="item.label"
                :value="item.value"
                v-for="item in customerListOptions">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="交易日期：">
            <el-date-picker
              size="mini"
              :clearable="false"
              end-placeholder="结束日期"
              range-separator="至"
              start-placeholder="开始日期"
              type="daterange"
              v-model="daterange"
              style="width: 80%;">
            </el-date-picker>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div>
      <vxe-toolbar
        :custom="{ immediate: true }"
        export
        ref="acnttrxjnlToolbar"
        :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-search"
            @click="getData('0')"
          > 搜索
          </el-button>
        </template>
      </vxe-toolbar>

      <vxe-table
        ref="showChnlAccountTable"
        size="mini"
        border
        stripe
        round
        auto-resize
        highlight-hover-row
        highlight-current-row
        show-overflow
        row-id="id"
        @current-change="selectChangeEvent"
        max-height="100%"
        :export-config="{}"
        empty-text="暂无数据"
        :data="tableData"
        @cell-dblclick="showDetail(selectData[0])"
        v-loading="loading">
        <vxe-table-column
          v-for="(column,index) in tableColumnList"
          :key="index"
          v-bind="column">
          <template v-slot="{row}" v-if="column.field == 'custno'">
            {{custnoFormatter(row, row.custno)}}
          </template>

          <template v-slot="{row}" v-else-if="column.field == 'mti'">
            <span v-if="row.mti === 'BUY'" style="color: #67C23A">购买</span>
            <span v-else-if="row.mti === 'ADJ'" style="color: #6666FF">额度调整</span>
            <span v-else-if="row.mti === 'RVS'" style="color: #F56C6C">购买反冲</span>
            <span v-else></span>
          </template>

          <template v-slot="{row}" v-else-if="column.field == 'smscnt'">
            {{row.smscnt.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")}}
          </template>

          <template v-slot="{row}" v-else-if="column.field == 'trxamt'">
            {{row.trxamt.toString().replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")}}
          </template>

          <template v-slot="{row}" v-else-if="column.field == 'state'">
            <span v-if="row.state === '0'" style="color: #F56C6C;">未处理</span>
            <span v-else-if="row.state === '1'" style="color: #67C23A">已处理</span>
            <span v-else-if="row.state === '2'" style="color: #909399">已撤销</span>
            <span v-else>已冲正</span>
          </template>
          <template v-slot="{row}" v-else-if="column.field == 'dealreason'">
            <span style="color:#337ab7; cursor:pointer;">{{row.dealreason}}</span>
          </template>
        </vxe-table-column>
      </vxe-table>

      <vxe-pager
        align="left"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="tablePage.totalResult"
        :layouts="['Sizes', 'Total']"
        @page-change="handlePageChange"
        style="float: left">
      </vxe-pager>
      <vxe-pager
        align="right"
        size="mini"
        background
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="tablePage.totalResult"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange">
      </vxe-pager>
    </div>

    <acnttrxjnl-detail-dialog
      ref="acnttrxjnlDetailDialog"
      :visible.sync="detailDialogVisible"
      :id="treadId"/>
  </div>
</template>

<script>
  import {getTradeLst} from "@/api/SMSaccoung/acnttrxjnl";
  import {getCustNoList} from "@/utils/commonRequests";
  import AcnttrxjnlDetailDialog from "@/views/SMSaccoung/components/acnttrxjnlDetailDialog";
  import {deepClone, paging} from "@/utils";

  export default {
    name: "acnttrxjnl",
    components: {
      AcnttrxjnlDetailDialog
    },
    data() {
      return {
        // 表格相关
        tablePage: {
          currentPage: 1, // 第几页
          pageSize: 10, // 一页显示几条
          totalResult: 0,
        },
        selectData: [],
        allTableData: [],
        tableData: [],
        tableColumnList: [
          {field: 'trxdate', title: '交易日期', visible: true, sortable: true, 'min-width': 90},
          {field: 'custno', title: '短信账号', visible: true, sortable: true, 'min-width': 90},
          {field: 'mti', title: '交易类型', visible: true, sortable: true, 'min-width': 90},
          {field: 'prdtid', title: '产品', visible: true, sortable: true, 'min-width': 80},
          {field: 'smscnt', title: '条数', visible: true, sortable: true, 'min-width': 70},
          {field: 'trxamt', title: '交易金额', visible: true, sortable: true, 'min-width': 90},
          {field: 'state', title: '状态', visible: true, sortable: true, 'min-width': 80},
          {field: 'dealreason', title: '调整原因', visible: true, sortable: true, 'min-width': 90},
          {field: 'remark', title: '备注', visible: false, sortable: true, 'min-width': 80},
        ],
        loading: false,

        listQuery: {
          bgdate: '',
          eddate: '',
          custno: '',
        },
        daterange: [new Date().setMonth(new Date().getMonth() - 1), new Date()],
        customerListOptions: [],

        detailDialogVisible: false, //交易流水详情
        treadId: '',
      }
    },
    async mounted() {
      await this.getData()
      await this.GetCustNoList()
      this.listQuery.bgdate = new Date(this.daterange[0]).format('Y-m-d')
      this.listQuery.eddate = new Date(this.daterange[1]).format('Y-m-d')
    },
    methods: {
      // 短信账号格式化
      custnoFormatter(row, cellValue) {
        for (let i = 0; i < this.customerListOptions.length; i++) {
          if (this.customerListOptions[i].value === cellValue) {
            return this.customerListOptions[i].label;
          }
        }
        return cellValue;
      },
      // 切换页数事件
      async handlePageChange({currentPage, pageSize}) {
        this.tablePage.currentPage = currentPage;
        this.tablePage.pageSize = pageSize;
        await this.getData();
      },
      // 回到第一页搜索
    getDataFirstPage() {
      this.tablePage.currentPage = 1;
      this.getData();
    },
      // 表格单选事件
      selectChangeEvent({ row }) {
      this.selectData = [row];
    },

      // 显示详细弹框
      showDetail(row) {
        if(!row){
          this.$message({
          message: '请选择一条流水',
          type: 'warning'
        });
        }
        else {
          this.detailDialogVisible = true
          this.treadId = row.id
        }
      },

      // 获取表格数据
      async getData(flag) {
        this.loading = true
        if (flag == "0") {
        this.tablePage.currentPage = 1;
        }
        this.listQuery.bgdate = new Date(this.daterange[0]).format('Y-m-d')
        this.listQuery.eddate = new Date(this.daterange[1]).format('Y-m-d')
        await getTradeLst(this.listQuery)
          .then(async res => {
            if (res.rspcode == "00000") {
              this.allTableData = deepClone(res.data);
              this.tableData = paging(this.tablePage.currentPage, this.tablePage.pageSize, this.allTableData).data; // 前端分页
              this.tablePage.totalResult = parseInt(res.totalnum);
              this.$refs.showChnlAccountTable.clearCurrentRow();
              this.treadId = 0;
            }
            this.loading = false;
          })
          .catch(err => {
            this.loading = false;
          })
      },
      // 排序
      tableSort({order, property}) {
        const tmpAllData = deepClone(this.allTableData.slice().sort((a, b) => {
          if (order == 'asc') {
            return a[property].localeCompare(b[property]);
          } else {
            return b[property].localeCompare(a[property]);
          }
        }));
        const sortedData = paging(this.tablePage.currentPage, this.tablePage.pageSize, tmpAllData).data;
        return sortedData;
      },
      // 获取短信账号列表
      async GetCustNoList() {
        const list = await getCustNoList()
        this.customerListOptions = list
      },
    }
  }
</script>

<style scoped>

  >>> .el-dialog__wrapper {
    overflow: visible;
  }

  /* 选中行的颜色 */
  >>> .row--current {
    background-color: rgb(250, 236, 216) !important;
  }
  /* 控制搜索条件选框 */
  #searchform >>> .el-form-item__label {
    font-size: 10px !important;
  }

  #searchform >>> .el-form-item--mini.el-form-item {
    margin-bottom: 0px;
  }

  .el-form-item {
    margin-bottom: 2px;
  }
</style>
