<!--登录用户管理 add by wcy 20230801 -->
<template>
  <div class="app-container">
    <el-col :span="6">
      <div style="padding-top: 5px; padding-bottom: 5px"></div>
      <div>
        <el-input
          size="mini"
          v-model="entpTableFilter"
          placeholder="输入您想搜索的机构"
          @input="entpTableFilterInput"
        ></el-input>
      </div>
      <div>
        <vxe-table
          highlight-hover-row
          highlight-current-row
          size="mini"
          row-id="id"
          border
          align="left"
          resizable
          auto-resize
          :data="entpTableFilterData"
          v-loading="entploading"
          ref="xTable"
          max-height="600px"
          row-key
          @cell-click="getentpuserlist"
          :tree-config="{ children: 'children', accordion: false }"
        >
          <vxe-table-column field="entpname" title="机构列表" tree-node>
          </vxe-table-column>
        </vxe-table>
      </div>
    </el-col>
    <el-col :span="18">
      <div style="padding-left: 5px; padding-bottom: 5px">
        <vxe-toolbar
          :custom="{ immediate: true }"
          ref="xToolbar"
          export
          :refresh="{ query: getDataFirstPage }"
        >
          <template v-slot:buttons>
            <el-button
              type="primary"
              size="mini"
              icon="fa fa-plus"
              @click="adduser"
            >
              新增
            </el-button>
            <el-button
              type="danger"
              size="mini"
              icon="fa fa-trash-o"
              :disabled="delDisable"
              :title="delTitle"
              @click="deluser"
            >
              删除
            </el-button>
            <!-- <el-button
              type="primary"
              size="mini"
              icon="fa fa-lock"
              @click="getLock"
            >
              并发锁
            </el-button> -->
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
            ref="userTable"
            highlight-current-row
            :row-id="rowId"
            :export-config="{
              filename: '表格导出',
              modes: ['all'],
              columnFilterMethod: (v) => v.column.property,
              data: usertableData,
            }"
            empty-text="暂无数据"
            :data="tableData"
            :sort-config="{
              trigger: 'cell',
              sortMethod: tableSort,
            }"
            @cell-dblclick="update"
            @cell-click="chosenData"
            v-loading="userloding"
          >
            <vxe-table-column
              title="操作"
              width="100"
              align="center"
              field="operation"
            >
              <template v-slot="{ row }">
                <vxe-button
                  type="text"
                  icon="fa fa-retweet"
                  @click="resetPwd(row)"
                  title="重置密码"
                  style="color: #409eff; font-size: 16px"
                ></vxe-button>
              </template>
            </vxe-table-column>
            <vxe-table-column
              v-for="(column, index) in tableColumnList"
              :formatter="column.field === 'status' ? statusFormatter : null"
              :key="index"
              v-bind="column"
            >
              <!-- 表格中需要塞入dom的列 -->
              <template v-slot="{ row }" v-if="column.field == 'status'">
                <span v-if="row.status == 0" style="color: #1ab394">启用</span>
                <span v-else style="color: red">停用</span>
              </template>
            </vxe-table-column>
          </vxe-table>
          <vxe-pager
            v-show="tablePage.totalResult > 0"
            size="mini"
            :current-page="tablePage.currentPage"
            :page-size="tablePage.pageSize"
            :total="tablePage.totalResult"
            :layouts="['Sizes', 'Total']"
            @page-change="handlePageChange"
            style="float: left"
          >
          </vxe-pager>
          <vxe-pager
            v-show="tablePage.totalResult > 0"
            size="mini"
            :current-page="tablePage.currentPage"
            :page-size="tablePage.pageSize"
            :total="tablePage.totalResult"
            :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
            @page-change="handlePageChange"
          >
          </vxe-pager>
        </div>
        <accountDialog
          ref="userDialog"
          :uid="dialogData.uid"
          :newentpno="newentpno"
          :oriangeRow="oriangeRow"
          @passwords="passwordShow"
          @get-entpuserlist="getentpuserlist"
          :visible.sync="dialogData.visible"
        ></accountDialog>
        <passwordDialog
          ref="psdDialog"
          :visible.sync="psdvisible"
          :usernames="usernames"
        ></passwordDialog>
      </div>
    </el-col>
  </div>
