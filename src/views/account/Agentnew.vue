<!--机构信息管理 add by wcy 20230704 -->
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
          empty-text="暂无数据"
          ref="xTable"
          max-height="600px"
          row-key
          @cell-dblclick="cellDBLClickEvent"
          @cell-click="changeSelectData"
          :tree-config="{ children: 'children', accordion: false }"
        >
          <vxe-table-column field="entpname" title="机构列表" tree-node>
            <template slot-scope="{ row }">
              <div style="display: flex">
                <div>{{ row.entpname }}</div>
                <div v-if="row.status == 1" style="color: red">--(已停用)</div>
              </div>
            </template>
          </vxe-table-column>
        </vxe-table>
      </div>
    </el-col>
    <el-col :span="18">
      <div style="padding-left: 5px; padding-bottom: 5px">
        <!-- 操作按钮 -->
        <vxe-toolbar
          :custom="{ immediate: true }"
          ref="xToolbar"
          :refresh="{ query: getDataFirstPage }"
        >
          <template v-slot:buttons>
            <el-button
              type="primary"
              size="mini"
              icon="fa fa-plus"
              @click="addentpmenber"
            >
              新增
            </el-button>
            <el-button
              type="danger"
              size="mini"
              icon="fa fa-trash-o"
              :disabled="delDisable"
              :title="delTitle"
              @click="delentpmenber"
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
            ref="agentTable"
            highlight-current-row
            :row-id="rowId"
            :export-config="{}"
            empty-text="暂无数据"
            :data="tableData"
            @cell-dblclick="update"
            :sort-config="{
              trigger: 'cell',
              sortMethod: tableSort,
            }"
            @cell-click="chosenData"
            v-loading="loading"
            :expand-row-keys="expandRowKeys"
          >
            <vxe-table-column
              v-for="(column, index) in tableColumnList"
              :formatter="column.field === 'status' ? statusFormatter : null"
              :key="index"
              v-bind="column"
            >
              <!-- 表格中需要塞入dom的列 -->
              <template v-slot="{ row }" v-if="column.field == 'status'">
                <el-tooltip
                  effect="light"
                  :content="row.status == 0 ? '点击停用' : '点击启用'"
                  placement="right"
                >
                  <button
                    @click.stop="() => {}"
                    style="background-color: transparent; border: transparent"
                  >
                    <el-switch
                      type="primary"
                      v-model="row.status"
                      active-value="0"
                      inactive-value="1"
                      active-color="#13ce66"
                      inactive-color="#909399"
                      @change="batchStartOrStop(row)"
                    >
                    </el-switch>
                  </button>
                </el-tooltip>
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
      </div>
    </el-col>
    <agent-dialog
      ref="agentDialog"
      @get-data="getEntpList"
      :id="dialogId"
      :originalData="originalData"
      @get-entpmenberlist="getentpmenberlist"
      :visible.sync="dialogFormVisible"
      :pentpid="dialogpentpid"
    />
  </div>
</template>

<script>
import { getEntpList, startorstop, delinfo } from "@/api/account";
import { getEntpNoChildLst } from "@/api/commonApi";
import { deepClone, paging } from "@/utils";
import AgentDialog from "@/views/account/components/AgentDialog";
import XEUtils from "xe-utils";
import { mapGetters } from "vuex";

