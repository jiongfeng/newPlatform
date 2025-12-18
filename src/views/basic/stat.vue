<template>
  <div class="app-container">
    <el-form :model="formModel"
             label-width="80px"> </el-form>
    <vxe-toolbar :custom="{ immediate: true }"
                 export
                 ref="xToolbar"
                 :refresh="{ query: getDataFirstPage }">
      <template v-slot:buttons>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-plus"
                   @click="addLst">
          新增
        </el-button>

        <el-button type="danger"
                   size="mini"
                   icon="fa fa-trash-o"
                   @click="delLst">
          删除
        </el-button>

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

    <div>
      <vxe-table highlight-hover-row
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
                 :export-config="{}"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 @cell-dblclick="cellDBLClickEvent"
                 :data="tableData"
                 v-loading="loading"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'teletp'">
            <span v-if="row.teletp == '0'">未分类</span>
            <span v-else-if="row.teletp == '1'">移动</span>
            <span v-else-if="row.teletp == '2'">联通</span>
            <span v-else-if="row.teletp == '3'">电信</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'ctgy'">
            <!-- <span v-if="row.ctgy == '0'">不分类</span>
            <span v-else-if="row.ctgy == '1'">送达</span>
            <span v-else-if="row.ctgy == '2'">黑名单</span>
            <span v-else-if="row.ctgy == '3'">停机、关机、空号、信号异常</span>
            <span v-else-if="row.ctgy == '4'">内容管控</span>
            <span v-else-if="row.ctgy == '5'">号段错误</span>
            <span v-else-if="row.ctgy == '6'">拦截</span>
            <span v-else-if="row.ctgy == '7'">其他</span> -->
            <span v-if="row.ctgy == '0'">未分类</span>
            <span v-else-if="row.ctgy == '1'">送达</span>
            <span v-else-if="row.ctgy == '2'">黑名单</span>
            <span v-else-if="row.ctgy == '3'">空号</span>
            <span v-else-if="row.ctgy == '4'">内容管控</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'canopti'">
            <span v-if="row.canopti == '0'"
                  style="color: #1ab394">可以优化</span>
            <span v-else-if="row.canopti == '1'"
                  style="color: red">不可优化</span>
            <span v-else-if="row.canopti == '2'">未知</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'ftrsarea'">
            <span v-if="row.ftrsarea == '0'"
                  style="color: green">否</span>
            <span v-else-if="row.ftrsarea == '1'"
                  style="color: red">是</span>
            <span v-else>未知</span>
          </template>
        </vxe-table-column>
      </vxe-table>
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
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange"></vxe-pager>
    </div>

    <stat-dialog ref="statDialog"
                 :id="dialogId"
                 :visible.sync="dialogVisible"
                 @get-data="getDataFirstPage"
                 :type="this.type"></stat-dialog>
  </div>
</template>
    
<script>
import { getDelStat, getStatLst } from "@/api/basicSetting";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";
import XEUtils from "xe-utils";
import StatDialog from "@/views/basic/components/statDialog";

export default {
  name: "stat",
  components: { StatDialog },
  computed: {},
  data () {
    var that = this;
    return {
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      totalResult: 0,
      allTableData: [],
      selectData: [],
      tableData: [],
      tableColumnList: [
        { type: "checkbox", width: 35 },
        {
          field: "id",
          title: "序号",
          sortable: true,
          "min-width": 90,
        },
        { field: "stat", title: "状态报告值", sortable: true, "min-width": 90 },
        {
          field: "teletp",
          title: "运营商",
          sortable: true,
          "min-width": 80,
        },
        {
          field: "zhdesc",
          title: "原因",
          sortable: true,
          "min-width": 80,
        },
        { field: "ctgy", title: "类别", sortable: true, "min-width": 90 },
        {
          field: "canopti",
          title: "是否可以优化",
          sortable: true,
          "min-width": 90,
        },
        {
          field: "ftrsarea",
          title: "是否携号转网",
          sortable: true,
          "min-width": 90,
        },
        {
          field: "nxtflw",
          title: "解决方案",
          sortable: true,
          "min-width": 130,
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          "min-width": 130,
        },
      ],

      formModel: {
        id: "",
        stat: "",
        teletp: "",
        zhdesc: "",
        ctgy: "",
        canopti: "",
        ftrsarea: "",
        nxtflw: "",
        lasttime: "",
      },

      loading: false,

      searchVal: "",

      type: "",
      dialogVisible: false,
      dialogId: "",
    };
  },
  async mounted () {
    await this.getData();
  },
  methods: {
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = ["id", "stat", "zhdesc", "nxtflw", "lasttime"];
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
    // 新增
    addLst () {
      this.dialogId = "0";
      this.dialogVisible = true;
      this.type = "add";
    },

    /* 双击弹窗 */
    cellDBLClickEvent ({ row }) {
      this.dialogId = row.id;
      this.dialogVisible = true;
      this.type = "update";
    },
    // 删除
    delLst () {
      if (this.selectTableData.length <= 0) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      if (this.selectTableData.length > 1) {
        this.$message.error("一次只能删除一条记录");
        return;
      }
      let id = "";
      for (let i = 0; i < this.selectTableData.length; i++) {
        id = this.selectTableData[i].id;
      }
      this.$confirm("确认要删除这一条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const res = await getDelStat(paramsToFormData({ id: id }));
          if (res.rspcode == "00000") {
            this.$message.success("删除成功");
            this.getData();
          }
          //  else {
          //   this.$message.error(res.rspmsg);
          // }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    /* 获取表格数据 */
    async getData () {
      this.loading = true;
      await getStatLst({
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
    selectChangeEvent () {
      this.selectTableData = this.$refs.xTable.getCheckboxRecords();
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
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
    async getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 排序
    tableSort ({ order, property }) {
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