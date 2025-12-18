<template>
  <div class="app-container">
    <vxe-toolbar :custom="{ immediate: true }"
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
                   icon="fa fa-edit"
                   @click="detail">
          详情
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
                 row-id="uid"
                 :column-config="{ resizable: true }"
                 :export-config="{}"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 @cell-dblclick="cellDBLClickEvent"
                 :sort-config="{
                    defaultSort: { field: 'lasttime', order: 'desc' },
                    trigger: 'cell',
                    sortMethod: tableSort,
                 }"
                 :data="tableData"
                 v-loading="loading"
                 @checkbox-change="selectChangeEvent"
                 @checkbox-all="selectChangeEvent">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{ row }"
                    v-if="column.field == 'type'">
            <span v-if="row.type == '0'"
                  style="color: #1ab394">公开</span>
            <span v-else-if="row.type == '1'"
                  style="color: #ed5666">内部</span>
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

    <intfrspcode-dialog ref="phlstinfoAddOrUpdateDialog"
                        :id="dialogId"
                        :intfin="intfin"
                        :visible.sync="dialogVisible"
                        @get-data="getDataFirstPage"
                        :type="this.type">
    </intfrspcode-dialog>
  </div>
</template>


  <script>
import { getIntfRspCode, getDelIntfRspCode } from "@/api/intfrspcode.js";
import intfrspcodeDialog from "@/views/basic/components/intfrspcodeDialog.vue";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";
import XEUtils from "xe-utils";

export default {
  name: "intfrspcode",
  components: {
    intfrspcodeDialog,
  },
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
      tableData: [],
      allTableData: [],
      selectTableData: [],
      tableColumnList: [
        { type: "checkbox", width: 35 },
        { field: "errorcode", title: "错误码", sortable: true, width: 150 },
        { field: "errormsg", title: "错误信息", sortable: true },
        { field: "intfin", title: "错误码类别", sortable: true },
        { field: "type", title: "类型", sortable: true, width: 100 },
        { field: "lasttime", title: "最后更新时间", sortable: true },
      ],

      loading: false, // 表格是否加载中
      searchVal: "",

      type: "",
      intfin: "",
      dialogId: "",
      dialogVisible: false,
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
        const searchProps = ["errorcode", "errormsg", "intfin", "lasttime"];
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
      this.selectTableData = []
    },

    // 新增
    addLst () {
      this.dialogId = "0";
      this.dialogVisible = true;
      this.type = "add";
    },

    /* 双击弹窗 */
    cellDBLClickEvent ({ row }) {
      this.dialogId = row.errorcode;
      this.intfin = row.intfin;
      this.dialogVisible = true;
      this.type = "update";
    },

    // 批量删除
    delLst () {
      if (this.selectTableData.length <= 0) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let obj = "";
      // for (let i = 0; i < this.selectTableData.length; i++) {
      //   obj.push({"errorcode":this.selectTableData[i].errorcode,"intfin":this.selectTableData[i].intfin })
      // }
      for (let p in this.selectTableData) {
        if (p != 0) {
          obj += ",";
        }
        obj = obj +
          '{"errorcode":"' +
          this.selectTableData[p]["errorcode"] +
          '","intfin":"' +
          this.selectTableData[p]["intfin"] +
          '"}';
      }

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
          let params = {}
          params.errcodes = "[" + obj + "]"
          // const res = await getDelIntfRspCode({ "errcodes": JSON.stringify(obj) }
          // );
          const res = await getDelIntfRspCode(paramsToFormData(params));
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
      await getIntfRspCode({
        pageno: this.tablePage.currentPage,
        pagesize: 9999,
      }).then(async (res) => {
        if (res.rspcode === "00000") {
          this.allTableData = deepClone(res.data);
          for (let i = 0; i < this.allTableData.length; i++) {
            this.allTableData[i].uid = this.allTableData[i].errorcode + this.allTableData[i].intfin; // row-id 需要唯一
          }

          this.allTableData.sort((a, b) => {
            return b.errorcode.localeCompare(a.errorcode);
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

    // 表格选择事件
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
      let tmpAllData = []
      if (property == 'errorcode') {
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
      let changeData = []
      this.searchVal ? changeData = this.tableData : changeData = tmpAllData
      const sortedData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        changeData
      ).data;
      return sortedData;
    },
    //详情 add by zhy 20230712
    detail () {
      if (this.selectTableData.length == 1) {
        this.dialogId = this.selectTableData[0].errorcode;
        this.intfin = this.selectTableData[0].intfin;
        this.dialogVisible = true;
        this.type = "update";
      } else {
        this.$message.error('请选择一行！')
      }
    }
  },
};
</script>

  <style scoped>
</style>