export default {
  name: "agentinfo",
  components: {
    AgentDialog,
  },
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
        return "请选择机构！";
      }
      return "删除选中的机构";
    },
    ...mapGetters(["agentid"]),
  },
  data() {
    return {
      entpTableFilterData: [],
      expandRowKeys: [], // 需要展开的节点的唯一标识符数组
      entploading: false,
      entpTableFilter: "",
      entpTableData: [],
      allTableData: [],
      tableData: [],
      loading: false,
      rowId: "entpid",
      dialogpentpid: "",
      dialogId: "",
      dialogFormVisible: false,
      selectData: [],
      tableColumnList: [
        {
          field: "pentpid",
          title: "上级机构",
          sortable: true,
          "min-width": 50,
        },
        { field: "entpid", title: "机构编号", sortable: true, "min-width": 50 },
        {
          field: "entpname",
          title: "机构名称",
          sortable: true,
          "min-width": 130,
        },
        // {
        //   field: "custno",
        //   title: "短信账号",
        //   sortable: true,
        //   "min-width": 50,
        // },
        {
          field: "entptype",
          title: "机构类型",
          sortable: true,
          "min-width": 50,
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
          "min-width": 100,
        },
      ],
      searchVal: "",
      tablePage: {
        currentPage: 1,
        pageSize: 15,
        totalResult: 0,
      },
      entptypeLst: [
        { value: "0", label: "总行机构" },
        { value: "1", label: "法人机构" },
        { value: "2", label: "村镇银行" },
        { value: "3", label: "其他机构" },
        { value: "4", label: "网点机构" },
      ],
      userinfo: {
        entpid: "E0001",
      },
      originalData: {}, // 附属机构列表原始数据  add by csm 20240118
    };
  },
  async mounted() {
    await this.getEntpList();
    this.userinfo.entpid = this.agentid;
    await this.getentpmenberlist(this.userinfo);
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
      this.searchVal = "";
      const res = await getEntpList({
        pageno: 9999, // 前端分页时随便填，无意义
        pagesize: 0, // 表示前端分页
      });
      if (res.rspcode !== "00000") {
        this.entploading = false;
        return;
      }
      let data = res.data;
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
    //获取附属机构列表
    async getentpmenberlist(data) {
      this.originalData = data;
      this.loading = true;
      let params = {};
      if (data.entpid) {
        params.entpno = data.entpid;
      } else {
        params.entpno = data.pentpno;
      }
      const res = await getEntpNoChildLst(params);
      if (res.rspcode === "00000") {
        this.allTableData = deepClone(res.data);
        for (let i = 0; i < this.allTableData.length; i++) {
          for (let j = 0; j < this.entptypeLst.length; j++) {
            if (this.allTableData[i].entptype == this.entptypeLst[j].value) {
              this.allTableData[i].entptype = this.entptypeLst[j].label;
            }
          }
        }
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
        this.$refs.agentTable.clearCurrentRow();
      }
      this.loading = false;
    },
    //删除机构
    async delentpmenber() {
      let data = this.selectData;
      if (data.length < 1) {
        this.$message.error("请选择一行！");
        return;
      }
      var id = data.entpid;
      var pid = data.pentpid;
      this.$confirm(
        "确认要删除 [ " + data.entpid + "-" + data.entpname + " ] 机构吗？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(async () => {
          const formData = new FormData();
          formData.append("entpid", id);
          formData.append("pentpid", pid);
          const res = await delinfo(formData);
          if (res.rspcode === "00000") {
            this.$message.success("删除成功!");
          }
          await this.getentpmenberlist(this.selectData);
          await this.getEntpList();
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    //新增附属机构
    addentpmenber() {
      if (this.selectData.length != 0) {
        this.dialogpentpid = this.selectData.entpid;
      } else {
        this.dialogpentpid = "";
      }
      this.dialogFormVisible = true;
      this.dialogId = "0";
    },
    //修改
    update({ row }) {
      this.dialogFormVisible = true;
      this.dialogId = row.entpid;
    },
    // 启用|停用
    async batchStartOrStop(row) {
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
    // 排序
    tableSort({ order, property }) {
      return this.$tableSort(
        order,
        property,
        this.allTableData,
        this.$refs.agentTable.getColumns(),
        this.searchVal,
        this.tablePage.currentPage,
        this.tablePage.pageSize
      ); // 公共方法
    },
    //附属机构搜索
    searchEvent(searchVal, currentPage = 1) {
      const filterTableData = this.$searchEvent(
        this.allTableData,
        this.$refs.agentTable.getColumns(),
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
      this.$refs.agentTable.clearCurrentRow();
    },
    //切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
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
    // 回到第一页搜索  刷新按钮
    getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getentpmenberlist(this.userinfo);
    },
    //左侧双击事件
    cellDBLClickEvent({ row }) {
      this.dialogFormVisible = true;
      this.dialogId = row.entpid;
    },
    //右侧单击事件
    chosenData({ row }) {
      this.selectData = row;
    },
    //左侧单击事件
    changeSelectData({ row }) {
      this.selectData = row;
      this.getentpmenberlist(this.selectData);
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
