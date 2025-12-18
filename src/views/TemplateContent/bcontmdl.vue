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

        <el-button type="primary"
                   size="mini"
                   icon="fa fa-eye"
                   @click="batchStartOrStop(0)">
          启用
        </el-button>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-eye-slash"
                   @click="batchStartOrStop(1)">
          停用
        </el-button>
        <el-button type="danger"
                   size="mini"
                   icon="fa fa-trash-o"
                   :disabled="delDisable"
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
                    v-if="column.field == 'state'">
            <span v-if="row.state == '0'"
                  style="color: #67c23a">启用</span>
            <span v-else-if="row.state == '1'"
                  style="color: #f56c6c">停用</span>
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

    <bcontmdl-dialog ref="bcontmdlDialog"
                     :id="dialogId"
                     :visible.sync="dialogVisible"
                     @get-data="getDataFirstPage"
                     :type="this.type"></bcontmdl-dialog>
  </div>
</template>
  
  <script>
import {
  getLst,
  del,
  batUpdStatLstMap,
  getCustList,
} from "@/api/TemplateContent/bcontmdl";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";
import XEUtils from "xe-utils";
import bcontmdlDialog from "@/views/TemplateContent/components/bcontmdlDialog.vue";
// import ipblacklistDialog from "@/views/PhoneList/components/ipblacklistDialog.vue";

export default {
  name: "bcontmdl",
  components: { bcontmdlDialog },
  computed: {
    // 删除按钮是否不能使用
    delDisable () {
      let data = this.selectTableData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
  },
  data () {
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
          field: "custno",
          title: "短信账号",
          sortable: true,
          "min-width": 70,
          formatter: function (value, row, index) {
            for (let i = 0; i < that.customerListOptions.length; i++) {
              if (that.customerListOptions[i].value === value.cellValue) {
                return that.customerListOptions[i].label;
              }
            }
            return value.cellValue;
          },
        },
        {
          field: "chklvl",
          title: "发送优先级",
          sortable: true,
          "min-width": 70,
        },
        {
          field: "regexpr",
          title: "匹配表达式",
          sortable: true,
          "min-width": 120,
        },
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
          "min-width": 120,
        },
      ],

      formModel: {
        custno: "",
        chklvl: "",
        regexpr: "",
        state: "0",
        lasttime: "",
      },

      customerListOptions: [{ value: "*", label: "*-所有账号" }],

      loading: false,

      searchVal: "",

      type: "",
      dialogVisible: false,
      dialogId: "",
    };
  },
  async mounted () {
    await this.getData();
    await this.getCustList();
  },
  methods: {
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = ["custno", "chklvl", "lasttime", "regexpr"];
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
    // 批量启用、停用
    async batchStartOrStop (data) {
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
    delLst () {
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
    async getData () {
      this.loading = true;
      await getLst({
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
    /* 获取短信账号列表 */
    async getCustList () {
      let list = [{ value: "*", label: "*-所有账号" }];
      const res = await getCustList();
      if (res.rspcode !== "00000") {
        return list;
      }
      const data = res.data;
      for (let i = 0; i < data.length; i++) {
        list.push({
          value: data[i].custno,
          label: data[i].custno + "-" + data[i].custname,
        });
      }
      this.customerListOptions = list;
      return list;
    },
  },
};
</script>
  
  <style scoped>
</style>