</template>

<script>
import { getUserLstByEntp } from "@/api/commonApi";
import { getEntpList } from "@/api/account";
import { delUser, resetUserpwd, getUserList } from "@/api/user";
import { getRoles } from "@/api/role";
import accountDialog from "@/views/account/components/accountDialog";
import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";
import passwordDialog from "@/views/account/components/passwordDialog";
import { mapGetters } from "vuex";

export default {
  name: "accountinfo",
  components: { accountDialog, passwordDialog },
  computed: {
    // 删除按钮是否不能使用
    delDisable() {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    // 删除按钮的title
    delTitle() {
      let data = this.selectData;
      if (data.length == 0) {
        return "请选择登录用户！";
      }
      return "删除选中的登录用户";
    },
    ...mapGetters(["agentid"]),
  },
  data() {
    return {
      entpTableFilter: "",
      entpTableData: [],
      entpTableFilterData: [],
      entploading: false,
      tableData: [],
      usertableData: [],
      rowId: "uid",
      searchVal: "",
      selectData: [],
      tableColumnList: [
        // {
        //   field: "uid",
        //   title: "用户",
        //   sortable: true,
        //   "min-width": 100,
        // },
        {
          field: "entpname",
          title: "归属机构",
          sortable: true,
          "min-width": 140,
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
      userloding: false,
      tablePage: {
        currentPage: 1,
        pageSize: 15,
        totalResult: 0,
      },
      listQuery: {
        pageno: 1,
        pagesize: 15,
        entpid: "*",
        order: "desc",
      },
      dialogData: {
        uid: "",
        visible: false,
      },
      psdvisible: false, // 新增机构后显示默认密码弹窗 add by zhy 20231010
      newentpno: "", //新增字段传入新增弹窗
      usernames: "", //登录用户名
      userinfo: {
        entpid: "E0001",
      },
      oriangeRow: {}, // add by csm 20240118
    };
  },
  async mounted() {
    await this.getEntpList();
    this.userinfo.entpid = this.agentid;
    await this.getentpuserlist({ row: this.userinfo });
    // await this.getList();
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
    //获取机构列表
    async getEntpList() {
      this.entploading = true;
      const res = await getEntpList({
        pageno: 9999, // 前端分页时随便填，无意义
        pagesize: 0, // 表示前端分页
      });
      if (res.rspcode !== "00000") {
        this.entploading = false;
        return;
      }
      let data = res.data;
      // 用户数据过滤 只展示启用的用户数据 add by syb 2021017
      data.filter(function (item, index, array) {
        if (item.status == "1") {
          data = data.filter((element) => element.pentpno != item.entpid);
          data = data.filter((element) => element.entpid != item.entpid);
        }
      });
      for (let i = 0; i < data.length; i++) {
        data[i].entpname = data[i].entpid + "-" + data[i].entpname;
        data[i].sort = Number(data[i].sort);
      }
      this.entpTableData = XEUtils.toArrayTree(data, {
        key: "entpid",
        parentKey: "pentpno",
        children: "children",
        sortKey: {
          field: "entpid",
        },
      });
      this.entpTableFilterData = deepClone(this.entpTableData);
      this.entploading = false;
    },
    //获取机构附属登录用户列表
    async getentpuserlist({ row }) {
      this.oriangeRow = row; // add by csm 20240118
      this.userloding = true;

      // 清空右边表格状态
      this.searchVal = "";
      this.selectData = [];
      this.$refs.userTable.clearCurrentRow();

      this.newentpno = row.entpid;
      if (row.loginacct) {
        this.usernames = row.loginacct;
      }
      const res = await getUserLstByEntp({ entpno: row.entpid });
      if (res.rspcode == "00000") {
        for (let i = 0; i < res.aaData.length; i++) {
          res.aaData[i].entpname =
            res.aaData[i].entpno + "-" + res.aaData[i].entpname;
        }
        this.usertableData = deepClone(res.aaData);
        this.usertableData.sort((a, b) => {
          return b.lasttime.localeCompare(a.lasttime);
        });
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.usertableData
        ).data; // 前端分页
        this.tablePage.totalResult = parseInt(res.iTotalRecords);
      }
      this.userloding = false;
    },
    //获取全部登录用户
    async getList() {
      this.userloding = true;
      const res = await getUserList(this.listQuery);
      const roleRes = await getRoles();
      if (res.rspcode === "00000" && roleRes.rspcode === "00000") {
        for (let i = 0; i < res.aaData.length; i++) {
          res.aaData[i].entpname =
            res.aaData[i].entpno + "-" + res.aaData[i].entpname;
        }
        this.usertableData = deepClone(res.aaData);
        this.usertableData.sort((a, b) => {
          return b.lasttime.localeCompare(a.lasttime);
        });
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.usertableData
        ).data; // 前端分页
        this.tablePage.totalResult = parseInt(res.iTotalRecords);
        // this.searchEvent(); // 筛选
        this.selectData = [];
      }
      this.userloding = false;
    },
    //机构搜索
    entpTableFilterInput(entpTableFilter, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.entpTableFilter)
        .trim()
        .toLowerCase();
      if (filterName) {
        const options = { children: "children" };
        const searchProps = ["entpname"];
        const rest = XEUtils.searchTree(
          this.entpTableData,
          (item) =>
            searchProps.some(
              (key) =>
                XEUtils.toValueString(item[key])
                  .toLowerCase()
                  .indexOf(filterName) > -1
            ),
          options
        );
        this.entpTableFilterData = rest;
        // 搜索之后默认展开所有子节点
        this.$nextTick(() => {
          this.$refs.xTable.setAllTreeExpand(true);
        });
      } else {
        this.entpTableFilterData = this.entpTableData;
      }
    },
    //登录用户搜索
    searchEvent(searchVal, currentPage = 1) {
      const filterTableData = this.$searchEvent(
        this.usertableData,
        this.$refs.userTable.getColumns(),
        this.searchVal
      ); // 公共方法
      this.tablePage.currentPage = currentPage;
      this.tablePage.totalResult = filterTableData.length;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        filterTableData
      ).data;
      this.selectData = [];
      this.$refs.userTable.clearCurrentRow();
    },
    // 排序
    tableSort({ order, property }) {
      return this.$tableSort(
        order,
        property,
        this.usertableData,
        this.$refs.userTable.getColumns(),
        this.searchVal,
        this.tablePage.currentPage,
        this.tablePage.pageSize
      ); // 公共方法
    },
    // 重置某一行登录用户的密码
    async resetPwd(row) {
      const confirm = await this.$confirm(
        "重置密码后将变为随机密码，确认要重置账号[" +
          row.useracct +
          "]的密码吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      ).catch((e) => {});
      if (!confirm) return;
      const res = await resetUserpwd({ uuid: row.uid });
      if (res.rspcode !== "00000") {
        return;
      }
      if (row.useracct) {
        this.usernames = row.useracct;
      }
      this.psdvisible = true;
      this.$message.success("重置密码成功");
    },
    // 回到第一页搜索
    getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getentpuserlist({ row: this.userinfo });
    },
    //新增登录用户
    adduser() {
      this.dialogData.uid = "0";
      this.dialogData.visible = true;
    },
    //删除登录用户
    deluser() {
      let data = this.selectData;
      if (data.length < 1) {
        this.$message.error("请选择一行！");
        return;
      }
      let id = data.uid;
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
            await this.getentpuserlist({ row: this.userinfo });
          }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    //修改登录用户
    update({ row }) {
      this.dialogData.uid = row.uid;
      this.dialogData.visible = true;
    },
    //并发锁，暂时不用，30秒自动解除
    // getLock() {},
    //切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        this.usertableData
      ).data; // 前端分页
      this.searchEvent(this.searchVal, currentPage); // 筛选
    },
    //右侧单机事件
    chosenData({ row }) {
      this.selectData = row;
      this.newentpno = row.entpno;
    },
    passwordShow() {
      this.psdvisible = true;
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
