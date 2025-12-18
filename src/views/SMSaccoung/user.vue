<template>
  <div class="app-container">
    <div>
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
            @click="increase"
          >
            新增
          </el-button>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-edit"
            @click="getdetail"
          >
            编辑
          </el-button>
          <el-button
            type="danger"
            size="mini"
            icon="fa fa-trash-o"
            :disabled="delDisable"
            :title="delTitle"
            @click="delInfo"
          >
            删除
          </el-button>
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-edit"
            @click="showProductDialog2"
          >
            添加产品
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
      <!-- 表格本体 -->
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
        @current-change="selectChangeEvent"
        :export-config="{}"
        empty-text="暂无数据"
        :data="tableData"
        :sort-config="{
          trigger: 'cell',
          sortMethod: tableSort,
        }"
        @cell-dblclick="upDate"
        v-loading="loading"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :key="index"
          :formatter="column.field === 'state' ? statusFormatter : null"
          v-bind="column"
        >
          <template v-slot="{ row }" v-if="column.field == 'operation'">
            <span
              title="添加短信产品"
              style="cursor: pointer; margin-right: 5px"
            >
              <i
                class="el-icon-edit-outline"
                @click="showProductDialog(row)"
              ></i>
            </span>

            <el-popover
              placement="right"
              min-width="320"
              trigger="click"
              popper-class="user-popover"
            >
              <div class="popover-content" v-if="isShow">
                <div
                  v-if="
                    row.inttp == 'SMGP' ||
                    row.inttp == 'CMPP2' ||
                    row.inttp == 'CMPP3' ||
                    row.inttp == 'SGIP'
                  "
                >
                  <table>
                    <tr>
                      <td>
                        <span class="popover-label">IP地址&emsp;：</span
                        >{{ custInfo.ip }}
                      </td>
                      <td>
                        <span class="popover-label">端&emsp;口：</span
                        >{{ custInfo.port }}
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <span class="popover-label">接入码&emsp;：</span
                        >{{ custInfo.extrano }}
                      </td>
                      <td>
                        <span class="popover-label">可拓展：</span
                        >{{ custInfo.selfextlen
                        }}<span style="color: orange">位</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <span class="popover-label">用户名&emsp;：</span
                        >{{ custInfo.custno }}
                      </td>
                      <td>
                        <span class="popover-label">密&emsp;码：</span
                        >{{ custInfo.custscrt }}
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <span class="popover-label">链路数&emsp;：</span>{{ 1 }}
                      </td>
                      <td>
                        <span class="popover-label">速&emsp;度：</span
                        >{{ custInfo.ipspeed }}
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <span class="popover-label">业务类型：</span
                        >{{ custInfo.defprdt }}
                      </td>
                    </tr>
                    <tr>
                      <td colspan="2">
                        <span class="popover-label">绑定IP&emsp;：</span
                        >{{ custInfo.iplist.replace(/[,]/g) }}
                      </td>
                    </tr>
                  </table>
                </div>
                <div v-else>
                  <table>
                    <tr>
                      <td colspan="2">
                        <span class="popover-label">URL地址：</span
                        >{{ custInfo.iurl }}
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <span class="popover-label">接入码&emsp;：</span
                        >{{ custInfo.extrano }}
                      </td>
                      <td>
                        <span class="popover-label">可拓展：</span
                        >{{ custInfo.selfextlen
                        }}<span style="color: orange">位</span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <span class="popover-label">用户名&emsp;：</span
                        >{{ custInfo.custno }}
                      </td>
                      <td>
                        <span class="popover-label">密&emsp;码：</span
                        >{{ custInfo.custscrt }}
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <span class="popover-label">链路数&emsp;：</span>{{ 1 }}
                      </td>
                      <td>
                        <span class="popover-label">速&emsp;度：</span
                        >{{ custInfo.ipspeed }}
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <span class="popover-label">业务类型：</span
                        >{{ custInfo.defprdt
                        }}<span style="color: orange">(可为空)</span>
                      </td>
                    </tr>
                    <tr>
                      <td colspan="2">
                        <span class="popover-label">绑定IP&emsp;：</span
                        >{{ custInfo.iplist.replace(/[,]/g) }}
                      </td>
                    </tr>
                  </table>
                </div>
              </div>
            </el-popover>
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'custlvl'">
            <span v-if="row.custlvl === '1'">LVL01</span>
            <span v-else-if="row.custlvl === '2'">LVL02</span>
            <span v-else-if="row.custlvl === '3'">LVL03</span>
            <span v-else-if="row.custlvl === '4'">LVL04</span>
            <span v-else-if="row.custlvl === '5'">LVL05</span>
            <span v-else>{{ row.custlvl }}</span>
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'extrano'">
            <span v-if="row.realext" style="color: #409eff" title="实际扩展">{{
              row.realext
            }}</span>
            <span v-else title="平台扩展">{{ row.extrano }}</span>
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'feetp'">
            <span v-if="row.feetp === ''"></span>
            <span v-else-if="row.feetp.substr(0, 1) == '0'">混合计费</span>
            <span v-else-if="row.feetp.substr(0, 1) == '1'">预付费</span>
            <span v-else-if="row.feetp.substr(0, 1) == '2'">后付费</span>
            <span v-else></span>
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'defchnlgrp'">
            <!-- <div v-html="defchnlgrpFormatter(row)"></div> -->
            <!-- <span v-if="row.routetp == '1'">{{
              vldacctFormatter(row.defchnlgrp, "chnl")
            }}</span> -->
            <span>{{ vldacctFormatter(row.defchnlgrp, "grp") }}</span>
          </template>

          <template v-slot="{ row }" v-else-if="column.field == 'state'">
            <el-tooltip
              effect="light"
              :content="row.state == 0 ? '点击停用' : '点击启用'"
              placement="right"
            >
              <button
                @click.stop="() => {}"
                style="background-color: transparent; border: transparent"
              >
                <el-switch
                  v-model="row.state"
                  @change="batchStartOrStop(row)"
                  active-value="0"
                  inactive-value="1"
                  active-color="#13ce66"
                  inactive-color="#909399"
                >
                </el-switch>
              </button>
            </el-tooltip>
          </template>
        </vxe-table-column>
      </vxe-table>

      <vxe-pager
        align="left"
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
        align="right"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        :total="tablePage.totalResult"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange"
      >
      </vxe-pager>
    </div>

    <user-add-or-update-dialog
      ref="userAddOrUpdateDialog"
      :visible.sync="dialogVisible"
      :id="dialogId"
      @get-data="getDataFirstPage"
    />

    <user-product-dialog
      ref="productDialog"
      :visible.sync="productDialogVisible"
      :id="dialogId"
      @get-data="getDataFirstPage"
    />
    <user-productnew-dialog
      ref="productnewDialog"
      :visible.sync="productDialognewVisible"
      @get-data="getDataFirstPage"
    />
  </div>
