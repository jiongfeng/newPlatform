<template>
  <el-dialog :title="title"
             :visible="visible"
             @close="close"
             :modal-append-to-body="false">
    <vxe-toolbar :custom="{ immediate: true }"
                 export
                 ref="xToolbar"
                 :refresh="{ query: getDataFirstPage }">
      <template v-slot:buttons>
        <el-button type="danger"
                   size="mini"
                   icon="fa fa-trash-o"
                   :disabled="delDisable"
                   :title="delTitle"
                   @click="del">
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

    <div style="min-height: 25vh">
      <!-- 表格本体 -->
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="lockTable"
                 highlight-current-row
                 max-height="400px"
                 @current-change="selectChangeEvent"
                 :export-config="{}"
                 :sort-config="{ trigger: 'cell' }"
                 empty-text="暂无数据"
                 :data="tableData"
                 v-loading="showModel.loading">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <!-- 表格中需要塞入dom的列 -->
          <template v-slot="{ row }"
                    v-if="column.field == 'status'">
            <span v-if="row.status == 0"
                  style="color: #1ab394">正常</span>
            <span v-else
                  style="color: red">已加锁</span>
          </template>
          <template v-slot="{ row }"
                    v-else-if="column.field == 'locktype'">
            <span v-if="row.locktype == 'loadsms'">文件处理</span>
            <span v-if="row.locktype == 'selectsms'">查询数据</span>
            <span v-if="row.locktype == 'opchnl'">通道操作</span>
            <span v-else>导入携号转网数据</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <!-- 表格分页器 -->
      <vxe-pager v-show="totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left"></vxe-pager>
      <vxe-pager v-show="totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange"></vxe-pager>
    </div>
  </el-dialog>
</template>
  
  <script>
import { getLock, removeLock } from "@/api/user";
import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";

export default {
  name: "lockTable-dialog",
  components: {},
  props: {
    // id: {
    //   type: String,
    //   default() {
    //     return "0";
    //   },
    // },
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
  },
  watch: {
    async visible (value, oldValue) {
      if (value) {
        await this.$nextTick(() => { });
        await this.$refs.lockTable.resetColumn(); // 重置表头
        this.tablePage.currentPage = 1;
        await this.getData();
      }
    },
  },
  data () {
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
        {
          field: "useracct",
          title: "登录用户/通道号",
          "min-width": 90,
        },
        {
          field: "username",
          title: "登录名称/通道名称",
          "min-width": 90,
        },
        { field: "status", title: "状态", "min-width": 50 },
        { field: "locktype", title: "并发锁类型", "min-width": 50 },
        { field: "lasttime", title: "最后更新时间", "min-width": 50 },
      ],
      showModel: {
        loading: false,
      },
      searchVal: "",
    };
  },
  async mounted () {
    await this.getData();
  },
  computed: {
    // 弹框title
    title () {
      let title = "并发锁";
      return title;
    },
    // 删除按钮是否不能使用
    delDisable () {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    // 删除按钮的title
    delTitle () {
      let data = this.selectData;
      if (data.length == 0) {
        return "请选择一行！";
      }
      return "删除选中的机构";
    },
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    // 搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = ["useracct", "username", "status", "locktype"];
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
    // 删除信息
    del () {
      let data = this.selectData;
      if (data.length != 1) {
        this.$message.error("请选择一行！");
        return;
      }

      let uid = data[0].uid;
      let locktype = data[0].locktype;

      this.$confirm("确认要删除这一条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const formData = new FormData();
          formData.append("uuid", uid);
          formData.append("locktype", locktype);
          const res = await removeLock(formData);
          if (res.rspcode === "00000") {
            this.$message.success("删除成功!");
            await this.getData();
          }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },

    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectData = [row];
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        this.allTableData
      ).data; // 前端分页
      this.searchEvent(this.searchVal, currentPage); // 筛选

      this.selectData = [];
      this.$refs.lockTable.clearCurrentRow();
    },
    // 回到第一页搜索
    getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 获取并发锁数据
    async getData () {
      this.loading = true;
      const res = await getLock()
        .then(async (res) => {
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
            this.tablePage.totalResult = parseInt(res.recordsTotal);

            this.searchEvent(); // 筛选

            this.selectData = [];
            this.$refs.agentTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
  },
};
</script>
  
  <style scoped></style>
  