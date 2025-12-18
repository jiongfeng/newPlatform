<template>
  <div class="app-container">
    <vxe-toolbar
      :custom="{ immediate: true }"
      ref="xToolbar"
      :refresh="{ query: GetBtplprmList }"
    >
      <template v-slot:buttons>
        <el-button
          style="display: inline-block"
          type="primary"
          size="mini"
          icon="fa fa-plus"
          @click="AddInfo"
        >
          新增
        </el-button>
        <el-button
          style="display: inline-block"
          type="primary"
          size="mini"
          icon="fa fa-edit"
          @click="UpdateInfo"
        >
          修改
        </el-button>
        <el-button
          style="display: inline-block"
          type="primary"
          size="mini"
          icon="fa fa-eye"
          @click="batchStartOrStop(0)"
        >
          启用
        </el-button>
        <el-button
          style="display: inline-block"
          type="primary"
          size="mini"
          icon="fa fa-eye-slash"
          @click="batchStartOrStop(1)"
        >
          停用
        </el-button>
        <el-button
          style="display: inline-block"
          type="danger"
          size="mini"
          icon="fa fa-trash-o"
          :disabled="delDisable"
          @click="DeleteInofo"
        >
          删除
        </el-button>
        <div style="float: right">
          <el-input
            v-model="searchVal"
            size="mini"
            @input="searchEvent"
            style="display: inline-block; width: 200px; margin-right: 10px"
          >
            <i slot="prefix" class="el-input__icon el-icon-search"></i>
          </el-input>
        </div>
      </template>
    </vxe-toolbar>
    <vxe-table
      highlight-hover-row
      size="mini"
      border
      row-key
      row-id="id"
      show-overflow
      stripe
      round
      auto-resize
      ref="xTable"
      :export-config="{}"
      :column-config="{ resizable: true }"
      :tooltip-config="{ theme: 'light' }"
      :sort-config="{
        defaultSort: { field: 'lasttime', order: 'desc' },
        trigger: 'cell',
        sortMethod: tableSort,
      }"
      empty-text="暂无数据"
      :data="tableData"
      v-loading="loading"
      @cell-dblclick="cellDBLClickEvent"
      @checkbox-change="selectChangeEvent"
      @checkbox-all="selectChangeEvent"
    >
      <vxe-table-column
        v-for="(column, index) in columnList"
        :key="index"
        v-bind="column"
      >
        <template v-slot="{ row }" v-if="column.field == 'state'">
          <span v-if="row.state == '0'" style="color: #1ab394">启用</span>
          <span v-else-if="row.state == '1'" style="color: #ed5666">停用</span>
          <span v-else-if="row.state == '2'" style="color: #ed5666">异常</span>
        </template>
      </vxe-table-column>
    </vxe-table>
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
      :current-page="tablePage.currentPage"
      :page-size="tablePage.pageSize"
      :total="totalResult"
      :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
      @page-change="handlePageChange"
    ></vxe-pager>
    <btplprmdtl-dialog
      ref="btplprmdtlDialog"
      :visible.sync="dialogVisible"
      :type="dialogtype"
      :prmid="dialogprimid"
      @get-data="GetBtplprmList"
    />
  </div>
</template>

<script>
import {
  GetBtplprmList,
  startorstop,
  delInfo,
} from "@/api/TemplateContent/btplprm";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";
import XEUtils from "xe-utils";
import btplprmdtlDialog from "./components/btplprmdtlDialog.vue";

