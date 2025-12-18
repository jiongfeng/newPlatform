<template>
  <div class="app-container">
    <el-form :model="formModel" label-width="80px"> </el-form>
    <vxe-toolbar
      :custom="{ immediate: true }"
      ref="xToolbar"
      :refresh="{ query: getDataFirstPage }"
    >
      <template v-slot:buttons>
        <el-button type="primary" size="mini" icon="fa fa-plus" @click="addLst">
          新增
        </el-button>
        <el-button
          type="primary"
          size="mini"
          icon="fa fa-edit"
          @click="getdetail"
        >
          详情
        </el-button>
        <el-button
          type="primary"
          size="mini"
          icon="fa fa-eye"
          @click="batchStartOrStop(0)"
        >
          启用
        </el-button>
        <el-button
          type="primary"
          size="mini"
          icon="fa fa-eye-slash"
          @click="batchStartOrStop(1)"
        >
          停用
        </el-button>
        <!-- <el-button type="danger"
                   size="mini"
                   icon="fa fa-trash-o"
                   :disabled="delDisable"
                   @click="delLst">
          删除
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
        ref="xTable"
        row-id="uid"
        max-height="450px"
        :column-config="{ resizable: true }"
        :export-config="{}"
        :tooltip-config="{ theme: 'light' }"
        empty-text="暂无数据"
        :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
        @cell-dblclick="cellDBLClickEvent"
        :data="tableData"
        v-loading="loading"
        @checkbox-change="selectChangeEvent"
        @checkbox-all="selectChangeEvent"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :key="index"
          v-bind="column"
        >
          <template v-slot="{ row }" v-if="column.field == '#'">
            <span title="详细" style="cursor: pointer; margin-right: 4px">
              <i
                class="el-icon-tickets"
                style="font-size: 18px; color: #1ab394"
                @click="showPhoneList(row)"
              ></i>
            </span>
            <span title="导出" style="cursor: pointer">
              <i
                class="el-icon-download"
                style="font-size: 18px; color: #1ab394"
                @click="excelExport(row.lstcode)"
              ></i>
            </span>
            <span title="导入" style="cursor: pointer; margin-left: 4px">
              <i
                class="el-icon-upload"
                style="font-size: 18px; color: #1ab394"
                @click="showDialog(row.lstcode)"
              ></i>
            </span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'branch'">
            <span
              v-if="row.branch == '*'"
              style="color: #337ab7; cursor: pointer; text-align: center"
              >*-所有机构</span
            >
            <span
              v-else
              style="color: #337ab7; cursor: pointer; text-align: center"
              :title="changebranch(row.branch)"
              >{{ row.branch }}</span
            >
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'inchnl'">
            <span
              v-if="row.inchnl == '*'"
              style="color: #337ab7; cursor: pointer"
              >*-全部渠道</span
            >
            <span
              v-else
              :title="inchlistformater(row.inchnl)"
              style="color: #337ab7; cursor: pointer"
              >{{ row.inchnl }}</span
            >
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'bcode'">
            <span
              v-if="row.bcode == '*'"
              style="color: #337ab7; cursor: pointer"
              >*-全部业务渠道</span
            >
            <span
              v-else
              :title="bcodelistformater(row.bcode)"
              style="color: #337ab7; cursor: pointer"
              >{{ row.bcode }}</span
            >
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'prdtid'">
            <span
              v-if="row.prdtid === '*'"
              style="color: #337ab7; cursor: pointer"
              >*-所有产品</span
            >
            <span v-else>{{ row.prdtid }}</span>
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'chnlno'">
            <span
              v-if="row.chnlno === '*'"
              style="color: #337ab7; cursor: pointer"
              >*-所有通道</span
            >
            <span
              v-else
              :title="chnlnolistformater(row.chnlno)"
              style="color: #337ab7; cursor: pointer"
              >{{ row.chnlno }}</span
            >
          </template>
          <!-- <template v-slot="{ row }"
                    v-else-if="column.field == 'tplnolst'">
            <span style="color: #1c84c6; cursor: pointer; text-align: center">{{ TplNoLstchange(row.tplnolst) }}</span>
          </template> -->
          <template v-slot="{ row }" v-else-if="column.field == 'state'">
            <span v-if="row.state == '0'" style="color: #1ab394">启用</span>
            <span v-else-if="row.state == '1'" style="color: #ed5666"
              >停用</span
            >
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager
        v-show="totalResult > 0"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="totalResult"
        :layouts="['Sizes', 'Total']"
        @page-change="handlePageChange"
        style="float: left"
      >
      </vxe-pager>
      <vxe-pager
        v-show="totalResult > 0"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="totalResult"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange"
      ></vxe-pager>
    </div>

    <blacklist-add-or-update-dialog
      ref="blacklistAddOrUpdateDialog"
      :id="dialogId"
      :visible.sync="dialogVisible"
      @get-data="getDataFirstPage"
      :type="this.type"
    ></blacklist-add-or-update-dialog>

    <!-- <phlstinfo-upload-dialog ref="phlstinfoUploadDialog"
                             :id="phoneId"
                             :visible.sync="dialogFormVisible"
                             @get-data="getDataFirstPage">
    </phlstinfo-upload-dialog> -->
    <phlstinfoImport-dialog
      ref="phlstinfoUploadDialog"
      :id="phoneId"
      :visible.sync="dialogFormVisible"
      @get-data="getDataFirstPage"
    >
    </phlstinfoImport-dialog>

    <phlstinfo-detail-dialog
      ref="phlstinfoDetailDialog"
      :id="detailId"
      :visible.sync="detailFormVisible"
    >
    </phlstinfo-detail-dialog>
  </div>
