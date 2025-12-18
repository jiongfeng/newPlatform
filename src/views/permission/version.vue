<template>
  <div class="app-container">
    <!--操作按钮-->
    <vxe-toolbar ref="xToolbar"
                 :refresh="{ query: getVersion }">
      <template v-slot:buttons>
        <el-button type="primary"
                   size="mini"
                   @click="handleAddVersion"
                   icon="fa fa-plus">
          新增</el-button>
        <el-button type="danger"
                   size="mini"
                   icon="fa fa-trash-o"
                   :disabled="delDisable"
                   :title="delTitle"
                   @click="handleRealDelete">
          删除</el-button>
      </template>
    </vxe-toolbar>
    <!-- 表格本体 -->
    <vxe-table highlight-hover-row
               size="mini"
               border
               row-key
               show-overflow
               stripe
               round
               auto-resize
               ref="xTable"
               highlight-current-row
               :row-id="rowId"
               @current-change="selectChangeEvent"
               @cell-dblclick="cellDBLClickEvent"
               :export-config="{}"
               :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
               :tooltip-config="{ theme: 'light' }"
               empty-text="暂无数据"
               :data="versionList"
               v-loading="loading">
      <vxe-table-column v-for="(column, index) in tableColumnList"
                        :key="index"
                        v-bind="column">
      </vxe-table-column>
    </vxe-table>
    <!-- 表格分页器 -->
    <vxe-pager v-show="total>0"
               size="mini"
               :current-page="listQuery.pageno"
               :page-size="listQuery.pagesize"
               :total="total"
               :layouts="['Sizes', 'Total']"
               @page-change="handlePageChange"
               style="float: left">
    </vxe-pager>
    <vxe-pager v-show="total>0"
               size="mini"
               :current-page="listQuery.pageno"
               :page-size="listQuery.pagesize"
               :total="total"
               :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
               @page-change="handlePageChange">
    </vxe-pager>
    <version-dialog ref="agentDialog"
                    @get-data="getVersion"
                    :versionnum="dialognum"
                    :visible.sync="dialogFormVisible"></version-dialog>
  </div>
</template>

<script>
import path from "path";
import Pagination from "@/components/Pagination";
import { delVersion, getVersionList } from "@/api/version";
import { paramsToFormData } from "@/utils/tools";
import VersionDialog from "./components/VersionDialog";
import { deepClone, paging } from "@/utils/index.js";

export default {
  name: "version",
  components: { Pagination, VersionDialog },
  data () {
    return {
      tablePage: {
        currentPage: 1,
        pageSize: 10
      },
      // 弹框相关参数
      dialogFormVisible: false, // 弹框是否显示
      dialognum: "", //可以决定是否新增 和新增默认版本号
      //表格相关参数
      allTableData: [], // 所有表格内容
      tableColumnList: [
        // 表头数据
        { field: "version", title: "版本号", width: '25%' },
        { field: "desc", title: "版本描述" },
        { field: "regtime", title: "更新时间", sortable: true, width: '25%' },
      ],
      versionList: [], //显示表格内容 列表顺序与实际显示顺序不同
      selectData: [], // 被选择列的数组
      rowId: "id", //表格主键字段名
      loading: false, // 表格是否加载中
      //分页相关参数
      listQuery: {
        pageno: 1,
        pagesize: 10,
      },
      total: 0,
    };
  },
  computed: {
    // 删除按钮禁用状态
    delDisable () {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    // 删除按钮title
    delTitle () {
      let data = this.selectData;
      if (data.length == 0) {
        return "请选择版本记录！";
      }
      return "删除选中的版本记录";
    },
  },
  mounted () {
    this.getVersion();
  },
  methods: {
    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectData = [row];
    },
    /*双击弹窗*/
    cellDBLClickEvent ({ row }) {
      this.dialognum = row.id;
      this.dialogFormVisible = true;
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.listQuery.pageno = currentPage;
      this.listQuery.pagesize = pageSize;
      await this.getVersion();
    },
    //排序规则
    sortByVersion (x, y) {
      let v1 = x.version;
      let v2 = y.version;
      if (v1 === v2) {
        return 0;
      }
      const vs1 = v1.split(".").map((a) => parseInt(a));
      const vs2 = v2.split(".").map((a) => parseInt(a));
      const length = Math.min(vs1.length, vs2.length);
      for (let i = 0; i < length; i++) {
        if (vs1[i] > vs2[i]) {
          return -1;
        } else if (vs1[i] < vs2[i]) {
          return 1;
        }
      }
      if (length === vs1.length) {
        return 1;
      } else {
        return -1;
      }
    },
    // 获取表格数据
    async getVersion () {
      this.loading = true;
      await getVersionList()
        .then(async (res) => {
          if (res.rspcode === "00000") {
            // this.allTableData = deepClone(res.list).sort(this.sortByVersion); 这里的排序改成按照时间顺序 add by zhy 20231025
            this.allTableData = deepClone(res.list)
            this.versionList = paging(
              this.listQuery.pageno,
              this.listQuery.pagesize,
              this.allTableData
            ).data; // 前端分页

            this.total = Number(res.totalnum);
            this.selectData = [];
            this.$refs.xTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    //新增dia
    handleAddVersion () {
      this.dialognum = "0";
      this.dialogFormVisible = true;
    },
    //删除逻辑
    async handleRealDelete () {
      const data = this.selectData;
      if (data.length < 1) {
        this.$message.error("请选择一行！");
        return;
      }
      const id = data[0].id;
      const confirm = await this.$confirm("确定要删除这1条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).catch((e) => { });
      if (!confirm) return;
      const res = await delVersion(paramsToFormData({ Id: id }));
      if (res.rspcode !== "00000") {
        return;
      }
      this.$message.success("删除成功");
      await this.getVersion();
    },
    // // 排序
    // tableSort ({ order, property }) {
    //   //版本号排序
    //   if (property === "version") {
    //     const tmpAllData1 = this.allTableData;
    //     if (order == "desc") {
    //       const sortedData1 = paging(
    //         this.listQuery.pageno,
    //         this.listQuery.pagesize,
    //         tmpAllData1
    //       ).data;

    //       return sortedData1;
    //     }
    //     if (order == "asc") {
    //       const tmpAllData2 = deepClone(tmpAllData1).reverse();
    //       const sortedData2 = paging(
    //         this.listQuery.pageno,
    //         this.listQuery.pagesize,
    //         tmpAllData2
    //       ).data;
    //       return sortedData2;
    //     }
    //   }
    //   //默认排序
    //   const tmpAllData = deepClone(
    //     this.allTableData.slice().sort((a, b) => {
    //       if (order == "asc") {
    //         return a[property].localeCompare(b[property]);
    //       } else {
    //         return b[property].localeCompare(a[property]);
    //       }
    //     })
    //   );
    //   const sortedData = paging(
    //     this.listQuery.pageno,
    //     this.listQuery.pagesize,
    //     tmpAllData
    //   ).data;
    //   return sortedData;
    // },
    // 排序
    tableSort ({ order, property }) {
      let tmpAllData = []
      tmpAllData = deepClone(
        this.allTableData.slice().sort((a, b) => {
          if (order == "asc") {
            return a[property].localeCompare(b[property]);
          } else {
            return b[property].localeCompare(a[property]);
          }
        })
      );
      let changeData = []
      this.searchVal ? changeData = this.tableData : changeData = tmpAllData
      const sortedData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        changeData
      ).data;
      return sortedData;
    },
  },
};
</script>

  <style  scoped>
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
</style>