export default {
  name: "btplprm",
  components: {
    btplprmdtlDialog,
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
  },
  data() {
    return {
      searchVal: "",
      allTableData: [],
      tableData: [],
      loading: false,
      selectData: [],
      columnList: [
        { type: "checkbox", width: 40 },
        { field: "prmcode", title: "变量代码", sortable: true, width: 120 },
        { field: "prmnm", title: "变量名称", sortable: true, width: 150 },
        { field: "prmval", title: "变量定义", sortable: true },
        { field: "prmdtl", title: "示例数据", sortable: true },
        {
          field: "state",
          title: "状态",
          sortable: true,
          width: 70,
        },
        { field: "remark", title: "备注" },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          width: 150,
        },
      ],
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      dialogVisible: false,
      dialogtype: "",
      dialogprimid: "",
    };
  },
  async mounted() {
    await this.GetBtplprmList();
  },
  methods: {
    //获取列表
    async GetBtplprmList() {
      this.loading = true;
      this.searchVal = "";
      let params = {};
      params.pagesize = this.tablePage.pageSize;
      params.pageno = this.tablePage.currentPage;
      const res = await GetBtplprmList(params);
      if (res.rspcode == "00000") {
        this.allTableData = deepClone(res.data);
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data;
        this.totalResult = parseInt(res.totalnum);
        this.selectData = [];
      }
      this.loading = false;
    },
    //批量启用或停用
    async batchStartOrStop(status) {
      if (this.selectData.length <= 0) {
        this.$message.error("请至少选择一行！");
        return;
      }
      let ids = "";
      let stat = "";
      for (let i = 0; i < this.selectData.length; i++) {
        ids += this.selectData[i].id + ",";
        stat += this.selectData[i].state;
      }
      if (stat.split("0").length - 1 > 0 && stat.split("1").length - 1 > 0) {
        this.$message.error("请选择状态相同的记录！");
        return;
      }
      ids = ids.substr(0, ids.length - 1);
      let params = {};
      params.prmids = ids;
      params.state = status;
      const res = await startorstop(paramsToFormData(params));
      if (res.rspcode !== "00000") {
        // this.$message.error(res.rspmsg);
        return;
      }
      if (status === 0) {
        this.$message.success("启用成功");
      } else {
        this.$message.success("停用成功");
      }
      this.selectData = [];
      this.GetBtplprmList();
    },
    // 排序
    tableSort({ order, property }) {
      return this.$tableSort(
        order,
        property,
        this.allTableData,
        this.$refs.xTable.getColumns(),
        this.searchVal,
        this.tablePage.currentPage,
        this.tablePage.pageSize
      ); // 公共方法
    },
    //删除
    async DeleteInofo() {
      if (this.selectData.length <= 0) {
        this.$message.error("请至少选择一行！");
        return;
      }
      let ids = "";
      for (let i = 0; i < this.selectData.length; i++) {
        ids += this.selectData[i].id + ",";
      }
      this.$confirm(
        "确认要删除这" + this.selectData.length + "条记录吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(async () => {
          let params = {};
          params.prmids = ids;
          params.state = "2";
          const res = await delInfo(paramsToFormData(params));
          if (res.rspcode === "00000") {
            this.$message.success("删除成功");
            this.GetBtplprmList();
            this.selectData = [];
          } else {
            this.$message.error("删除失败，请重试");
          }
        })
        .catch(() => {});
    },
    //搜索事件
    async searchEvent(searchVal, currentPage = 1) {
      const filterTableData = this.$searchEvent(
        this.allTableData,
        this.$refs.xTable.getColumns(),
        this.searchVal
      ); // 公共方法
      this.tablePage.currentPage = currentPage;
      this.totalResult = filterTableData.length;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        filterTableData
      ).data;
      this.selectData = [];
      // this.$refs.xTable.clearCurrentRow();
      this.$refs.xTable.clearCheckboxRow();
    },
    //新增
    AddInfo() {
      this.dialogVisible = true;
      this.dialogtype = "add";
    },
    //修改
    async UpdateInfo() {
      if (this.selectData.length != 1) {
        this.$message.error("请选中一行");
        return;
      }
      this.dialogVisible = true;
      this.dialogtype = "update";
      this.dialogprimid = this.selectData[0].id;
    },
    //双击弹窗
    cellDBLClickEvent({ row }) {
      this.dialogVisible = true;
      this.dialogtype = "update";
      this.dialogprimid = row.id;
    },
    //checkbox 选单事件
    selectChangeEvent() {
      this.selectData = this.$refs.xTable.getCheckboxRecords();
    },
    //切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.GetBtplprmList();
    },
  },
};
</script>

<style scoped>
</style>