</template>

<script>
import { getCustLst, getChnlNoLst } from "@/api/commonApi";
import { deepClone, paging } from "@/utils";
import { delinfo, startorstop } from "@/api/SMSaccoung/user";
// import {  getnodeinfo } from "@/api/SMSaccoung/user"; 疑似没在使用 add by zhy 20230814
import UserProductDialog from "@/views/SMSaccoung/components/UserProductDialog";
import UserProductnewDialog from "@/views/SMSaccoung/components/UserProductnewDialog";
import UserAddOrUpdateDialog from "@/views/SMSaccoung/components/UserAddOrUpdateDialog";
import XEUtils from "xe-utils";
import { getlist } from "@/api/SMSchannel/channel";
import { getrchnlgrplist, getmemberlist } from "@/api/SMSchannel/channelGroup";

export default {
  name: "user",
  components: {
    UserProductDialog,
    UserAddOrUpdateDialog,
    UserProductnewDialog,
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
  },
  data() {
    return {
      tablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      },
      allTableData: [],
      tableData: [],
      selectData: [],
      tableColumnList: [
        {
          field: "operation",
          title: "操作",
          visible: true,
          sortable: false,
          "min-width": 40,
          type: "html",
          align: "center",
        },
        {
          field: "entpname",
          title: "默认归属机构",
          visible: true,
          sortable: true,
          "min-width": 230,
        },
        {
          field: "custno",
          title: "账号",
          visible: true,
          sortable: true,
          "min-width": 80,
        },
        {
          field: "custname",
          title: "名称",
          visible: true,
          sortable: true,
          "min-width": 90,
        },
        {
          field: "custlvl",
          title: "等级",
          visible: false,
          sortable: true,
          "min-width": 70,
          type: "html",
        },
        {
          field: "extrano",
          title: "平台扩展号",
          visible: true,
          sortable: true,
          "min-width": 140,
          type: "html",
        },
        {
          field: "feetp",
          title: "计费方式",
          visible: false,
          sortable: true,
          "min-width": 90,
          type: "html",
        },
        {
          field: "defchnlgrp",
          title: "默认通道(组)",
          visible: true,
          sortable: true,
          "min-width": 120,
          type: "html",
        },
        {
          field: "state",
          title: "状态",
          visible: true,
          sortable: true,
          "min-width": 70,
          align: "center",
          type: "html",
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          visible: true,
          sortable: true,
          "min-width": 140,
        },
        {
          field: "remark",
          title: "备注",
          visible: true,
          sortable: false,
          "min-width": 80,
        },
      ],
      rowId: "custno",
      loading: false,

      searchVal: "",

      showModel: {
        rchnlgrpList: [], // 包含通道的通道组列表
        chnlList: [], // 通道列表
        chnlgrpList: [], // 通道组列表
      },

      custInfo: {},
      isShow: false,

      dialogVisible: false,
      productDialogVisible: false,
      productDialognewVisible: false,
      dialogId: "",
      channelListOptions: [],
    };
  },
  mounted() {
    this.getChnlList();
    this.getChnlgrpList();
    this.getGrpMember();
    this.getData();
    this.GetChnlNoLst();

    if (this.$route.params.custno) {
      this.upDate({ row: this.$route.params });
    }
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
    // 搜索
    searchEvent(searchVal, currentPage = 1) {
      const filterTableData = this.$searchEvent(
        this.allTableData,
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
      // this.$refs.userTable.clearCheckboxRow();
    },

    // 新增
    increase() {
      this.dialogVisible = true;
      this.dialogId = "0";
    },
    // 修改
    upDate({ row }) {
      this.dialogVisible = true;
      this.dialogId = row.custno;
    },
    getdetail() {
      if (this.selectData.length !== 1) {
        this.$message.error("请选择一行");
      } else {
        this.dialogVisible = true;
        this.dialogId = this.selectData[0].custno;
      }
    },
    // 启用|停用
    async batchStartOrStop(row) {
      let ids = "";
      let state = "";
      ids = row.custno;
      state = row.state;
      ids = ids.substr(0, ids.length);

      const formData = new FormData();
      formData.append("custnos", ids);
      formData.append("state", state);
      const res = await startorstop(formData);
      if (res.rspcode === "00000") {
        if (state == 0) {
          this.$message.success("启用成功！");
        } else {
          this.$message.success("停用成功！");
        }
      } else {
        row.state = row.state == 0 ? "1" : "0";
      }
    },
    // 删除
    delInfo() {
      let data = this.selectData;
      if (data.length < 1) {
        this.$message.error("请选择一行！");
        return;
      }

      let custnos = this.selectData[0].custno;

      this.$confirm("确认要删除这一条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const formData = new FormData();
          formData.append("custnos", custnos);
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
    // 显示短信调整弹框
    showProductDialog(row) {
      this.productDialogVisible = true;
      this.dialogId = row.custno;
    },
    showProductDialog2() {
      this.productDialognewVisible = true;
    },
    // 刷新表格
    refreshTable() {
      this.getData();
    },
    //获取通道列表
    async GetChnlNoLst() {
      const res = await getChnlNoLst();
      for (let i = 0; i < res.data.length; i++) {
        this.channelListOptions.push({
          value: res.data[i].chnlno,
          label: res.data[i].chnlno + "-" + res.data[i].chnlname,
          servno: res.data[i].servno,
        });
      }
    },
    // vldacctFormatter (data, flg) {
    //   switch (flg) {
    //     case "grp":
    //       for (let i = 0; i < this.showModel.chnlgrpList.length; i++) {
    //         if (data == this.showModel.chnlgrpList[i].value) {
    //           return this.showModel.chnlgrpList[i].label;
    //         }
    //       }
    //       break;
    //     case "chnl":
    //       for (let i = 0; i < this.showModel.chnlList.length; i++) {
    //         if (data == this.showModel.chnlList[i].value) {
    //           return this.showModel.chnlList[i].value + this.showModel.chnlList[i].servno;
    //         }
    //       }
    //       break;
    //     default:
    //       break;
    //   }
    //   return data;
    // },
    vldacctFormatter(data, flg) {
      for (let i = 0; i < this.showModel.chnlList.length; i++) {
        if (data == this.showModel.chnlList[i].value) {
          return (
            this.showModel.chnlList[i].value +
            "-" +
            this.showModel.chnlList[i].servno
          );
        }
      }
      return data;
    },
    // 通道组title
    vldacctTitle(data) {
      let title = "";
      for (let i = 0; i < this.showModel.rchnlgrpList.length; i++) {
        if (this.showModel.rchnlgrpList[i].value == data) {
          title = title + this.showModel.rchnlgrpList[i].label + "\n";
        }
      }

      if (title == "") {
        return "通道成员：无";
      } else {
        return "通道成员：\n" + title;
      }
    },

    // 表格单选事件
    selectChangeEvent({ row }) {
      this.selectData = [row];
    },
    // 切换页数事件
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
      this.$refs.userTable.clearCurrentRow();
      // await this.getData();
    },
    // 回到第一页搜索
    getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 获取表格数据
    async getData() {
      this.loading = true;
      await getCustLst({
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
            this.tablePage.totalResult = parseInt(res.totalnum);
            // this.searchEvent(); //筛选
            this.selectData = [];
            this.$refs.userTable.clearCurrentRow();
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 排序
    tableSort({ order, property }) {
      return this.$tableSort(
        order,
        property,
        this.allTableData,
        this.$refs.userTable.getColumns(),
        this.searchVal,
        this.tablePage.currentPage,
        this.tablePage.pageSize
      ); // 公共方法
    },
    /* 显示账号信息 */
    // 获取通道信息
    async getChnlList() {
      this.showModel.chnlList = [];
      const res = await getlist();
      if (res.rspcode == "00000") {
        for (let i = 0; i < res.data.length; i++) {
          this.showModel.chnlList.push({
            value: res.data[i].chnlno,
            label: res.data[i].chnlno + "-" + res.data[i].chnlname,
            servno: res.data[i].servno,
          });
        }
      }
    },
    // 获取通道组信息
    async getChnlgrpList() {
      this.showModel.chnlgrpList = [];
      const res = await getrchnlgrplist();
      if (res.rspcode == "00000") {
        for (let i = 0; i < res.data.length; i++) {
          this.showModel.chnlgrpList.push({
            value: res.data[i].chnlgrpno,
            label: res.data[i].chnlgrpno + "-" + res.data[i].chnlgrpname,
          });
        }
      }
    },
    // 获取通道成员
    async getGrpMember() {
      this.showModel.rchnlgrpList = [];
      const res = await getmemberlist();
      if (res.rspcode == "00000") {
        for (let i = 0; i < res.data.length; i++) {
          this.showModel.rchnlgrpList.push({
            value: res.data[i].chnlgrpno,
            label: res.data[i].chnlno + "-" + res.data[i].chnlname,
          });
        }
      }
    },
  },
};
</script>

<style scoped>
/* 选中行的颜色 */
>>> .row--current {
  background-color: rgb(250, 236, 216) !important;
}
>>> .user-popover {
  background-color: white;
  color: #333333;
  font-size: 12px;
}
.popover-label {
  color: gray;
}
>>> .el-dialog__wrapper {
  overflow: hidden;
}
</style>
