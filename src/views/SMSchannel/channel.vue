<template>
  <div class="app-container">
    <div>
      <!--操作按钮-->
      <vxe-toolbar
        ref="xToolbar1"
        :custom="{ immediate: true }"
        :refresh="{ query: getDataFirstPage }"
        export
      >
        <template #buttons>
          <el-button type="primary" size="mini" icon="fa fa-plus" @click="add">
            新增
          </el-button>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-edit"
            @click="editInfo"
          >
            修改
          </el-button>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-eye"
            @click="batchStart"
          >
            启用
          </el-button>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-eye-slash"
            @click="batchStop"
          >
            停用
          </el-button>
          <el-button
            type="danger"
            size="mini"
            icon="fa fa-trash-o"
            :disabled="delDisable"
            :title="delTitle"
            @click="delInfo"
          >
            删除
          </el-button>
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
        ref="channelTable"
        highlight-hover-row
        :data="tableData"
        border
        stripe
        round
        auto-resize
        size="mini"
        show-overflow
        :tooltip-config="{ theme: 'light' }"
        :export-config="{
          filename: '表格导出',
          modes: ['all'],
          columnFilterMethod: (v) => v.column.property && v.column.property != 'operation',
          data: allTableData,
        }"
        row-id="chnlno"
        :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
        v-loading="loading"
        @cell-dblclick="update"
        @checkbox-change="selectChangeEvent"
        @checkbox-all="selectChangeEvent"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :key="index"
          :formatter="column.field === 'state' ? statusFormatter : null"
          v-bind="column"
        >
          <template v-slot="{ row }" v-if="column.field == 'operation'">
            <span
              v-if="
                row.inttp != 'CMPP2' &&
                row.inttp != 'CMPP3' &&
                row.inttp != 'SMGP' &&
                row.inttp != 'SGIP'
              "
            >
              <i
                title="发送测试"
                class="el-icon-upload"
                style="cursor: pointer; color: #1ab394"
                @click="viewTest(row.chnlno, row.teletp, row.chnlname)"
              ></i>
            </span>
            <span v-else>
              <i
                title="查看链路信息"
                class="fa fa-exchange"
                @click="viewLnkLst(row.chnlno, row.runnode)"
                style="cursor: pointer; color: #1ab394; margin-right: 5px"
              ></i>
              <i
                title="发送测试"
                class="el-icon-upload"
                style="cursor: pointer; color: #1ab394"
                @click="viewTest(row.chnlno, row.teletp, row.chnlname)"
              ></i>
            </span>
          </template>

          <!-- <template v-slot="{ row }"
                    v-else-if="column.field == 'state'">
            <span v-if="row.state === '启用'"
                  style="color: #1ab394">启用</span>
            <span v-else-if="row.state === '停用'"
                  style="color: #ed5666">停用</span>
          </template> -->

          <template v-slot="{ row }" v-else-if="column.field == 'state'">
            <span v-if="row.state === '0'" style="color: #1ab394">启用</span>
            <span v-else-if="row.state === '1'" style="color: #ed5666"
              >停用</span
            >
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'speed'">
            <span style="display: block; text-align: right">{{
              dtFormatQty(row.speed)
            }}</span>
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'chnllvl'">
            <span style="display: block; text-align: right">{{
              dtFormatQty(row.chnllvl)
            }}</span>
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'fchnl'">
            <!-- <span v-if="row.fchnl === '是'"
                  style="color: #1ab394">是</span>
            <span v-else
                  style="color: #f56c6c">否</span> -->
            <span v-if="row.fchnl.charAt(0) === '1'" style="color: #1ab394"
              >是</span
            >
            <span v-else style="color: #f56c6c">否</span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'runnode'">
            <span v-if="row.runnode == '*'">All</span>
            <span v-else>{{ row.runnode }}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <!-- 表格分页器 -->
      <vxe-pager
        v-show="tablePage.totalResult > 0"
        size="mini"
        :layouts="['Sizes', 'Total']"
        :current-page.sync="tablePage.currentPage"
        :page-size.sync="tablePage.pageSize"
        :total="tablePage.totalResult"
        @page-change="handlePageChange"
        style="float: left"
      >
      </vxe-pager>

      <vxe-pager
        v-show="tablePage.totalResult > 0"
        size="mini"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        :current-page.sync="tablePage.currentPage"
        :page-size.sync="tablePage.pageSize"
        :total="tablePage.totalResult"
        @page-change="handlePageChange"
      >
      </vxe-pager>
    </div>

    <channel-add-or-update-dialog
      ref="channelAddOrUpdateDialog"
      :visible.sync="addroupdateDialog"
      :id="dialogId"
      @get-data="getDataFirstPage"
    />

    <channel-view-test-dialog
      ref="channelViewTestDialog"
      :visible.sync="viewTestDialog"
      :chnlno="testChnlno"
      :chnlname="testChnlname"
      :teletp="testTeletp"
    />

    <channel-view-lnk-lst-dialog
      ref="channelViewLnkLstDialog"
      :visible.sync="viewLnkLstDialog"
      :lnklstChnl="lnklstChnl"
      :node="runnode"
    />
  </div>
