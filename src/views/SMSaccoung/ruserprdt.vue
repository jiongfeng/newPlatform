<template>
  <div class="app-container">
    <el-form id="searchform" label-width="80px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="短信账号：">
            <el-select
              v-model="listQuery.custno"
              clearable
              placeholder="请选择"
              size="mini"
              style="width: 80%"
            >
              <el-option
                v-for="item in customerListOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="产品：">
            <el-select
              v-model="listQuery.prdtid"
              clearable
              placeholder="请选择"
              size="mini"
              style="width: 80%"
            >
              <el-option
                v-for="item in prdtListOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div>
      <!--操作按钮-->
      <vxe-toolbar
        :custom="{ immediate: true }"
        export
        ref="xToolbar"
        :refresh="{ query: getDataFirstPage }"
      >
        <template v-slot:buttons>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-search"
            @click="getData('0')"
          >
            搜索
          </el-button>
        </template>
      </vxe-toolbar>
      <!-- 表格本体 -->
      <vxe-table
        highlight-hover-row
        size="mini"
        border
        row-id="custno"
        show-overflow
        stripe
        round
        auto-resize
        ref="xTable"
        :export-config="{}"
        empty-text="暂无数据"
        :data="tableData"
        v-loading="loading"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :key="index"
          v-bind="column"
        >
          <template v-slot="{ row }" v-if="column.field == 'Operation'">
            <span title="设为默认产品" style="cursor: pointer">
              <i
                class="el-icon-document-checked"
                style="color: #67c23a"
                @click="setDefPrdt(row)"
              ></i>
            </span>
            <span
              title="查看交易流水"
              style="cursor: pointer; margin-left: 5px"
            >
              <i
                class="el-icon-s-data"
                style="color: #67c23a"
                @click="showTradeList(row)"
              ></i>
            </span>
            <span title="预警设置" style="cursor: pointer; margin-left: 5px">
              <i
                class="el-icon-message-solid"
                style="color: #67c23a"
                @click="setUserWarn(row)"
              ></i>
            </span>
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'custno'">
            {{ custnoFormatter(row, row.custno) }}
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'prdtid'">
            {{ prdtidFormatter(row, row.prdtid) }}
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'usedcnt'">
            {{
              row.usedcnt
                .toString()
                .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")
            }}
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'crlmt'">
            <div v-html="validcntFormatter(row)">
              {{ row }}
            </div>
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'state'">
            <span v-if="row.state === '0'" style="color:#67C23A;">启用</span>
            <span v-else-if="row.state === '1'" style="color:#F56C6C;">停用</span>
            <span v-else-if="row.state === '2'" style="color:#F56C6C;">异常</span>
            <span v-else></span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager
        v-show="tablePage.totalResult > 0"
        align="left"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="tablePage.totalResult"
        :layouts="['Sizes', 'Total']"
        @page-change="handlePageChange"
        style="float: left"
      >
      </vxe-pager>
      <vxe-pager
        v-show="tablePage.totalResult > 0"
        align="right"
        size="mini"
        background
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="tablePage.totalResult"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange"
      >
      </vxe-pager>
    </div>

    <ruserprdt-warn-dialog
      ref="ruserprdtWarnDialog"
      :visible.sync="warnDialogVisible"
      :linedata="linedata"
    />

    <ruserprd-trade-dialog
      ref="ruserprdtWarnDialog"
      :visible.sync="tradeDialogVisible"
      :linedata="linedata"
    />
  </div>
</template>

<script>
import RuserprdtWarnDialog from "@/views/SMSaccoung/components/ruserprdtWarnDialog";
import RuserprdTradeDialog from "@/views/SMSaccoung/components/ruserprdTradeDialog";
import { getCustLst, getPrdtIdLst, getRUserPrdtLst } from "@/api/commonApi";
import { getdefprdt, setdefprdt } from "@/api/SMSaccoung/ruserprdt";
import { deepClone, paging } from "@/utils";

