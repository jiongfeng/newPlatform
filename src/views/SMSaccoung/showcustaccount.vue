<template>
  <div class="app-container">
    <div>
      <!--操作按钮-->
      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">

        <template v-slot:buttons>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-edit"
                     @click="showDetail('')"> 登录明细
          </el-button>

          <!-- 搜索框 -->
          <el-input v-model="searchVal"
                    size="mini"
                    @input="searchEvent"
                    style="
              display: inline-block;
              width: 200px;
              float: right;
              margin-right: 10px;
            ">
            <i slot="prefix"
               class="el-input__icon el-icon-search"></i>
          </el-input>
        </template>
      </vxe-toolbar>

      <!-- 表格本体 -->
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 show-overflow
                 stripe
                 row-id="RemoteIp"
                 round
                 auto-resize
                 ref="showCustAccountTable"
                 highlight-current-row
                 @current-change="selectChangeEvent"
                 :export-config="{}"
                 empty-text="暂无数据"
                 :data="tableData"
                 v-loading="loading">
        <vxe-table-column v-for="(column,index) in tableColumnList"
                          :key="index"
                          v-bind="column">

          <!-- 表格中需要塞入dom的列 -->
          <template v-slot="{row}"
                    v-if="column.field == 'CustNo'">
            <span style="display: inline-block"
                  v-html="CustNoFormatter(row.CustNo)"></span>
            <i class='fa fa-exchange'
               title="登录明细"
               style='color: green;font-size: 20px;float: right;cursor: pointer'
               @click="showDetail(row.CustNo)"></i>
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'LastTime'">
            {{LastTimeFormatter(row, row.LastTime)}}
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'RemoteIp'">
            {{RemoteIpFormatter(row, row.RemoteIp)}}
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'Operation'">
            <el-button type="primary"
                       icon="el-icon-document-checked"
                       size="mini"
                       @click="chkCustLnk(row)">检查
            </el-button>
            <el-button icon="el-icon-s-release"
                       size="mini"
                       @click="closeCustLnk(row)">断开</el-button>
          </template>
        </vxe-table-column>
      </vxe-table>

      <!-- 表格分页器 -->
      <vxe-pager v-show="tablePage.totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager v-show="tablePage.totalResult > 0"
                 size="mini"
                 background
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </div>

    <show-cust-account-dialog ref="ShowCustAccountDialog"
                              :visible.sync="detailDialog"
                              :id="detailno" />
  </div>
</template>

<script>
import { callFunc } from "@/api/commonApi";
import { getCustNoList } from "@/utils/commonRequests";
import { adjustsmscount } from "@/api/SMSaccoung/showChnlAccount";
import ShowCustAccountDialog from "@/views/SMSaccoung/components/showcustaccountDialog";
import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";

