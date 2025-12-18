<template>
  <div class="app-container">
    <div>
      <!--操作按钮-->
      <vxe-toolbar
        :custom="{ immediate: true }"
        export
        ref="xToolbar"
        :refresh="{ query: getDataFirstPage }"
      >
        <template v-slot:buttons>
          <el-dropdown @command="selectPrmtp">
            <el-button
              type="primary"
              size="mini"
              icon="fa fa-filter"
              style="margin-right: 10px"
            >
              筛选
              <i class="el-icon-caret-bottom"></i>
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                v-for="(item, index) in showModel.prmTpList"
                :key="index"
                :command="item.value"
                >{{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>

          <el-button
            type="primary"
            size="mini"
            icon="fa fa-gg-circle"
            @click="recharge"
          >
            充值
          </el-button>

          <!-- 搜索框 -->
          <el-input
            v-model="searchVal"
            size="mini"
            @input="searchEvent"
            style="
              display: inline-block;
              width: 200px;
              float: right;
              margin-right: 10px;
            "
          >
            <i slot="prefix" class="el-input__icon el-icon-search"></i>
          </el-input>
        </template>
      </vxe-toolbar>

      <!-- 表格本体 -->
      <vxe-table
        highlight-hover-row
        size="mini"
        border
        row-key
        show-overflow
        stripe
        round
        auto-resize
        ref="agentPaymentTable"
        :row-id="rowId"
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
          <!-- 表格中需要塞入dom的列 -->
          <template v-slot="{ row }" v-if="column.field == 'operation'">
            <div class="confirmed" v-if="row.paychnl == 'offline'">
              <div
                v-if="row.status === '0' && entpid != row.entpno"
                style="display: inline-block"
              >
                <span
                  title="线下转入审核"
                  style="cursor: pointer; margin-right: 5px"
                  ><i
                    class="el-icon-bank-card"
                    @click="approvePayBank(row)"
                    style="color: green; font-size: 18px"
                  ></i
                ></span>
                <span title="线下转入驳回" style="cursor: pointer"
                  ><i
                    class="el-icon-refresh-left"
                    @click="rejectPayBank(row)"
                    style="color: green; font-size: 18px"
                  ></i
                ></span>
              </div>
              <div style="display: inline-block">
                <span
                  title="查看转账凭证"
                  style="cursor: pointer; margin-left: 5px"
                  ><i
                    class="el-icon-picture"
                    @click="showVouchpath(row)"
                    style="color: green; font-size: 18px"
                  ></i
                ></span>
              </div>
            </div>
            <div v-else><span></span></div>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'paychnl'">
            <div v-if="row.paychnl === 'offline'">线下转账</div>
            <div v-else-if="row.paychnl === 'alipay'">支付宝</div>
            <div v-else>{{ row.paychnl }}</div>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'payamt'">
            <span
              v-if="entpid == row.entpno"
              style="display: block; text-align: right; color: #f56c6c"
            >
              -{{ row.payamt.replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") }}
            </span>
            <span
              v-else
              style="display: block; text-align: right; color: #67c23a"
            >
              +{{ row.payamt.replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, "$1,") }}
            </span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'payername'">
            <span v-if="entpid == row.entpno">
              <i class="el-icon-s-unfold" style="color: red"></i>
              <span style="color: red">{{ row.payeename }}</span>
            </span>
            <span v-else-if="entpid !== row.entpno">
              <i class="el-icon-s-fold" style="color: green"></i>
              <span style="color: green">{{ row.payername }}</span>
            </span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'status'">
            <span v-if="row.status === '0'" style="color: #f56c6c">未确认</span>
            <span v-if="row.status === '1'" style="color: #67c23a">已确认</span>
            <span v-if="row.status === '2'" style="color: #f56c6c">已驳回</span>
            <!-- <span v-else>row.status</span> -->
          </template>
          <!-- <template v-slot="{ row }" v-else-if="column.field == 'chkuid'">
            <span v-if="row.chkuid === 'AD0001'">管理员</span>
            <span v-else-if="row.chikuid">{{row.chikuid}}</span>
          </template> -->
        </vxe-table-column>
      </vxe-table>

      <!-- 表格分页器 -->
      <vxe-pager
        v-show="totalResult > 0"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="totalResult"
        :layouts="['Sizes', 'Total']"
        @page-change="handlePageChange"
        style="float: left"
      >
      </vxe-pager>
      <vxe-pager
        v-show="totalResult > 0"
        size="mini"
        background
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="totalResult"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange"
      >
      </vxe-pager>
    </div>
    <agentpayment-dialog
      ref="agentpaymentDialog"
      @get-data="getDataFirstPage"
      :visible.sync="dialogFormVisible"
      :id="dialogId"
    />

    <approvePayBank-dialog
      ref="approvePayBankDialog"
      :row="approve.row"
      :visible.sync="approve.approvePayBankDialogVisible"
      :id="dialogId1"
      :type="this.approve.type"
      :isShow="approve.isShow"
      @get-data="getDataFirstPage"
    />
  </div>
</template>

<script>
import { getPayJnlLst, getuserinfo, rejectPayBank } from "@/api/account";
import agentpaymentDialog from "@/views/account/components/agentpaymentDialog";
import approvePayBankDialog from "@/views/account/components/approvePayBankDialog";
import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";

export default {
  name: "agentpayment",
  components: {
    agentpaymentDialog,
    approvePayBankDialog,
  },
  data() {
    return {
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
      },
      totalResult: 0, // 表格总条数
      allTableData: [], // 所有表格内容
      selectData: [], // 被选择的数组
      tableData: [], // 显示表格内容 列表顺序与实际显示顺序不同
      tableColumnList: [
        // 表头数据
        // { field: "entpno", visible: false },
        { field: "operation", title: "确认转账", align: "center" },
        { field: "paychnl", title: "支付类型", sortable: true },
        { field: "payamt", title: "金额", sortable: true },
        { field: "payername", title: "转入/转出", sortable: true },
        { field: "remark", title: "付款描述", sortable: true },
        { field: "status", title: "状态", sortable: true },
        { field: "adduser", title: "操作人", sortable: true },
        { field: "addtime", title: "操作时间", sortable: true },
        { field: "chkuser", title: "审核", sortable: true },
      ],
      rowId: "uid",
      loading: false, // 表格是否加载中
      searchVal: "",

      //下拉菜单参数
      prmtp: "",
      showModel: {
        // 表格参数内数据处理
        prmTpList: [
          { value: "", label: "全部" },
          { value: "0", label: "未确认" },
          { value: "1", label: "已确认" },
          { value: "2", label: "已驳回" },
        ],
      },

      entpid: "", //用户id

      approve: {
        row: "",
        approvePayBankDialogVisible: false,
        type: "",
        isShow: true,
      },
      dialogId: "", //传给弹框的id值
      dialogId1: "",
      dialogFormVisible: false, // 充值弹框是否显示
    };
  },
  async mounted() {
    await this.toGetUserInfo();
    await this.getData();
  },
  methods: {
    //搜索
    searchEvent(searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        // const filterRE = /filterName/gi;
        const searchProps = [
          // 'paychnl',
          "payamt",
          "remark",
          "adduid",
          // "status",
          "addtime",
          "chkuid",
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
        this.totalResult = filterTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          filterTableData
        ).data;
      } else {
        this.tablePage.currentPage = currentPage;
        this.totalResult = this.allTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
      }
    },

    //切换下拉按钮
    async selectPrmtp(command) {
      this.tablePage.currentPage = 1;
      this.prmtp = command;
      for (let i = 0; i < this.showModel.prmTpList.length; i++) {
        if (command === this.showModel.prmTpList[i].value) {
          this.radio = this.showModel.prmTpList[i].label;
          this.prmtp = this.showModel.prmTpList[i].value;
        }
      }
      this.filterAuditstate();
    },
    // 筛选
    async filterAuditstate() {
      this.loading = true;
      await getPayJnlLst({
        pageno: 1,
        pagesize: 9999,
      })
        .then(async (res) => {
          // "" - 全部, 0 - 未确认, 1 - 已确认, 2 - 已驳回
          let arr = [];
          res.list.forEach((element, index) => {
            if (this.prmtp !== "") {
              if (element.status == this.prmtp) {
                arr.push(res.list[index]);
              }
            } else {
              arr = res.list;
            }
          });
          this.tableData = arr;
          this.allTableData = deepClone(arr);
          this.totalResult = parseInt(this.tableData.length);
          this.selectData = [];
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },

    // 充值
    recharge() {
      this.dialogFormVisible = true;
    },

    // 线下转入审核弹框
    approvePayBank(row) {
      this.dialogId1 = row.orderno;
      this.approve.approvePayBankDialogVisible = true;
      this.approve.type = "save";
      this.approve.isShow = true;
    },

    // 查看转账凭证弹框
    showVouchpath(row) {
      this.dialogId1 = row.orderno;
      this.approve.approvePayBankDialogVisible = true;
      this.approve.type = "";
      this.approve.isShow = false;
    },

    // 驳回某一行的线下转入申请
    async rejectPayBank(row) {
      const confirm = await this.$confirm(
        "你确定要驳回[" +
          row.entpno +
          ",金额为" +
          row.payamt +
          "元]的线下转账申请吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      ).catch((e) => {});
      if (!confirm) return;

      const formData = new FormData();
      formData.append("entp", row.entpno);
      formData.append("payamt", row.payamt);
      formData.append("orderno", row.orderno);
      formData.append("fchk", 2);
      formData.append("adduid", "");
      const res = await rejectPayBank(formData);
      if (res.rspcode === "00000") {
        this.$message.success("驳回成功");
        this.getDataFirstPage();
      } else {
        this.$message.error("驳回失败，请重试");
      }
    },

    // 表格单选事件
    selectChangeEvent({ row }) {
      this.selectData = [row];
    },

    // 切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        this.allTableData
      ).data; //前端分页
      this.searchEvent(this.searchVal, currentPage); // 筛选

      this.selectData = [];
      this.$refs.agentPaymentTable.clearCurrentRow();
      // await this.getData();
    },

    // 回到第一页搜索
    async getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },

    // 获取表格数据
    async getData() {
      this.loading = true;
      this.toGetUserInfo();
      await getPayJnlLst({
        pageno: this.tablePage.currentPage,
        pagesize: 9999,
      })
        .then(async (res) => {
          if (res.rspcode === "00000") {
            this.allTableData = deepClone(res.list);

            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.totalResult = parseInt(res.totalnum);

            this.searchEvent(); // 筛选

            this.selectData = [];
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    async toGetUserInfo() {
      const res = await getuserinfo();
      this.entpid = res.entpid;
    },
    // 排序
    tableSort({ order, property }) {
      const tmpAllData = deepClone(
        this.tableData.slice().sort((a, b) => {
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

<style scoped>
</style>
