<template>
  <div class="app-container">
    <el-row>
      <!--操作按钮-->
      <vxe-toolbar ref="xToolbar" :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-dropdown @command="selectPrmtp">
            <el-button size="mini" style="margin-right: 10px">
              {{ radio }}<i class="el-icon-arrow-down el-icon--right"></i>
            </el-button>

            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                v-for="(item, index) in showModel.prmTpList"
                :key="index"
                :command="item.value"
              >
                {{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-plus"
            @click="handleAddRole"
            >新增
          </el-button>

          <el-button
            type="danger"
            size="mini"
            icon="fa fa-trash-o"
            :disabled="delDisable"
            :title="delTitle"
            @click="delInfo"
            >删除
          </el-button>

          <el-input
            v-model="searchVal1"
            size="mini"
            @input="searchEvent1"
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
      <!-- 表格本体 -->
      <vxe-table
        highlight-hover-row
        v-if="activeName == 'first'"
        size="mini"
        border
        row-key
        show-overflow
        stripe
        round
        auto-resize
        ref="xTable"
        row-id="id"
        highlight-current-row
        @current-change="selectChangeEvent"
        :export-config="{}"
        :tooltip-config="{ theme: 'light' }"
        empty-text="暂无数据"
        :data="tableData"
        :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
        @cell-dblclick="cellDBLClickEvent"
        v-loading="loading"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :key="index"
          v-bind="column"
        >
          <!-- 表格中需要塞入dom的列 -->
          <template v-slot="{ row }" v-if="column.field == 'prmtp'">
            <span>{{prmtpFormat(row.prmtp)}}</span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'prmfmt'">
            <div v-for="(item, index) in showModel.prmFmtList" :key="index">
              <span v-if="item.value == row.prmfmt">{{ item.label }}</span>
            </div>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'state'">
            <span v-if="row.state == 0" style="color: #1ab394">启用</span>
            <span v-else-if="row.state == 1" style="color: #ed5666">停用</span>
            <span v-else style="color: #ed5666">异常</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <!-- 表格分页器 -->
      <vxe-pager
        v-show="total > 0"
        size="mini"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        :layouts="['Sizes', 'Total']"
        @page-change="handlePageChange"
        style="float: left"
      ></vxe-pager>
      <vxe-pager
        v-show="total > 0"
        size="mini"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange"
      ></vxe-pager>
    </el-row>
    <sysconfig-dialog
      ref="sysconfigDialog"
      @get-data="getData"
      :myprmtp="diaprmtp"
      :myprmcode="diaprmcode"
      :type="type"
      :prmtplist="showModel.prmTpList.filter((x) => x.value != '')"
      :visible.sync="dialogFormVisible"
    ></sysconfig-dialog>
  </div>
</template>

<script>
import { getDelSysPrm, getSysPrmLst } from "@/api/sysconfig";
import SysconfigDialog from "./components/SysconfigDialog";
import { deepClone, paging } from "@/utils";
import XEUtils from "xe-utils";

export default {
  name: "sysconfig",
  components: { SysconfigDialog },
  mounted() {
    this.getData();
  },
  computed: {
    // 删除按钮禁用状态
    delDisable() {
      let data = this.selectData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },

    // 删除按钮title
    delTitle() {
      let data = this.selectData;
      if (data.length == 0) {
        return "请选择运行参数！";
      }
      return "删除选中的运行参数";
    },
  },
  data() {
    return {
      //控制两个panel
      activeName: "first",
      // 用户配置表格数据
      tableColumnList: [
        { field: "prmtp", title: "参数类别", sortable: true },
        { field: "prmcode", title: "变量代码", sortable: true },
        { field: "prmfmt", title: "参数类型", sortable: true },
        { field: "prmnm", title: "变量名称", sortable: true, "min-width": 160 },
        {
          field: "prmval",
          title: "变量定义",
          sortable: true,
          "min-width": 160,
        },
        {
          field: "state",
          title: "状态",
          sortable: true,
          type: "html",
          width: 100,
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          width: 180,
        },
      ],

      selectData: [], //单击行数组
      loading: false,
      total: 0,
      pageSize: 10,
      currentPage: 1,
      tableData: [],
      searchTableData1: [],
      allTableData: [],

      //表格二参数
      loading2: false,
      systotal: 0,
      pageSize2: 10,
      currentPage2: 1,
      sysPrmData: [],
      allsysPrmData: [],
      searchTableData2: [],

      // 弹窗参数
      dialogFormVisible: false,
      diaprmtp: "",
      diaprmcode: "",

      // 搜索
      searchVal1: "",
      searchVal2: "",

      // 下拉菜单参数

      prmtp: "",
      radio: "全部",
      showModel: {
        // 表格参数内数据处理
        prmTpList: [
          { value: "", label: "全部" },
          { value: "SYS", label: "系统参数" }, //del by zzw 20190322
          { value: "RUN", label: "运行参数" },
          { value: "WARN", label: "预警参数" },
          { value: "FlPrm", label: "号码文件" },
          { value: "SYSIP", label: "系统IP" },
          { value: "CUSTLVL", label: "账号等级" },
          { value: "CUSTLP", label: "机构类型" },
          { value: "CUSTINDY", label: "机构行业" },
          { value: "FTP", label: "FTP参数" },
          { value: "CONTREPL", label: "内容替换" }, // add by sys 20250710
        ],
        prmFmtList: [
          { value: "0", label: "任意" },
          { value: "1", label: "字符串" },
          { value: "2", label: "整型" },
          { value: "3", label: "浮点" },
          { value: "4", label: "含中文字符串" },
          { value: "5", label: "不含中文字符串" },
        ],
      },
      type: "add",
    };
  },
  methods: {
    // tab 标签页切换事件
    tabClick(tab) {
      switch (tab.name) {
        case "second":
          this.getSysLst();
          break;
        default:
          break;
      }
    },
    prmtpFormat(val) {
      switch (val) {
        case "SYS":
          return "系统参数";
        case "RUN":
          return "运行参数";
        case "WARN":
          return "预警参数";
        case "FlPrm":
          return "号码文件";
        case "SYSIP":
          return "系统IP";
        case "CUSTLVL":
          return "账号等级";
        case "CUSTLP":
          return "机构类型";
        case "CUSTINDY":
          return "机构行业";
        case "FTP":
          return "FTP参数";
        case "CONTREPL":
          return "内容替换";
        default:
          return "";
      }
    },
    prmfmtFormat(val) {
      switch (val) {
        case "0":
          return "任意";
        case "1":
          return "字符串";
        case "2":
          return "整型";
        case "3":
          return "浮点";
        case "4":
          return "含中文字符串";
        case "5":
          return "不含中文字符串";
        default:
          return "";
      }
    },
    // 用户配置表格搜索事件
    searchEvent1(searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal1)
        .trim()
        .toLowerCase();

      if (filterName) {
        const filterRE = /filterName/gi;
        // const filterRE = new RegExp(filterName, 'gi')
        const searchProps = ["prmtp", "prmcode", "prmfmt", "prmnm", "prmval"];
        let filterTableData = this.allTableData.filter((item) =>
          searchProps.some((key) => {
            if (key == "prmtp") {
              let prmtpStr = this.prmtpFormat(item[key]);
              return prmtpStr.toLowerCase().indexOf(filterName) > -1;
            } else if (key == "prmfmt") {
              let prmfmtStr = this.prmfmtFormat(item[key]);
              return prmfmtStr.toLowerCase().indexOf(filterName) > -1;
            } {
              return XEUtils.toValueString(item[key]).toLowerCase().indexOf(filterName) > -1;
            }
          })
        );

        this.searchData = filterTableData;
        this.currentPage = currentPage;
        this.total = filterTableData.length;
        this.tableData = paging(
          currentPage,
          this.pageSize,
          filterTableData
        ).data; // 前端分页
      } else {
        this.currentPage = currentPage;
        this.tableData = paging(
          currentPage,
          this.pageSize,
          this.allTableData
        ).data; // 前端分页
        this.total = this.allTableData.length;
      }
      this.selectData = [];
    },
    // 系统参数表格搜索事件
    searchEvent2(searchVal, currentPage = 1) {
      const filterName = XEUtils.toValueString(this.searchVal2)
        .trim()
        .toLowerCase();
      if (filterName) {
        const filterRE = /filterName/gi;
        // const filterRE = new RegExp(filterName, 'gi')
        const searchProps = ["prmtp", "prmcode", "prmnm", "prmval"];
        this.searchTableData2 = this.allsysPrmData.filter((item) =>
          searchProps.some(
            (key) =>
              XEUtils.toValueString(item[key])
                .toLowerCase()
                .indexOf(filterName) > -1
          )
        );

        this.currentPage2 = currentPage;
        this.systotal = this.searchTableData2.length;
        this.sysPrmData = paging(
          currentPage,
          this.pageSize2,
          this.searchTableData2
        ).data; // 前端分页
      } else {
        this.searchTableData2 = this.allsysPrmData;
        this.currentPage2 = currentPage;
        this.sysPrmData = paging(
          currentPage,
          this.pageSize2,
          this.allsysPrmData
        ).data; // 前端分页
        this.systotal = this.allsysPrmData.length;
      }
      this.selectData = [];
    },
    /*删除信息*/
    async delInfo() {
      const data = this.selectData;
      if (data.length < 1) {
        this.$message.error("请选择一行！");
        return;
      }
      const prmcodes = data[0].prmtp + ":" + data[0].prmcode;
      const confirm = await this.$confirm("确定要删除这1条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).catch((e) => {});
      if (!confirm) return;
      let ss = new FormData();
      ss.append("prmcodes", prmcodes);
      const res = await getDelSysPrm(ss);
      if (res.rspcode !== "00000") {
        return;
      }
      this.$message.success("删除成功");
      await this.getData();
    },
    // 双击详情事件
    cellDBLClickEvent({ row }) {
      this.diaprmtp = row.prmtp;
      this.diaprmcode = row.prmcode;
      this.type = "update";
      this.dialogFormVisible = true;
    },

    //新增按钮
    handleAddRole() {
      if (!this.prmtp) {
        this.$message.error("请选择一个参数类别！");
        return;
      }
      this.diaprmtp = this.prmtp;
      this.diaprmcode = "0";
      this.type = "add";
      this.dialogFormVisible = true;
    },

    // 表格单选事件
    selectChangeEvent({ row }) {
      this.selectData = [row];
    },
    // 回到第一页搜索
    async getDataFirstPage() {
      this.searchVal1 = "";
      this.currentPage = 1;
      this.getData();
    },
    //获取用户配置表格
    async getData() {
      this.loading = true;
      this.searchVal1 = "";
      const res = await getSysPrmLst({
        pageno: this.currentPage,
        pagesize: 0,
        prmtp: this.prmtp,
        fedit: 1,
      });
      if (!res.totalnum) {
        this.total = 0;
      } else {
        this.total = Number(res.totalnum);
      }

      this.allTableData = deepClone(res.data);
      this.allTableData.sort((a, b) => {
        return b.lasttime.localeCompare(a.lasttime);
      });
      for (let i = 0; i < this.allTableData.length; i++) {
        this.allTableData[i].id =
          this.allTableData[i].prmtp + "-" + this.allTableData[i].prmcode;
      }
      this.tableData = paging(
        this.currentPage,
        this.pageSize,
        this.allTableData
      ).data; // 前端分页
      this.searchEvent1();
      this.selectData = [];
      this.$refs.xTable.clearCurrentRow();
      this.loading = false;
    },
    //系统参数
    async getSysLst() {
      this.loading2 = true;
      this.searchVal2 = "";
      const sys = await getSysPrmLst({
        pageno: this.currentPage2,
        pagesize: 0,
        fedit: 0,
      });
      if (!sys.totalnum) {
        this.systotal = 0;
      } else {
        this.systotal = Number(sys.totalnum);
      }

      this.allsysPrmData = deepClone(sys.data);
      this.sysPrmData = paging(
        this.currentPage2,
        this.pageSize2,
        this.allsysPrmData
      ).data; // 前端分页
      this.searchEvent2();
      this.loading2 = false;
    },
    /*启用或停用*/
    async batchStartOrStop(row) {
      const formData = new FormData();
      formData.append("prmcodes", row.prmtp + ":" + row.prmcode);
      formData.append("state", row.state);
      await uptstate(formData)
        .then(async (res) => {
          if (res.rspcode === "00000") {
            if (row.state == 0) {
              this.$message.success("启用成功！");
            } else {
              this.$message.success("停用成功！");
            }
          }
        })
        .catch((err) => {
          // 错误的情况，状态要改回去
          row.state = row.state == 0 ? "1" : "0";
        });
    },

    //切换下拉按钮
    selectPrmtp(command) {
      this.currentPage = 1;
      this.prmtp = command;
      for (let i = 0; i < this.showModel.prmTpList.length; i++) {
        if (command === this.showModel.prmTpList[i].value) {
          this.radio = this.showModel.prmTpList[i].label;
          this.prmtp = this.showModel.prmTpList[i].value;
          this.getData();
        }
      }
    },

    // 用户配置页码切换事件
    async handlePageChange({ currentPage, pageSize }) {
      this.currentPage = currentPage;
      this.pageSize = pageSize;
      this.tableData = paging(
        this.currentPage,
        this.pageSize,
        this.allTableData
      ).data; // 前端分页
      this.searchEvent1(this.searchVal1, currentPage); // 筛选
      this.selectData = [];
      this.$refs.xTable.clearCurrentRow();
      // await this.getData();
    },

    // 系统参数页码切换事件
    async handlePageChange2({ currentPage, pageSize }) {
      this.currentPage2 = currentPage;
      this.pageSize2 = pageSize;
      this.sysPrmData = paging(
        this.currentPage2,
        this.pageSize2,
        this.allsysPrmData
      ).data; // 前端分页
      this.searchEvent2(this.searchVal2, currentPage); // 筛选
      // await this.getSysLst();
    },

    // 排序
    tableSort({ order, property }) {
      let searchData = [];
      if (this.searchVal1) searchData = this.searchData;
      else searchData = this.allTableData;

      const tmpAllData = deepClone(
        searchData.slice().sort((a, b) => {
          if (order == "asc") {
            return a[property].localeCompare(b[property]);
          } else {
            return b[property].localeCompare(a[property]);
          }
        })
      );

      const sortedData = paging(this.currentPage, this.pageSize, tmpAllData).data;
      return sortedData;
    },
    tableSort2({ order, property }) {
      let currentPage = this.currentPage2;
      let pagesize = this.pageSize2;
      return this.$tableSort(
        order,
        property,
        this.searchTableData2,
        this.tableData,
        this.searchVal,
        currentPage,
        pagesize
      ); // 公共的方法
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
