<template>
  <div>
    <el-dialog
      :title="tradeTitle"
      :visible="visible"
      custom-class="trade-dialog"
      @close="close"
      top="5vh"
    >
      <div>
        <span>交易日期：</span>
        <el-date-picker
          size="mini"
          :clearable="false"
          v-model="daterange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :picker-options="showModel.pickerOptions"
        >
        </el-date-picker>
      </div>
      <div>
        <!--操作按钮-->
        <vxe-toolbar
          :custom="{ immediate: true }"
          export
          ref="xToolbar"
          :refresh="{ query: getData }"
        >
          <template v-slot:buttons>
            <el-button
              type="primary"
              size="mini"
              icon="fa fa-search"
              @click="getData"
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
          row-id="orderno"
          show-overflow
          stripe
          round
          auto-resize
          ref="xTable"
          :export-config="{}"
          empty-text="暂无数据"
          max-height="400px"
          :data="tableData"
          @cell-dblclick="showTradeDetail"
          v-loading="loading"
        >
          <vxe-table-column
            v-for="(column, index) in tableColumnList"
            :key="index"
            v-bind="column"
          >
            <template v-slot="{ row }" v-if="column.field == 'mti'">
              <span v-if="row.mti === 'BUY'" style="color: #67c23a">购买</span>
              <span v-else-if="row.mti === 'ADJ'" style="color: #6666ff"
                >额度调整</span
              >
              <span v-else-if="row.mti === 'RVS'" style="color: #f56c6c"
                >购买反冲</span
              >
              <span v-else></span>
            </template>

            <template v-slot="{ row }" v-else-if="column.field == 'smscnt'">
              {{
                row.smscnt
                  .toString()
                  .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")
              }}
            </template>

            <template v-slot="{ row }" v-else-if="column.field == 'trxamt'">
              {{
                row.trxamt
                  .toString()
                  .replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,")
              }}
            </template>

            <template v-slot="{ row }" v-else-if="column.field == 'state'">
              <span v-if="row.state === '0'" style="color: #f56c6c"
                >未处理</span
              >
              <span v-else-if="row.state === '1'" style="color: #67c23a"
                >已处理</span
              >
              <span v-else-if="row.state === '2'" style="color: #909399"
                >已撤销</span
              >
              <span v-else-if="row.state === '3'" style="color: #409eff"
                >已冲正</span
              >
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
    </el-dialog>

    <reserprd-trade-detail-dialog
      ref="customerDialog"
      :visible.sync="tradeDetail"
      :linedata="detailLineData"
    />
  </div>
</template>

<script>
import { getTradeLst } from "@/api/SMSaccoung/ruserprdt";
import ReserprdTradeDetailDialog from "@/views/SMSaccoung/components/reserprdTradeDetailDialog";
import { deepClone, paging } from "@/utils";

export default {
  name: "ruserprd-trade-dialog",
  props: ["visible", "linedata"],
  components: {
    ReserprdTradeDetailDialog,
  },
  watch: {
    async visible(value, oldValue) {
      this.tradeTitle = "交易流水（短信账号：" + this.linedata.custno + "）";
      this.tradeQuery.custno = this.linedata.custno;
      await this.getData();
    },
  },
  data() {
    return {
      tradeTitle: "",
      daterange: [new Date().setMonth(new Date().getMonth() - 1), new Date()],
      tradeQuery: {
        custno: "",
        bgdate: "",
        eddate: "",
      },

      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      allTableData: [],
      tableData: [],
      tableColumnList: [
        {
          field: "trxdate",
          title: "交易日期",
          sortable: true,
          "min-width": 90,
        },
        { field: "orderno", title: "流水号", "min-width": 200 },
        { field: "mti", title: "交易类型", "min-width": 70 },
        { field: "prdtid", title: "产品", "min-width": 70 },
        { field: "smscnt", title: "条数", "min-width": 60 },
        { field: "trxamt", title: "交易金额", "min-width": 70 },
        { field: "state", title: "状态", "min-width": 60 },
        { field: "remark", title: "备注", "min-width": 50 },
      ],
      loading: false,

      showModel: {
        pickerOptions: {
          // 日期选择范围控制
          disabledDate(time) {
            return time.getTime() > Date.now()
          },
        }
      },

      tradeDetail: false,
      detailLineData: {},
    };
  },
  methods: {
    /* 关闭弹窗事件 */
    close() {
      this.$emit("update:visible", false);
    },
    // 切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 交易流水详情
    async showTradeDetail({ row }) {
      this.tradeDetail = true;
      this.detailLineData = row;
    },
    // 获取表格数据
    async getData() {
      this.loading = true;
      this.tradeQuery.bgdate = new Date(this.daterange[0]).format("Y-m-d");
      this.tradeQuery.eddate = new Date(this.daterange[1]).format("Y-m-d");
      await getTradeLst(this.tradeQuery)
        .then(async (res) => {
          this.allTableData = deepClone(res.data);
          this.tableData = paging(
            this.tablePage.currentPage,
            this.tablePage.pageSize,
            this.allTableData
          ).data; // 前端分页
          this.tablePage.totalResult = parseInt(res.totalnum);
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
  },
};
</script>

<style>
@media screen and (min-width: 1201px) {
  .trade-dialog {
    width: 70%;
  }
}
@media screen and (max-width: 1300px) {
  .trade-dialog {
    top: -10%;
    width: 75%;
  }
}
@media screen and (max-width: 1100px) {
  .trade-dialog {
    top: -10%;
    width: 80%;
  }
}
</style>