export default {
  name: "ruserprdt",
  components: {
    RuserprdtWarnDialog,
    RuserprdTradeDialog,
  },
  data() {
    return {
      // 表格相关
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      allTableData: [],
      tableData: [],
      tableColumnList: [
        {
          field: "Operation",
          title: "操作",
          width: 80,
          type: "html",
          align: "center",
        },
        {
          field: "custno",
          title: "短信账号",
          sortable: true,
          "min-width": 150,
        },
        { field: "prdtid", title: "产品", sortable: true, "min-width": 130 },
        {
          field: "usedcnt",
          title: "已用条数",
          sortable: true,
          "min-width": 90,
        },
        {
          field: "crlmt",
          title: "待结算条数",
          sortable: true,
          "min-width": 100,
        },
        {
          field: "validcnt",
          title: "剩余条数",
          sortable: true,
          "min-width": 90,
        },
        { field: "state", title: "状态", sortable: true, "min-width": 70 },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          "min-width": 140,
        },
        { field: "remark", title: "备注", sortable: true, "min-width": 80 },
      ],
      loading: false,

      listQuery: {
        // order: "desc",
        // sort: "lasttime",
        custno: "",
        prdtid: "",
      },
      customerListOptions: [],
      prdtListOptions: [],
      formModel: {
        custno: "",
        prdtid: "",
      },

      // 预警设置
      warnDialogVisible: false,
      linedata: {},

      // 交易流水
      tradeDialogVisible: false,
      tradeDetail: false,
    };
  },
  async mounted() {
    await this.getData();
    await this.GetCustLst();
    await this.GetPrdtIdLst();
  },
  methods: {
    // 切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 回到第一页搜索
    getDataFirstPage() {
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 短信账号格式化
    custnoFormatter(row, value) {
      for (let i = 0; i < this.customerListOptions.length; i++) {
        if (this.customerListOptions[i].value === value) {
          return this.customerListOptions[i].label;
        }
      }
      return value;
    },
    // 产品格式化
    prdtidFormatter(row, value) {
      for (let i = 0; i < this.prdtListOptions.length; i++) {
        if (this.prdtListOptions[i].value === value) {
          return this.prdtListOptions[i].label;
        }
      }
      return "";
    },
    // 剩余条数格式化
    validcntFormatter(item) {
      let that = this;
      let feestyle = "1";
      for (let i = 0; i < that.customerListOptions.length; i++) {
        if (item.custno == that.customerListOptions[i].value) {
          feestyle = that.customerListOptions[i].feestyle;
          break;
        }
      }
      if (feestyle == "1") {
        // 预付费
        return (
          "<span style='display:block;text-align:right;'>" +
          item.validcnt
            .toString()
            .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") +
          "</span>"
        );
      } else {
        // 后付费
        return "<span style='display:block;text-align:right;'>后付费</span>";
      }
    },

    // 设置为默认产品
    async setDefPrdt(row) {
      const formData = new FormData();
      formData.append("custno", row.custno);
      const res = await getdefprdt(formData);

      this.$confirm(
        "您的默认产品是" +
          res.defprdt +
          "，确认将" +
          row.prdtid +
          "设置为默认产品吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      ).then(() => {
        const formData = new FormData();
        formData.append("custno", row.custno);
        formData.append("prdtid", row.prdtid);
        setdefprdt(formData).then((res) => {
          if (res.rspcode === "00000") {
            this.$message.success("操作成功");
          }
        });
      });
    },
    // 查看交易流水
    showTradeList(row) {
      this.linedata = row;
      this.tradeDialogVisible = true;
    },

    // 设置预警值
    setUserWarn(row) {
      this.linedata = row;
      this.warnDialogVisible = true;
    },

    // 获取表格数据
    async getData(flag) {
      this.loading = true;
      if (flag == "0") {
        this.tablePage.currentPage = 1;
      }
      // 拼查询条件
      let params = {};
      if (this.listQuery.custno) params.custno = this.listQuery.custno;
      if (this.listQuery.prdtid) params.prdtid = this.listQuery.prdtid;
      await getRUserPrdtLst(params, "get")
        .then(async (res) => {
          if (res.rspcode == "00000") {
            this.allTableData = deepClone(res.data);
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.tablePage.totalResult = parseInt(res.totalnum);
            await this.$refs.xTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 排序
    tableSort({ order, property }) {
      const tmpAllData = deepClone(
        this.allTableData.slice().sort((a, b) => {
          if (order == "asc") {
            return a[property].localeCompare(b[property]);
          } else {
            return b[property].localeCompare(a[property]);
          }
        })
      );
      const sortedData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        tmpAllData
      ).data;
      return sortedData;
    },
    /* 获取客户列表 */
    async GetCustLst() {
      let that = this;
      const rsp = await getCustLst();
      let data = rsp.data;
      for (let i = 0; i < data.length; i++) {
        that.customerListOptions.push({
          value: data[i].custno,
          label: data[i].custno + "-" + data[i].custname,
          feestyle: data[i].feestyle,
        });
      }
    },
    // 获取产品数据
    async GetPrdtIdLst() {
      let that = this;
      const rsp = await getPrdtIdLst();
      let data = rsp.data;
      for (let i = 0; i < data.length; i++) {
        that.prdtListOptions.push({
          value: data[i].prdtid,
          label: data[i].prdtid + "-" + data[i].prdtname,
        });
      }
    },
  },
};
</script>

<style scoped>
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
/deep/ .el-input.is-disabled .el-input__inner {
  color: #333333;
}

>>> .el-dialog__wrapper {
  overflow: visible;
}
</style>
