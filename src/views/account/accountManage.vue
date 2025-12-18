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
                     @click="addUser">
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
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-lock"
                     @click="getLock">
            并发锁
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
                 ref="accountTable"
                 highlight-current-row
                 :row-id="rowId"
                 @current-change="selectChangeEvent"
                 :export-config="{}"
                 empty-text="暂无数据"
                 :data="tableData"
                 @cell-dblclick="cellDBLClickEvent"
                 v-loading="loading">
        <vxe-table-column title="操作"
                          width="120"
                          align="center"
                          field="operation">
          <template v-slot="{ row }">
            <vxe-button type="text"
                        icon="fa fa-retweet"
                        @click="resetPwd(row)"
                        title="重置密码"
                        style="color: #409eff; font-size: 16px"></vxe-button>
          </template>
        </vxe-table-column>
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <!-- 表格中需要塞入dom的列 -->
          <template v-slot="{ row }"
                    v-if="column.field == 'status'">
            <span v-if="row.status == 0"
                  style="color: #1ab394">启用</span>
            <span v-else
                  style="color: red">停用</span>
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
    <accountDialog ref="userDialog"
                   @get-data="getData"
                   :uid="dialogData.uid"
                   :visible.sync="dialogData.visible"></accountDialog>

    <lockTable-dialog ref="lockTableDialog"
                      @get-data="getData"
                      :visible.sync="lockvisiable.lockTableVisible"></lockTable-dialog>
  </div>
</template>

<script>
import {
  fetchList,
  fetchPv,
  createArticle,
  updateArticle,
} from "@/api/article";
import waves from "@/directive/waves"; // waves directive
import { parseTime } from "@/utils";
import Pagination from "@/components/Pagination";
// import { delUser, getUserList, resetUserpwd } from "@/api/user"; // secondary package based on el-pagination
import { delUser, getUserList, resetUserpwd, updUserStat } from "@/api/user";
import accountDialog from "@/views/account/components/accountDialog";
import lockTableDialog from "@/views/account/components/lockTableDialog";
import { paramsToFormData } from "@/utils/tools";
import { getCommonRoleList } from "@/utils/commonRequests";
import { getRoles } from "@/api/role";
import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";