</template>
<script>
import {
  phtrsinfoGetlst,
  phlstinfobatchStartOrStop,
  phlstinfoDeleteinfo,
} from "@/api/PhoneList/phlstinfo.js";
import { phlstinfo_excel } from "@/utils/url";
import store from "@/store";
import blacklistAddOrUpdateDialog from "@/views/PhoneList/components/blacklistAddOrUpdateDialog";
import phlstinfoDetailDialog from "@/views/PhoneList/components/phlstinfoDetailDialog";
import phlstinfoUploadDialog from "@/views/PhoneList/components/phlstinfoUploadDialog";
import phlstinfoImportDialog from "@/views/PhoneList/components/phlstinfoImportDialog";
import { deepClone, paging } from "@/utils/index.js";
import { paramsToFormData } from "@/utils/tools";
import XEUtils from "xe-utils";
import { getEntpNoLst } from "@/utils/commonRequests";
import { getinchList, getChnlNoLst } from "@/api/commonApi";
import { getlst } from "@/api/Busscode";
export default {
  name: "phlstinfo",
  components: {
    blacklistAddOrUpdateDialog,
    phlstinfoUploadDialog,
    phlstinfoDetailDialog,
    phlstinfoImportDialog,
  },
  computed: {
    // 删除按钮是否不能使用
    delDisable() {
      let data = this.selectTableData;
      if (data.length == 0) {
        return true;
      }
      return false;
    },
    //系统渠道格式转换
    inchlistformater(row) {
      const map = new Map();
      this.inChnlListOptions.forEach((item) => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      };
    },
    //业务渠道格式转换
    bcodelistformater(row) {
      const map = new Map();
      this.inchnlLists.forEach((item) => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      };
    },
    // 机构格式转换
    changebranch(data) {
      const map = new Map();
      this.customerListOptions.forEach((item) => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      };
    },
    //退订通道格式转换
    chnlnolistformater(row) {
      const map = new Map();
      this.chnlnoLists.forEach((item) => {
        map.set(item.value, item.label);
      });
      return (data) => {
        return map.get(data) || data;
      };
    },
  },
  data() {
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
      inChnlListOptions: [],
      tableColumnList: [
        { type: "checkbox", width: "30px" },
        { field: "#", title: "操作", width: 100, align: "center" },
        { field: "branch", title: "归属机构", sortable: true },
        { field: "lstcode", title: "名单编号", sortable: true },
        { field: "lstname", title: "名单名称", sortable: true },
        { field: "prdtid", title: "短信产品", sortable: true },
        { field: "inchnl", title: "系统渠道", sortable: true },
        { field: "bcode", title: "业务渠道", sortable: true },
        { field: "chnlno", title: "退订通道", sortable: true },
        // { field: "tplnolst", title: "模板编号", sortable: true },
        { field: "state", title: "状态", sortable: true, width: 70 },
        { field: "remark", title: "备注" },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          width: 140,
        },
      ],
      formModel: {
        lstcode: "",
        lstname: "",
        custno: "",
        state: "0",
        remark: "",
        type: "",
        branch: "", // 归属机构 add by zhy 20230712
      },

      loading: false, // 表格是否加载中

      searchVal: "",

      type: "",
      dialogId: "",
      dialogVisible: false,
      // 详细
      detailId: "",
      detailFormVisible: false,
      // 导入
      phoneId: "",
      dialogFormVisible: false,
      customerListOptions: [],
      inchnlLists: [],
      chnlnoLists: [{ value: "*", label: "所有通道" }],
    };
  },
  async mounted() {
    await this.getData();
    await this.getOrgList();
    await this.getinchList();
    await this.inchnlList();
    await this.GetChnlNoLst();
  },
  methods: {
    // 搜索
    searchEvent(searchVal, currentPage = 1) {
      const filterTableData = this.$searchEvent(
        this.allTableData,
        this.$refs.xTable.getColumns(),
        this.searchVal
      ); // 公共方法
      this.tablePage.currentPage = currentPage;
      this.totalResult = filterTableData.length;
      this.tableData = paging(
        this.tablePage.currentPage,
        this.tablePage.pageSize,
        filterTableData
      ).data;
      // this.$refs.xTable.clearCurrentRow();
      this.selectTableData = [];
    },

    // 新增
    addLst() {
      this.dialogId = "0";
      this.dialogVisible = true;
      this.type = "add";
    },

    /* 双击弹窗 */
    cellDBLClickEvent({ row }) {
      this.dialogId = row.lstcode;
      this.dialogVisible = true;
      this.type = "update";
    },
    //点击详情
    getdetail() {
      if (this.selectTableData.length !== 1) {
        this.$message.error("请选择一行");
      } else {
        this.dialogId = this.selectTableData[0].lstcode;
        this.dialogVisible = true;
        this.type = "update";
      }
    },

    // 批量启用、停用
    async batchStartOrStop(data) {
      if (this.selectTableData.length <= 0) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let state = data;
      let ids = "";
      let status = "";
      for (let i = 0; i < this.selectTableData.length; i++) {
        ids += this.selectTableData[i].lstcode + ",";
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
      const res = await phlstinfobatchStartOrStop(
        paramsToFormData({
          lstcode: ids,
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
    delLst() {
      if (this.selectTableData.length <= 0) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let ids = "";
      for (let i = 0; i < this.selectTableData.length; i++) {
        ids += this.selectTableData[i].lstcode + ",";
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
          const res = await phlstinfoDeleteinfo(
            paramsToFormData({ lstcode: ids, state: "2" })
          );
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

    // 详细按钮
    showPhoneList(row) {
      this.detailId = row.lstcode;
      this.detailFormVisible = true;
    },

    // 导出按钮
    async excelExport(uid) {
      window.location.href =
        phlstinfo_excel +
        "?lstcode=" +
        uid +
        "&token=" +
        encodeURIComponent(store.getters.token);
    },

    // 导入按钮
    showDialog(uid) {
      this.phoneId = uid;
      this.dialogFormVisible = true;
    },

    /* 获取表格数据 */
    async getData() {
      this.loading = true;
      await phtrsinfoGetlst({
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
        }
        this.loading = false;
      });
    },

    /* 表格选择事件 */
    selectChangeEvent() {
      this.selectTableData = this.$refs.xTable.getCheckboxRecords();
    },
    // 切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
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
    async getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },

    // 排序
    tableSort({ order, property }) {
      return this.$tableSort(
        order,
        property,
        this.allTableData,
        this.$refs.xTable.getColumns(),
        this.searchVal,
        this.tablePage.currentPage,
        this.tablePage.pageSize
      ); // 公共方法
    },
    //获取机构列表 add by zhy 20230718
    async getOrgList() {
      await getEntpNoLst().then((res) => {
        this.customerListOptions = res;
      });
    },
    //获取系统渠道 add by zhy 20230707
    getinchList() {
      getinchList().then((res) => {
        res.data.forEach((item, index) => {
          item.value = item.inchnl;
          item.label = `${item.inchnl} -  ${item.inchnlnm}`;
        });
        this.inChnlListOptions = res.data;
      });
    },
    //新增业务渠道 add by zhy 20230731
    inchnlList() {
      getlst().then((res) => {
        res.data.forEach((item, index) => {
          item.value = item.bcode;
          item.label = `${item.bcode} - ${item.bcodenm}`;
        });
        this.inchnlLists = res.data;
      });
    },
    //获取通道列表
    async GetChnlNoLst() {
      const res = await getChnlNoLst();
      for (let i = 0; i < res.data.length; i++) {
        this.chnlnoLists.push({
          value: res.data[i].chnlno,
          label: res.data[i].chnlno + "-" + res.data[i].chnlname,
          servno: res.data[i].servno,
        });
      }
    },

    //退订模板格式转换 add by zhy 20230904
    // TplNoLstchange (data) {
    //   // 使用 trim() 方法去掉头部和尾部空格
    //   const trimmedStr = data.trim();
    //   // 使用正则表达式替换掉头部和尾部的逗号
    //   const result = trimmedStr.replace(/^,|,$/g, '');
    //   return result
    // }
  },
};
</script>

  <style scoped>
</style>