</template>

<script>
import {
  chnlStart,
  chnlStop,
  getlist,
  delinfo,
} from "@/api/SMSchannel/channel";
import { deepClone, paging } from "@/utils";
import ChannelAddOrUpdateDialog from "@/views/SMSchannel/components/channelAddorupdateDialog";
import ChannelViewTestDialog from "@/views/SMSchannel/components/channelViewTestDialog";
import ChannelViewLnkLstDialog from "@/views/SMSchannel/components/channelViewLnkLstDialog";
import { paramsToFormData } from "@/utils/tools";
import XEUtils from "xe-utils";

export default {
  name: "Channel",
  components: {
    ChannelAddOrUpdateDialog,
    ChannelViewTestDialog,
    ChannelViewLnkLstDialog,
  },
  computed: {
    // 删除按钮是否不能使用
    delDisable() {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    // 删除按钮的title
    delTitle() {
      let data = this.selectData;
      if (data.length == 0) {
        return "请选择通道！";
      }
      return "删除选中的通道";
    },
  },
  data() {
    return {
      // 表格相关
      tablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      },
      allTableData: [],
      tableData: [],
      selectData: [],
      tableColumnList: [
        { type: "checkbox", width: 40 },
        { field: "operation", title: "操作", width: 60, align: "center" },
        { field: "chnlno", title: "通道号", "min-width": 80, sortable: true },
        {
          field: "chnlname",
          title: "通道名称",
          "min-width": 130,
          sortable: true,
        },
        {
          field: "runnode",
          title: "节点设备",
          "min-width": 100,
          sortable: true,
        },
        { field: "inttp", title: "接口类型", "min-width": 90, sortable: true },
        {
          field: "iserviceno",
          title: "接入码",
          "min-width": 80,
          sortable: true,
        },
        { field: "speed", title: "流速(S)", "min-width": 80, sortable: true },
        { field: "chnllvl", title: "等级", sortable: true, "min-width": 80 },
        {
          field: "fchnl",
          title: "平台扩展",
          "min-width": 90,
          sortable: true,
          type: "html",
        },
        {
          field: "state",
          title: "状态",
          "min-width": 80,
          sortable: true,
          type: "html",
          align: "center",
        },
        { field: "remark", title: "备注", "min-width": 70, sortable: false },
        {
          field: "lasttime",
          title: "最后更新时间",
          "min-width": 140,
          sortable: true,
        },
      ],
      loading: false,
      dialogId: "",
      addroupdateDialog: false,
      viewTestDialog: false,
      testChnlno: "",
      testChnlname: "",
      testTeletp: "",
      viewLnkLstDialog: false,
      runnode: '',
      lnklstChnl: "",
      searchVal: "",
    };
  },
  async mounted() {
    await this.getData();

    if (this.$route.params.chnlno) {
      this.update({ row: this.$route.params });
    }
  },
  methods: {
    //当vxe-table组件导出时状态没翻译 add by zhy 20231107
    statusFormatter({ cellValue }) {
      if (cellValue == 0) {
        return "启用";
      } else {
        return "停用";
      }
    },
    // 搜索
    searchEvent(searchVal, currentPage = 1) {
      const filterTableData = this.$searchEvent(
        this.allTableData,
        this.$refs.channelTable.getColumns(),
        this.searchVal
      ); // 公共方法
      this.tablePage.currentPage = currentPage;
      this.tablePage.totalResult = filterTableData.length;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        filterTableData
      ).data;
      this.selectData = [];
      // this.$refs.channelTable.clearCurrentRow();
      this.$refs.channelTable.clearCheckboxRow();
    },
    dtFormatQty(num) {
      let str = num.toString();
      let reg =
        str.indexOf(".") > -1 ? /(\d)(?=(\d{3})+\.)/g : /(\d)(?=(?:\d{3})+$)/g;
      return str.replace(reg, "$1,");
    },
    // 当前行改变
    selectChangeEvent({ row }) {
      this.selectData = this.$refs.channelTable.getCheckboxRecords();
    },

    // 切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      // this.tablePage.currentPage = currentPage;
      // this.tablePage.pageSize = pageSize;
      // await this.getData();
      // this.searchEvent(this.searchVal, currentPage); // 筛选
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        this.allTableData
      ).data; //前端分页
      this.searchEvent(this.searchVal, currentPage); // 筛选
      this.selectData = [];
      this.$refs.channelTable.clearCurrentRow();
    },

    // 回到第一页搜索
    getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },

    /*弹出发送测试 */
    viewTest(chnlno, teletp, chnlname) {
      this.viewTestDialog = true;
      this.testChnlno = chnlno;
      this.testChnlname = chnlname;
      this.testTeletp = teletp;
    },

    // 查看链路消息
    viewLnkLst(chnlno, runnode) {
      this.lnklstChnl = chnlno;
      this.runnode = runnode
      this.viewLnkLstDialog = true;
    },

    // 新增
    add() {
      this.addroupdateDialog = true;
      this.dialogId = "0";
    },

    // 修改
    update({ row }) {
      this.addroupdateDialog = true;
      this.dialogId = row.chnlno;
    },

    /* 编辑信息 */
    editInfo() {
      if (this.selectData.length !== 1) {
        this.$message.error("请选择一行！");
        return;
      } else {
        this.dialogId = this.selectData[0].chnlno;
        this.addroupdateDialog = true;
      }
    },

    /* 删除 */
    delInfo() {
      let data = this.selectData;
      if (data.length !== 1) {
        this.$message.error("请选择表格中的一行数据！");
        return;
      }
      let id = data[0].chnlno;
      this.$confirm("确定要删除该条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          const formData = new FormData();
          formData.append("chnlno", id);
          delinfo(formData).then((res) => {
            if (res.rspcode === "00000") {
              this.$message.success("删除成功！");
              this.getData();
            }
          });
        })
        .catch(() => {});
    },
    // 获取表格数据
    async getData() {
      this.loading = true;
      await getlist({ isneedbak: 1 })
        .then(async (res) => {
          if (res.rspcode === "00000") {
            this.allTableData = deepClone(res.data);
            //后续需要修改可参考 add by zhy 2023
            // this.allTableData.forEach((item) => {
            //   item.state = item.state == '1' ? '停用' : '启用';
            //   item.fchnl = item.fchnl.charAt(0) == '1' ? '是' : '否';
            // });
            this.allTableData.sort((a, b) => {
              return b.lasttime.localeCompare(a.lasttime);
            });
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.tablePage.totalResult = parseInt(res.totalnum);
            // this.totalResult = parseInt(res.totalnum);
            this.searchEvent(); //筛选
            this.selectData = [];
            this.$refs.channelTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 排序
    tableSort({ order, property }) {
      return this.$tableSort(
        order,
        property,
        this.allTableData,
        this.$refs.channelTable.getColumns(),
        this.searchVal,
        this.tablePage.currentPage,
        this.tablePage.pageSize
      ); // 公共方法
    },
    /* 启用 */
    batchStart(type) {
      if (this.selectData.length <= 0) {
        this.$message.error("请选择一行！");
        return;
      }

      if (this.selectData.length > 1) {
        this.$message.error("每次只能操作一条记录！");
        return;
      }
      let params = {};
      params.chnlno = this.selectData[0].chnlno;
      chnlStart(paramsToFormData(params)).then((res) => {
        if (res.rspcode !== "00000") {
          // this.$message.error(res.rspmsg);
          return;
        }
        if (type === 0) {
          this.$message.success("停用成功");
          this.getData();
        } else {
          this.$message.success("启用成功");
          this.getData();
        }
      });
    },
    /* 停用 */
    batchStop(type) {
      if (this.selectData.length <= 0) {
        this.$message.error("请选择一行！");
        return;
      }

      if (this.selectData.length > 1) {
        this.$message.error("每次只能操作一条记录！");
        return;
      }
      let params = {};
      params.chnlno = this.selectData[0].chnlno;
      chnlStop(paramsToFormData(params)).then((res) => {
        if (res.rspcode !== "00000") {
          if (state != "0") {
            this.$message.error("停用状态不可再停用！");
            return;
          }
          // else {
          //   this.$message.error(res.rspmsg);
          // }
        }
        if (type === 0) {
          this.$message.success("启用成功");
          this.getData();
        } else {
          this.$message.success("停用成功");
          this.getData();
        }
      });
    },
  },
};
</script>

<style scoped>
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
/deep/ .el-dialog__wrapper {
  overflow: hidden;
}
</style>
