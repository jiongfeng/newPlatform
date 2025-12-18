<template>
  <div class="app-container">
    <el-form :model="formModel" label-width="80px"> </el-form>
    <vxe-toolbar
      :custom="{ immediate: true }"
      ref="xToolbar"
      export
      :refresh="{ query: getDataFirstPage }"
    >
      <template v-slot:buttons>
        <el-button type="primary" size="mini" icon="fa fa-plus" @click="addLst">
          新增
        </el-button>
        <el-button type="primary" size="mini" icon="fa fa-edit" @click="detail">
          详情
        </el-button>
        <el-button
          type="primary"
          size="mini"
          icon="fa fa-eye"
          @click="batchStartOrStop(0)"
        >
          启用
        </el-button>
        <el-button
          type="primary"
          size="mini"
          icon="fa fa-eye-slash"
          @click="batchStartOrStop(1)"
        >
          停用
        </el-button>
        <el-button
          type="danger"
          size="mini"
          icon="fa fa-trash-o"
          :disabled="delDisable"
          @click="delLst"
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

    <div>
      <vxe-table
        highlight-hover-row
        size="mini"
        border
        row-key
        show-overflow
        stripe
        round
        auto-resize
        ref="xTable"
        row-id="id"
        max-height="450px"
        :column-config="{ resizable: true }"
        :export-config="{
          filename: '表格导出',
          modes: ['all'],
          columnFilterMethod: (v) => v.column.property,
          data: allTableData,
        }"
        :tooltip-config="{ theme: 'light' }"
        empty-text="暂无数据"
        @cell-dblclick="cellDBLClickEvent"
        :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
        :data="tableData"
        v-loading="loading"
        @checkbox-change="selectChangeEvent"
        @checkbox-all="selectChangeEvent"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :key="index"
          :formatter="column.field === 'state' ? statusFormatter : null"
          v-bind="column"
        >
          <template v-slot="{ row }" v-if="column.field == 'state'">
            <span v-if="row.state == '0'" style="color: #1ab394">启用</span>
            <span v-else-if="row.state == '1'" style="color: #ed5666"
              >停用</span
            >
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'permit'">
            <span v-if="row.permit == '0'">黑名单-在列表中拦截</span>
            <span v-else-if="row.permit == '1'">白名单-仅在列表中允许</span>
            <span v-else-if="row.permit == '2'">红名单-在列表中放行</span>
            <span v-else></span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'enabledate'">
            {{ formatCharToDateTime(row.enabledate) }}
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'disabledate'">
            {{ formatCharToDateTime(row.disabledate) }}
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'Branch'">
            <span v-for="(item, index) in customerListOptions" :key="index">
              <span
                style="color: #337ab7; cursor: pointer; text-align: center"
                :title="item.label"
                v-if="row.Branch == item.value"
                >{{ row.Branch }}</span
              >
            </span>
            <span
              v-if="row.Branch == '*'"
              style="color: #337ab7; cursor: pointer; text-align: center"
              >*-所有机构</span
            >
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
    </div>

    <phaccmap-dialog
      ref="phaccmapDialog"
      :id="dialogId"
      :visible.sync="dialogVisible"
      @get-data="getDataFirstPage"
      :type="this.type"
    ></phaccmap-dialog>
  </div>
</template>

  <script>
import { getLstMapLst, del, batUpdStatLstMap } from "@/api/PhoneList/phaccmap";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";
import XEUtils from "xe-utils";
import phaccmapDialog from "@/views/PhoneList/components/phaccmapDialog.vue";
import { getEntpNoLst } from "@/utils/commonRequests";

