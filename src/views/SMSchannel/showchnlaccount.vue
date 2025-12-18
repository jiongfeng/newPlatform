<template>
  <div class="app-container">
    <div>
      <!--操作按钮-->
      <vxe-toolbar
        :custom="{ immediate: true }"
        ref="xToolbar"
        :refresh="{ query: getDataFirstPage }"
      >
        <template v-slot:buttons>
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
        ref="showChnlAccountTable"
        size="mini"
        border
        stripe
        round
        auto-resize
        show-overflow
        row-id="id"
        :export-config="{}"
        :tooltip-config="{ theme: 'light' }"
        :sort-config="{
          trigger: 'cell',
        }"
        empty-text="暂无数据"
        :data="tableData"
        v-loading="loading"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :key="index"
          :formatter="column.field === 'Status' ? statusFormatter : null"
          v-bind="column"
        >
          <template v-slot="{ row }" v-if="column.field == 'Status'">
            <span v-if="row.Status === '0'" style="color: #e6a23c">初始化</span>
            <span v-else-if="row.Status === '1'" style="color: #67c23a"
              >建立连接</span
            >
            <span v-else-if="row.Status === '2'" style="color: #67c23a"
              >登录成功</span
            >
            <span v-else>{{ row.Status }}</span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'LastTime'">
            <span>{{ formartDateTimeWithWidth(row.LastTime) }}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <!-- 表格分页器 -->
      <vxe-pager
        align="left"
        size="mini"
        v-show="tablePage.totalResult > 0"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="tablePage.totalResult"
        :layouts="['Sizes', 'Total']"
        @page-change="handlePageChange"
        style="float: left"
      >
      </vxe-pager>
      <vxe-pager
        align="right"
        size="mini"
        v-show="tablePage.totalResult > 0"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="tablePage.totalResult"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange"
      >
      </vxe-pager>
    </div>

    <div>
      <show-chnl-account-dialog
        ref="showChnlAccountDialog"
        :visible.sync="landingFlowDialog"
      />
    </div>
  </div>
</template>

<script>
import { deepClone, paging } from "@/utils";
import { callFunc, getChnlNoLst } from "@/api/commonApi";
import { compare } from "@/utils/tools";
import ShowChnlAccountDialog from "@/views/SMSchannel/components/ShowChnlAccountDialog";
import ChannelPopover from "@/components/ChannelPopover/index";
import XEUtils from "xe-utils";

export default {
  name: "ShowChnlAccount",
  components: {
    ShowChnlAccountDialog,
    ChannelPopover,
  },
  data() {
    return {
      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0,
      },
      allTableData: [],
      tableData: [],
      selectData: [],
      tableColumnList: [
        { field: "IntTp", title: "接口类型", "min-width": 90, sortable: true },
        {
          field: "ChnlNo",
          title: "通道号",
          "min-width": 80,
          sortable: true,
          type: "html",
        },
        { field: "IUser", title: "账号", "min-width": 80, sortable: true },
        { field: "IPass", title: "密码", "min-width": 100, sortable: true },
        { field: "SockID", title: "SockID", "min-width": 80, sortable: true },
        {
          field: "RemoteIp",
          title: "上游IP端口",
          "min-width": 130,
          sortable: true,
        },
        {
          field: "ConnStr",
          title: "平台IP端口",
          "min-width": 130,
          sortable: true,
        },
        {
          field: "LastTime",
          title: "登录时间",
          "min-width": 140,
          sortable: true,
        },
        {
          field: "Status",
          title: "状态",
          "min-width": 90,
          sortable: true,
          type: "html",
          align: "center",
        },
      ],
      channelListOptions: [],
      loading: false,
      searchVal: "",

      landingFlowDialog: false, // 登录流水弹框
    };
  },
  async mounted() {
    await this.getData();
    await this.GetChnlNoLst();
  },
  methods: {
    //当vxe-table组件导出时状态没翻译 add by zhy 20231107
    statusFormatter({ cellValue }) {
      if (cellValue == 0) {
        return "初始化";
      } else if (cellValue == 1) {
        return "建立连接";
      } else if (cellValue == 2) {
        return "登录成功";
      }
    },
    // 搜索
    searchEvent(searchVal, currentPage = 1) {
      const filterTableData = this.$searchEvent(
        this.allTableData,
        this.$refs.showChnlAccountTable.getColumns(),
        this.searchVal
      ); // 公共方法
      this.tablePage.currentPage = currentPage;
      this.tablePage.totalResult = filterTableData.length;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        filterTableData
      ).data;
    },
    // 切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      // await this.getData();
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        this.allTableData
      ).data; // 前端分页

      this.searchEvent(this.searchVal, currentPage); // 筛选

      this.selectData = [];
      this.$refs.showChnlAccountTable.clearCurrentRow();
    },
    // 通道登录流水
    showLoadStream() {
      this.landingFlowDialog = true;
    },
    // 获取通道列表
    async GetChnlNoLst() {
      let list = [];
      const res = await getChnlNoLst();
      if (res.rspcode === "00000") {
        for (let i = 0; i < res.data.length; i++) {
          list.push({
            value: res.data[i].chnlno,
            label: res.data[i].chnlno + "-" + res.data[i].chnlname,
            servno: res.data[i].servno,
          });
        }
        list.sort(compare);
        this.channelListOptions = list;
      }
    },
    // 获取表格数据
    async getData() {
      this.loading = true;
      callFunc({ TrxCode: "getChnlAcct" })
        .then(async (res) => {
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
            this.tablePage.totalResult = parseInt(res.TtlCnt);

            this.searchEvent(); // 筛选

            this.selectData = [];
            this.$refs.showChnlAccountTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 回到第一页搜索
    getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 排序
    tableSort({ order, property }) {
      return this.$tableSort(
        order,
        property,
        this.allTableData,
        this.$refs.showChnlAccountTable.getColumns(),
        this.searchVal,
        this.tablePage.currentPage,
        this.tablePage.pageSize
      ); // 公共方法
    },
    /* 格式化时间 */
    formartDateTimeWithWidth(data) {
      if (data) {
        data = data.replace(
          /^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/,
          "$2-$3 $4:$5:$6"
        );
        return data;
      }
      return data;
    },
  },
};
</script>

<style>
.el-dialog__wrapper {
  overflow: visible;
}
</style>
