<template>
  <div class="app-container">
    <!--操作按钮-->
    <vxe-toolbar ref="xToolbar"
                 :refresh="{ query: getData }">
      <template v-slot:buttons>
        <el-button type="primary"
                   size="mini"
                   @click="handleAddRole"
                   icon="fa fa-plus">
          新增</el-button>

        <el-button type="danger"
                   size="mini"
                   icon="fa fa-trash-o"
                   :disabled="delDisable"
                   :title="delTitle"
                   @click="delInfo">
          删除</el-button>
      </template>
    </vxe-toolbar>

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
               :export-config="{}"
               :tooltip-config="{ theme: 'light' }"
               empty-text="暂无数据"
               :data="rolesList"
               @cell-dblclick="handleEditRole"
               v-loading="loading">
      <vxe-table-column v-for="(column, index) in tableColumnList"
                        :key="index"
                        v-bind="column">
        <!-- 表格中需要塞入dom的列 -->

        <template v-slot="{ row }"
                  v-if="column.field == 'operation'">
          <vxe-button type="text"
                      icon="el-icon-lock"
                      @click="handleEdit(row)"
                      title="权限设置"
                      style="color: #409eff; font-size: 16px"></vxe-button>
        </template>
      </vxe-table-column>
    </vxe-table>
    <vxe-pager :current-page="listQuery.pageno"
               :page-size="listQuery.pagesize"
               :total="total"
               :layouts="['Sizes', 'Total']"
               @page-change="handlePageChange"
               style="float: left">
    </vxe-pager>
    <vxe-pager :current-page="listQuery.pageno"
               :page-size="listQuery.pagesize"
               :total="total"
               :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
               @page-change="handlePageChange">
    </vxe-pager>

    <set-menu-dialog ref="setMenuDialog"
                     @get-data="getData"
                     :gpid="setMenuDialogId"
                     :visible.sync="setMenuDialogVisible"
                     :gpname="setMenuDialogGpname"></set-menu-dialog>

    <role-dialog ref="RoleDialog"
                 @get-data="getData"
                 :versionnum="dialognum"
                 :visible.sync="dialogFormVisible"></role-dialog>
  </div>
</template>
  
  <script>
import { getRoles, delRoleStatus } from "@/api/role";
// import { delRole } from "@/api/role"; 疑似没在使用 add by zhy 20230814
import SetMenuDialog from "./components/SetMenuDialog";
import RoleDialog from "./components/RoleDialog";
export default {
  name: "role",
  components: { SetMenuDialog, RoleDialog },
  data () {
    return {
      //表格相关参数
      loading: false,
      selectData: [],
      rolesList: [],
      rowId: "gpid", //表格主键字段名
      tableColumnList: [
        // 表头数据
        { field: "operation", title: "操作", width: "100px", align: "center" },
        { field: "gpid", title: "角色ID" },
        { field: "gpname", title: "角色名称" },
        { field: "desc", title: "角色描述" },
        { field: "lasttime", title: "更新时间" },
      ],
      //分页相关参数
      listQuery: {
        pageno: 1,
        pagesize: 10,
        order: "desc",
      },
      total: 0,
      routes: [],

      //详细弹框参数
      dialogFormVisible: false,
      dialognum: "",

      //setMenu弹窗参数
      setMenuDialogId: "",
      setMenuDialogVisible: false,
      setMenuDialogGpname: "",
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
        return "请选择用户角色！";
      }
      return "删除选中的用户角色";
    },
  },
  mounted () {
    // Mock: get all routes and roles list from server
    this.getData();
  },
  methods: {
    // 表格单选事件
    selectChangeEvent ({ row }) {
      this.selectData = [row];
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.listQuery.pageno = currentPage;
      this.listQuery.pagesize = pageSize;
      await this.getData();
    },

    /*删除信息*/
    async delInfo () {
      const data = this.selectData;
      if (data.length < 1) {
        this.$message.error("请选择一行！");
        return;
      }
      const gpid = data[0].gpid;
      const confirm = await this.$confirm("确定要删除这1条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).catch((e) => { });
      if (!confirm) return;
      const res = await delRoleStatus({ gpid: gpid });
      if (res.rspcode !== "00000") {
        return;
      }
      this.$message.success("删除成功");
      await this.getData();
    },

    //获取信息
    async getData () {
      this.loading = true;

      const res = await getRoles(this.listQuery);
      if (res.rspcode === "00000") {
        this.rolesList = res.list;
        this.total = Number(res.totalnum);
        this.selectData = [];
      }
      this.loading = false;
    },

    //新增按钮
    handleAddRole () {
      this.dialognum = "0";
      this.dialogFormVisible = true;
    },
    //双击详情
    handleEditRole ({ row }) {
      this.dialognum = row.gpid;
      this.dialogFormVisible = true;
    },

    //权限设置
    handleEdit (row) {
      this.setMenuDialogId = row.gpid;
      this.setMenuDialogVisible = true;
      this.setMenuDialogGpname = row.gpname;
    },
  },
};
</script>
  
  <style  scoped>
.action {
  color: #337ab7;

  margin: 0 5px;
}
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
</style>
  