export default {
  name: "showCustAccount",
  components: {
    ShowCustAccountDialog,
  },
  data () {
    return {
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0
      },
      allTableData: [],
      selectData: [],
      tableData: [],
      tableColumnList: [
        { field: 'CustNo', title: '短信账号', sortable: true, 'min-width': 90 },
        { field: 'EngSvr', title: '接入协议', sortable: true, 'min-width': 90 },
        { field: 'LastTime', title: '最近登录时间', sortable: true, 'min-width': 160 },
        { field: 'LogCnt', title: '链路编号', sortable: true, 'min-width': 90 },
        { field: 'RemoteIp', title: 'IP端口', sortable: true, 'min-width': 140 },
        { field: 'Operation', title: '操作', sortable: true, width: 190, type: 'html', align: 'center' },
      ],
      customerListOptions: [],
      loading: false,

      searchVal: "",

      detailDialog: false,
      detailno: ''
    }
  },
  async mounted () {
    await this.getData()
    await this.GetCustNoList()
  },
  methods: {
    //搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        // const filterRE = /filterName/gi;
        const searchProps = [
          "EngSvr",
          "CustNo",
          "LogCnt",
          "RemoteIp",
        ];
        let filterTableData = this.allTableData.filter((item) =>
          searchProps.some(
            (key) =>
              XEUtils.toValueString(item[key])
                .toLowerCase()
                .indexOf(filterName) > -1
          )
        );
        this.tablePage.currentPage = currentPage;
        this.tablePage.totalResult = filterTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          filterTableData
        ).data;
      } else {
        this.tablePage.currentPage = currentPage;
        this.tablePage.totalResult = this.allTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
      }
    },

    // 短信账号格式化
    CustNoFormatter (item) {
      for (let i = 0; i < this.customerListOptions.length; i++) {
        if (this.customerListOptions[i].value === item) {
          return "<a style='color: #337ab7' title='" + this.customerListOptions[i].label + "'>" + item + "</a>";
        }
      }
      return item;
    },
    // 最近登录时间格式化
    LastTimeFormatter (row, cellValue) {
      if (cellValue) {
        return cellValue.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3 $4:$5:$6.$7");
      }
      return cellValue;
    },
    // IP端口格式化
    RemoteIpFormatter (row, cellValue) {
      cellValue = cellValue.replace(/\n/g, "");
      if (cellValue.length > 21) {
        return cellValue.substring(0, 30) + "..." //  + '&nbsp;&nbsp;&nbsp;<a data-html="true"style="cursor:pointer;" onclick="showMore(this,\'' + value + '\')"><i class="ace-icon fa fa-angle-double-right"></i></a>';
      } else {
        return cellValue;
      }
    },
    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectData = [row];
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        this.allTableData
      ).data; // 前端分页

      this.searchEvent(this.searchVal, currentPage); // 筛选

      this.selectData = [];
      this.$refs.showCustAccountTable.clearCurrentRow();
      // await this.getData();
    },
    // 检查
    async chkCustLnk (row) {
      const res = await adjustsmscount({
        TrxCode: 'chkCustLnk',
        EngSvr: row.EngSvr,
        CustNo: row.CustNo,
        IpPort: row.RemoteIp,
        timestamp: new Date().getTime().toString(),
      })
      if (res.rspcode === '00000') {
        if (res._hostcode == "000000") {
          this.$message.success('已向节点:' + row.EngSvr + ' 发送' + row.CustNo + '的核对命令')
          setTimeout(function () {
          }, 5 * 1000);//延迟5000毫米
        }
        // else {
        //   this.$message.error(res._errmsg)
        // }
      }
    },
    // 中断
    async closeCustLnk (row) {
      const res = await adjustsmscount({
        TrxCode: 'closeCustLnk',
        EngSvr: row.EngSvr,
        CustNo: row.CustNo,
        RemoteStr: row.RemoteIp,
        timestamp: new Date().getTime().toString()
      })

      if (res.rspcode === "00000") {
        if (res.HostCode == "000000") {
          this.$message.success('已向节点:' + row.EngSvr + ' 发送关闭' + row.CustNo + '的IP端口' + row.RemoteIp + '的命令')
        }
        //  else {
        //   this.$message.error(res.HostMsg)
        // }
      }
    },
    // 显示明细弹框
    showDetail (custno) {
      this.detailDialog = true
      this.detailno = custno
    },
    // 获取短信账号
    async GetCustNoList () {
      const list = await getCustNoList()
      this.customerListOptions = list
    },
    // 回到第一页搜索
    getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 获取表格数据
    async getData () {
      this.loading = true
      await callFunc({
        TrxCode: 'getCustAcct',
        pageno: 9999,
        pagesize: 0,
      })
        .then(async res => {
          if (res.rspcode === "00000") {
            this.allTableData = deepClone(res.Ds1);
            this.allTableData.sort((a, b) => {
              return b.LastTime.localeCompare(a.LastTime);
            });
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.tablePage.totalResult = res.Ds1.length

            this.searchEvent(); // 筛选

            this.selectData = [];
            this.$refs.showCustAccountTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch(err => {
          this.loading = false
        })
    },
    // 排序
    tableSort ({ order, property }) {
      const tmpAllData = deepClone(this.tableData.slice().sort((a, b) => {
        if (order == 'asc') {
          return a[property].localeCompare(b[property]);
        } else {
          return b[property].localeCompare(a[property]);
        }
      }));
      const sortedData = paging(this.tablePage.currentPage, this.tablePage.pageSize, tmpAllData).data;
      return sortedData;
    },
  }
}
</script>

<style scoped>
>>> .el-dialog__wrapper {
  overflow: visible;
}
</style>