export default {
  name: "phaccmap",
  components: { phaccmapDialog },
  computed: {
    // 删除按钮是否不能使用
    delDisable() {
      let data = this.selectTableData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
  },
  data() {
    var that = this;
    return {
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      allTableData: [],
      selectTableData: [],
      tableData: [],
      tableColumnList: [
        { type: "checkbox", width: 35 },
        {
          field: "preferno",
          title: "优先序号",
          sortable: true,
          "min-width": 90,
        },
        // { field: "custno", title: "短信账号", sortable: true, "min-width": 90 },
        // { field: "Branch", title: "发送机构", sortable: true, "min-width": 90 },
        {
          field: "custlvllist",
          title: "等级",
          sortable: true,
          visible: false,
          "min-width": 70,
        },
        {
          field: "custtplist",
          title: "类型",
          sortable: true,
          visible: false,
          "min-width": 70,
        },
        {
          field: "custindylist",
          title: "行业",
          sortable: true,
          visible: false,
          "min-width": 70,
        },
        {
          field: "lstcode",
          title: "名单编号",
          sortable: true,
          "min-width": 100,
        },
        { field: "permit", title: "动作", sortable: true, "min-width": 90 },
        {
          field: "state",
          title: "状态",
          sortable: true,
          width: "100px",
          type: "html",
          align: "center",
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          "min-width": 130,
        },
        {
          field: "enabledate",
          title: "生效日期",
          sortable: true,
          "min-width": 130,
          visible: true,
        },
        {
          field: "disabledate",
          title: "失效日期",
          sortable: true,
          "min-width": 130,
          visible: true,
        },
        { field: "remark", title: "备注", sortable: true, "min-width": 130 },
      ],

      formModel: {
        preferno: "",
        custno: "",
        custlvllist: "",
        lstcode: "",
        permit: "",
        state: "0",
        lasttime: "",
        enabledate: "",
        disabledate: "",
        remark: "",
        // entpno: "", //发送机构 add by zhy 20230712
      },

      loading: false,

      searchVal: "",

      type: "",
      dialogVisible: false,
      dialogId: "",
      customerListOptions: [],
    };
  },
  async mounted() {
    await this.getData();
    await this.getOrgList();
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
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = [
          "preferno",
          "custno",
          "custlvllist",
          "lstcode",
          "permit",
          "lasttime",
          "enabledate",
          "disabledate",
          "remark",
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
      this.selectTableData = [];
    },
    // 新增
    addLst() {
      this.dialogId = "0";
      this.dialogVisible = true;
      this.type = "add";
    },

    /* 双击弹窗 */
    cellDBLClickEvent({ row }) {
      this.dialogId = row.id;
      this.dialogVisible = true;
      this.type = "update";
    },
    // 批量启用、停用
    async batchStartOrStop(data) {
      if (this.selectTableData.length <= 0) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let state = data;
      let ids = "";
      let status = "";
      for (let i = 0; i < this.selectTableData.length; i++) {
        ids += this.selectTableData[i].id + ",";
        status += this.selectTableData[i].state;
      }
      if (
        status.split("0").length - 1 > 0 &&
        status.split("1").length - 1 > 0
      ) {
        this.$message.error("请选择状态相同的记录！");
        return;
      }
      ids = ids.substring(0, ids.length - 1);
      const res = await batUpdStatLstMap(
        paramsToFormData({
          ids: ids,
          state: state,
        })
      );
      if (res.rspcode == "00000") {
        if (state == "0") {
          this.$message.success("启用成功");
        } else {
          this.$message.success("停用成功");
        }
      }
      this.getData();
    },
    // 批量删除
    delLst() {
      if (this.selectTableData.length <= 0) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let ids = "";
      for (let i = 0; i < this.selectTableData.length; i++) {
        ids += this.selectTableData[i].id + ",";
      }
      // 去除首尾的逗号
      ids = ids.replace(/^,*|,*$/g, "");
      this.$confirm(
        "确认要删除这" + this.selectTableData.length + "条记录吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(async () => {
          const res = await del(paramsToFormData({ ids: ids, state: "2" }));
          if (res.rspcode == "00000") {
            this.$message.success("删除成功");
            this.getData();
          }
          // else {
          //   this.$message.error(res.rspmsg);
          // }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    /* 获取表格数据 */
    async getData() {
      this.loading = true;
      await getLstMapLst({
        pageno: this.tablePage.currentPage,
        pagesize: 9999,
      }).then(async (res) => {
        if (res.rspcode === "00000") {
          this.allTableData = deepClone(res.data);
          this.allTableData.sort((a, b) => {
            return b.lasttime.localeCompare(a.lasttime);
          });
          this.tableData = paging(
            this.tablePage.currentPage,
            this.tablePage.pageSize,
            this.allTableData
          ).data; // 前端分页
          this.totalResult = parseInt(res.totalnum);

          this.searchEvent(); //筛选

          this.selectTableData = [];
          this.$refs.xTable.clearCurrentRow();
        }
        this.loading = false;
      });
    },
    /* 表格选择事件 */
    selectChangeEvent() {
      this.selectTableData = this.$refs.xTable.getCheckboxRecords();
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

      this.selectTableData = [];
      this.$refs.xTable.clearCurrentRow();
    },
    // 回到第一页搜索
    async getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },

    // 排序
    tableSort({ order, property }) {
      let tmpAllData = [];
      if (property == "preferno") {
        tmpAllData = deepClone(
          this.allTableData.slice().sort((a, b) => {
            if (order == "asc") {
              return a[property] - b[property];
            } else {
              return b[property] - a[property];
            }
          })
        );
      } else {
        tmpAllData = deepClone(
          this.allTableData.slice().sort((a, b) => {
            if (order == "asc") {
              return a[property].localeCompare(b[property]);
            } else {
              return b[property].localeCompare(a[property]);
            }
          })
        );
      }
      let changeData = [];
      this.searchVal
        ? (changeData = this.tableData)
        : (changeData = tmpAllData);
      const sortedData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        changeData
      ).data;
      return sortedData;
    },
    //点击详情 add by zhy 20230710
    detail() {
      if (this.selectTableData.length !== 1) {
        this.$message.error("请选中一项表格内容");
      } else {
        // this.dialogId = row.id;
        this.dialogId = this.selectTableData[0].id;
        this.type = "update";
        this.dialogVisible = true;
      }
    },
    /*Char8改为日期类型*/
    formatCharToDateTime(strDate) {
      if (strDate) {
        return strDate.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
      }
      return strDate;
    },
    //获取机构列表 add by zhy 20230718
    async getOrgList() {
      await getEntpNoLst().then((res) => {
        this.customerListOptions = res;
      });
    },
  },
};
</script>

  <style scoped>
</style>