const calendarTypeOptions = [
  { key: "CN", display_name: "China" },
  { key: "US", display_name: "USA" },
  { key: "JP", display_name: "Japan" },
  { key: "EU", display_name: "Eurozone" },
];
// arr to obj, such as { CN : "China", US : "USA" }
const calendarTypeKeyValue = calendarTypeOptions.reduce((acc, cur) => {
  acc[cur.key] = cur.display_name;
  return acc;
}, {});
export default {
  name: "ComplexTable",
  components: { Pagination, accountDialog, lockTableDialog },
  directives: { waves },
  filters: {
    statusFilter (status) {
      const statusMap = {
        published: "success",
        draft: "info",
        deleted: "danger",
      };
      return statusMap[status];
    },
    typeFilter (type) {
      return calendarTypeKeyValue[type];
    },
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
        return "请选择用户！";
      }
      return "删除选中的用户";
    },
  },
  data () {
    return {
      tableKey: 0,
      list: null,
      total: 0,
      listLoading: true,

      tablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      },
      allTableData: [],
      selectData: [],
      tableData: [],
      tableColumnList: [
        {
          field: "uid",
          title: "用户",
          sortable: true,
          "min-width": 120,
        },
        {
          field: "entpname",
          title: "发送机构",
          sortable: true,
          "min-width": 120,
        },
        {
          field: "useracct",
          title: "登录用户",
          sortable: true,
          "min-width": 120,
        },
        {
          field: "username",
          title: "用户名称",
          sortable: true,
          "min-width": 150,
        },
        { field: "usercell", title: "电话", sortable: true, "min-width": 90 },
        { field: "useremail", title: "邮箱", sortable: true, "min-width": 90 },
        {
          field: "status",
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
      ],
      //登陆流水
      linedata: {},
      rowId: "uid",
      loading: false,
      searchVal: "",
      dialogFormVisible: false,
      lockvisiable: {
        lockTableVisible: false,
        uid: "",
      },
      dialogId: "",
      listQuery: {
        pageno: 1,
        pagesize: 20,
        entpid: "*",
        order: "desc",
        // importance: undefined,
        // title: undefined,
        // type: undefined,
        // sort: '+id'
      },
      roleList: [],
      dialogData: {
        uid: "",
        visible: false,
      },
      importanceOptions: [1, 2, 3],
      calendarTypeOptions,
      sortOptions: [
        { label: "ID Ascending", key: "+id" },
        { label: "ID Descending", key: "-id" },
      ],
      statusOptions: ["published", "draft", "deleted"],
      showReviewer: false,
      temp: {
        id: undefined,
        importance: 1,
        remark: "",
        timestamp: new Date(),
        title: "",
        type: "",
        status: "published",
      },
      dialogFormVisible: false,
      dialogStatus: "",
      textMap: {
        update: "Edit",
        create: "Create",
      },
      dialogPvVisible: false,
      pvData: [],
      rules: {
        type: [
          { required: true, message: "type is required", trigger: "change" },
        ],
        timestamp: [
          {
            type: "date",
            required: true,
            message: "timestamp is required",
            trigger: "change",
          },
        ],
        title: [
          { required: true, message: "title is required", trigger: "blur" },
        ],
      },
      downloadLoading: false,
    };
  },
  async mounted () {
    await this.getData();
  },
  methods: {
    //搜索
    searchEvent (searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const searchProps = [
          "uid",
          "entpname",
          "useracct",
          "username",
          "usercell",
          "useremail",
        ];
        const filterTableData = this.allTableData.filter((item) =>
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
    async getList () {
      this.listLoading = true;
      const res = await getUserList(this.listQuery);
      const roleRes = await getRoles();
      if (res.rspcode === "00000" && roleRes.rspcode === "00000") {
        this.roleList = roleRes.list;
        this.list = res.aaData;
        this.total = Number(res.totalnum);
        this.listLoading = false;
      } else {
        this.listLoading = false;
      }
    },
    //并发锁
    getLock () {
      this.lockvisiable.lockTableVisible = true;
      // this.lockvisiable.uid = row.uid;
    },
    handleFilter () {
      this.listQuery.pageno = 1;
      this.getList();
    },
    // 新增弹窗
    addUser () {
      this.dialogData.uid = "0";
      this.dialogData.visible = true;
    },
    // 双击弹窗
    cellDBLClickEvent ({ row }) {
      this.dialogData.uid = row.uid;
      this.dialogData.visible = true;
    },
    // 删除信息
    del () {
      let data = this.selectData;
      if (data.length < 1) {
        this.$message.error("请选择一行！");
        return;
      }
      let id = data[0].uid;
      this.$confirm("确认要删除这一条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const formData = new FormData();
          formData.append("uuid", id);
          const res = await delUser(formData);
          if (res.rspcode === "00000") {
            this.$message.success("删除成功!");
            await this.getData();
          }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    // 重置某一行登录用户的密码
    async resetPwd (row) {
      const confirm = await this.$confirm(
        "重置密码后将变为默认密码，确认要重置账号[" +
        row.useracct +
        "]的密码吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      ).catch((e) => { });
      if (!confirm) return;
      const res = await resetUserpwd({ uuid: row.uid });
      if (res.rspcode !== "00000") {
        return;
      }
      this.$message.success("重置密码成功");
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
      this.$refs.accountTable.clearCurrentRow();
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
      await getUserList({
        pageno: 9999, // 前端分页时随便填，无意义
        pagesize: 0, // 表示前端分页
      })
        .then(async (res) => {
          if (res.rspcode === "00000") {
            this.allTableData = deepClone(res.aaData);
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.tablePage.totalResult = parseInt(res.iTotalRecords);
            this.searchEvent(); // 筛选
            this.selectData = [];
            this.$refs.accountTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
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
      let changeData = []
      this.searchVal ? changeData = this.tableData : changeData = tmpAllData
      const sortedData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        changeData
      ).data;
      return sortedData;
    },
    generateUserRoles (userRoles) {
      let res = "";
      let roleList = userRoles.split(",");
      for (let j = 0; j < roleList.length; j++) {
        for (let i = 0; i < this.roleList.length; i++) {
          if (this.roleList[i].gpid === roleList[j]) {
            res = res + this.roleList[i].gpname + ",";
          }
        }
      }
      return res.replace(/^,+/, "").replace(/,+$/, "");
    },
    handleModifyStatus (row, status) {
      this.$message({
        message: "操作成功",
        type: "success",
      });
      row.status = status;
    },
    resetTemp () {
      this.temp = {
        id: undefined,
        importance: 1,
        remark: "",
        timestamp: new Date(),
        title: "",
        status: "published",
        type: "",
      };
    },
    handleCreate () {
      this.resetTemp();
      this.dialogStatus = "create";
      this.dialogFormVisible = true;
      this.$nextTick(() => {
        this.$refs["dataForm"].clearValidate();
      });
    },
    createData () {
      this.$refs["dataForm"].validate((valid) => {
        if (valid) {
          this.temp.id = parseInt(Math.random() * 100) + 1024; // mock a id
          this.temp.author = "vue-element-admin";
          createArticle(this.temp).then(() => {
            this.list.unshift(this.temp);
            this.dialogFormVisible = false;
            this.$notify({
              title: "成功",
              message: "创建成功",
              type: "success",
              duration: 2000,
            });
          });
        }
      });
    },
    handleUpdate (row) {
      this.temp = Object.assign({}, row); // copy obj
      this.temp.timestamp = new Date(this.temp.timestamp);
      this.dialogStatus = "update";
      this.dialogFormVisible = true;
      this.$nextTick(() => {
        this.$refs["dataForm"].clearValidate();
      });
    },
    updateData () {
      this.$refs["dataForm"].validate((valid) => {
        if (valid) {
          const tempData = Object.assign({}, this.temp);
          tempData.timestamp = +new Date(tempData.timestamp); // change Thu Nov 30 2017 16:41:05 GMT+0800 (CST) to 1512031311464
          updateArticle(tempData).then(() => {
            const index = this.list.findIndex((v) => v.id === this.temp.id);
            this.list.splice(index, 1, this.temp);
            this.dialogFormVisible = false;
            this.$notify({
              title: "成功",
              message: "更新成功",
              type: "success",
              duration: 2000,
            });
          });
        }
      });
    },
    handleDownload () {
      this.downloadLoading = true;
      import("@/vendor/Export2Excel").then((excel) => {
        const tHeader = ["timestamp", "title", "type", "importance", "status"];
        const filterVal = [
          "timestamp",
          "title",
          "type",
          "importance",
          "status",
        ];
        const data = this.formatJson(filterVal);
        excel.export_json_to_excel({
          header: tHeader,
          data,
          filename: "table-list",
        });
        this.downloadLoading = false;
      });
    },
    formatJson (filterVal) {
      return this.list.map((v) =>
        filterVal.map((j) => {
          if (j === "timestamp") {
            return parseTime(v[j]);
          } else {
            return v[j];
          }
        })
      );
    },
    getSortClass: function (key) {
      const sort = this.listQuery.sort;
      return sort === `+${key}` ? "ascending" : "descending";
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
