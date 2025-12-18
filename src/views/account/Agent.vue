<template>
  <div class="app-container">
    <div>
      <!--操作按钮-->
      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-plus"
                     @click="increase">
            新增
          </el-button>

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
      <!-- 表格本体 -->
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="agentTable"
                 highlight-current-row
                 :row-id="rowId"
                 @current-change="selectChangeEvent"
                 :export-config="{}"
                 :sort-config="{ trigger: 'cell' }"
                 empty-text="暂无数据"
                 :data="tableData"
                 @cell-dblclick="update"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <!-- 表格中需要塞入dom的列 -->
          <template v-slot="{ row }"
                    v-if="column.field == 'status'">
            <el-tooltip effect="light"
                        :content="row.status == 0 ? '点击停用' : '点击启用'"
                        placement="right">
              <button @click.stop="() => {}"
                      style="background-color: transparent; border: transparent">
                <el-switch type="primary"
                           v-model="row.status"
                           active-value="0"
                           inactive-value="1"
                           active-color="#13ce66"
                           inactive-color="#909399"
                           @change="batchStartOrStop(row)">
                </el-switch>
              </button>
            </el-tooltip>
          </template>
        </vxe-table-column>
      </vxe-table>
      <!-- 表格分页器 -->
      <vxe-pager v-show="tablePage.totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager v-show="tablePage.totalResult > 0"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </div>
    <agent-dialog ref="agentDialog"
                  @get-data="getDataFirstPage"
                  :id="dialogId"
                  :visible.sync="dialogFormVisible" />
  </div>
</template>

<script>
import { delinfo, getEntpList, startorstop } from "@/api/account";
import { deepClone, paging } from "@/utils";
import AgentDialog from "@/views/account/components/AgentDialog";
import XEUtils from "xe-utils";

export default {
  name: "agent",
  components: {
    AgentDialog,
  },
  computed: {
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
        return "请选择客户！";
      }
      return "删除选中的客户";
    },
  },
  data () {
    return {
      tablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      },
      allTableData: [],
      selectData: [],
      tableData: [],
      tableColumnList: [
        { field: "entpid", title: "客户编号", sortable: true, "min-width": 90 },
        {
          field: "entpname",
          title: "客户名称",
          sortable: true,
          "min-width": 90,
        },
        { field: "shortname", title: "简称", sortable: true, "min-width": 80 },
        { field: "contact", title: "联系人", sortable: true, "min-width": 80 },
        { field: "phone", title: "电话", sortable: true, "min-width": 90 },
        {
          field: "status",
          title: "状态",
          sortable: true,
          width: "100px",
          type: "html",
          align: "center",
        },
        {
          field: "pentpno",
          title: "上级编号",
          sortable: true,
          "min-width": 90,
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          "min-width": 130,
        },
      ],
      rowId: "entpid",
      loading: false,

      searchVal: "",

      dialogFormVisible: false,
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
        const searchProps = [
          "entpid",
          "entpname",
          "shortname",
          "contact",
          "phone",
          "pentpno",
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
        this.tablePage.totalResult = filterTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          filterTableData
        ).data;
      } else {
        this.tablePage.currentPage = currentPage;
        this.tablePage.totalResult = this.allTableData.length;
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
      }
    },
    // 新增
    increase () {
      this.dialogFormVisible = true;
      this.dialogId = "0";
    },
    // 修改
    async update ({ row }) {
      this.dialogFormVisible = true;
      this.dialogId = row.entpid;
    },
    // 启用|停用
    async batchStartOrStop (row) {
      let ids = "";
      let status = "";
      ids = row.entpid;
      status = row.status;
      ids = ids.substr(0, ids.length);
      const formData = new FormData();
      formData.append("entpid", ids);
      formData.append("status", status);
      const res = await startorstop(formData);
      if (res.rspcode === "00000") {
        if (status == 0) {
          this.$message.success("启用成功！");
        } else {
          this.$message.success("停用成功！");
        }
      } else {
        row.status = row.status == 0 ? "1" : "0";
      }
    },
    // 删除信息
    del () {
      let data = this.selectData;
      if (data.length < 1) {
        this.$message.error("请选择一行！");
        return;
      }
      let id = data[0].entpid;
      let pid = data[0].pentpno;
      this.$confirm("确认要删除这一条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const formData = new FormData();
          formData.append("entpid", id);
          formData.append("pentpid", pid);
          const res = await delinfo(formData);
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
      this.$refs.agentTable.clearCurrentRow();
    },
    // 回到第一页搜索
    getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 获取表格数据
    async getData () {
      this.loading = true;
      await getEntpList({
        pageno: 9999, // 前端分页时随便填，无意义
        pagesize: 0, // 表示前端分页
      })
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

<style scoped>
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
</style>
