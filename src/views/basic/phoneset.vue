<template>
  <div class="app-container">
    <el-row>
      <vxe-toolbar
        :custom="{ immediate: true }"
        ref="xToolbar"
        :refresh="{ query: getDataFirstPage }"
        :export="true"
      >
        <template v-slot:buttons>
          <!-- <el-button
            type="primary"
            size="mini"
            icon="fa fa-plus"
            @click="increase"
          >
            新增
          </el-button> -->
          <el-button
            type="primary"
            size="mini"
            icon="fa fa-edit"
            @click="detail"
          >
            修改
          </el-button>
          <!-- <el-button
            type="danger"
            size="mini"
            icon="fa fa-trash-o"
            :disabled="delDisable"
            :title="delTitle"
            @click="delInfo"
          >
            删除
          </el-button> -->

          <!-- <el-input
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
          </el-input> -->
          <!-- 不会超过10行，不用查询 -->
        </template>
      </vxe-toolbar>
      <!-- 表格本体 -->
      <vxe-table
        size="mini"
        border
        row-key
        stripe
        round
        show-overflow
        auto-resize
        ref="xTable"
        row-id=""
        @checkbox-change="selectChangeEvent"
        @checkbox-all="selectChangeEvent"
        :scroll-y="{ enabled: false }"
        :export-config="{
          filename: '表格导出',
          modes: ['all'],
          columnFilterMethod: (v) => v.column.property,
          data: allTableData,
        }"
        empty-text="暂无数据"
        :sort-config="{
          defaultSort: { field: 'lasttime', order: 'desc' },
          trigger: 'cell',
          sortMethod: tableSort,
        }"
        :data="tableData"
        @cell-dblclick="upDate"
        v-loading="loading"
      >
        <vxe-table-column
          v-for="(column, index) in tableColumnList"
          :formatter="column.field === 'state' ? statusFormatter : null"
          :key="index"
          v-bind="column"
        >
          <template v-slot="{ row }" v-if="column.field == 'telecom'">
            {{ telecomFormat(row.telecom) }}
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'segment'">
            {{ segmentFormat(row) }}
          </template>
          <template v-slot="{ row }" v-else-if="column.field == 'state'">
            <span v-if="row.state == '0'" style="color: #1ab394">启用</span>
            <span v-else style="color: red">停用</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <vxe-pager
        align="left"
        size="mini"
        :current-page="tablePage.currentPage"
        :page-size="tablePage.pageSize"
        v-show="tablePage.totalResult > 0"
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
        v-show="tablePage.totalResult > 0"
        :total="tablePage.totalResult"
        :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
        @page-change="handlePageChange"
      >
      </vxe-pager>
    </el-row>
    <phoneset-dialog
      ref="intfocnfDetail"
      :id="dialogId"
      :visible.sync="dialogVisible"
      @get-data="getDataFirstPage"
    ></phoneset-dialog>
  </div>
</template>

<script>
import { delPhoneset, getLst, updStat } from "@/api/basicSetting";
import XEUtils from "xe-utils";
import { deepClone, paging } from "@/utils";
import phonesetDialog from "@/views/basic/components/phonesetDialog";
import { paramsToFormData } from "@/utils/tools";

export default {
  name: "phoneset",
  components: { phonesetDialog },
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
        return "请选择运营商归属！";
      }
      return "删除选中的运营商归属";
    },
    telecomFormat() {
      return (data) => {
        switch (data) {
          case "all":
            return "所有";
          case "mobile":
            return "移动";
          case "telecom":
            return "电信";
          case "unicom":
            return "联通";
          case "iot":
            return "物联网";
          case "vir":
            return "虚拟运营商";
          case "overseas":
            return "国际";
          default:
            return "";
        }
      };
    },
    segmentFormat() {
      return (row) => {
        if (
          row.telecom == "mobile" ||
          row.telecom == "unicom" ||
          row.telecom == "telecom"
        ) {
          let segmentStr = this.phoneset2segment(row.phoneset).replace(
            /\n/g,
            ","
          ); // 列表中 逗号分隔
          return segmentStr;
        } else {
          return "无";
        }
      };
    },
    /* 正则to运营商号段 add by sys 20210402 */
    phoneset2segment() {
      return (phoneset) => {
        return phoneset
          .slice(3, -2)
          .replace(/\[0\-9\]\{\d\}/g, "")
          .split("|")
          .map(function (value) {
            return "1" + value.replace(/\(|\)/g, "");
          })
          .join("\n");
      };
    },
  },
  data() {
    return {
      searchVal: "",
      tablePage: {
        currentPage: 1,
        pageSize: 10,
        totalResult: 0,
      },
      allTableData: [],
      tableData: [],
      selectData: [],
      tableColumnList: [
        { type: "checkbox", width: 35 },
        { field: "telecom", title: "运营商", width: 80 },
        { field: "phoneset", title: "号段正则", sortable: false },
        { field: "remark", title: "备注", sortable: false },
        {
          field: "state",
          title: "状态",
          sortable: true,
          width: 80,
          type: "html",
          align: "center",
        },
        {
          field: "lasttime",
          title: "最后更新时间",
          sortable: true,
          width: 140,
        },
      ],
      loading: false,

      dialogId: "",
      dialogVisible: false,
      // class: 'add',
      // dialogVisible: false,
      // selectVisible: false,
      // formModel: {
      //   telecom: 'all',
      //   teletp: '0',
      //   phoneset: '',
      //   state: '0',
      //   remark: '',
      //   type: '',
      //   segment: '',
      // },
      //
      //
      // rules: {
      //   telecom: [
      //     {required: true, message: '请选择运营商', trigger: 'change'}
      //   ],
      //   phoneset: [
      //     {required: true, message: '请输入运营商正则', trigger: 'blur'}
      //   ],
      //   remark: [
      //     {min: 0, max: 255, message: '请输入1~255个字符', trigger: 'blur'}
      //   ],
      //   // 三大运营商时，运营商号段表单验证 add by sys 20210406
      //   segment: [
      //     {min: 0, max: 512, message: '请输入1~512个字符', trigger: 'blur'},
      //     {validator: this.validatorSegment, trigger: 'blur'}
      //   ],
      //
      // },
      //
      // showModel: {
      //   // 恢复所有和物联网 edit by czd 2020/5/15
      //   teletpOptions: [
      //     {value: 'all', label: '所有'},
      //     {value: 'mobile', label: '移动'},
      //     {value: 'unicom', label: '联通'},
      //     {value: 'telecom', label: '电信'},
      //     {value: 'iot', label: '物联网'},
      //     {value: 'overseas', label: '国际'}
      //   ]
      // },
      //
      // //总条目数
      // total: 0,
      // //每页显示条目个数
      // pageSize: 10,
      // //当前页数
      // currentPage: 1,
      // tableData: [],
      // checkList: ['0', '运营商', '运营商号段', '运营商正则', '状态', '最后更新时间'],
      // colSelect: [],
      // colData: [
      //   {title: '运营商', istrue: true},
      //   {title: '运营商号段', istrue: true},
      //   {title: '运营商正则', istrue: true},
      //   {title: '状态', istrue: true},
      //   {title: '最后更新时间', istrue: true},
      //
      // ],
    };
  },
  mounted() {
    this.getData();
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
        this.$refs.xTable.getColumns(),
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
      // this.$refs.xTable.clearCurrentRow();
    },
    getDataFirstPage() {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getData();
    },
    // 切换页数事件
    async handlePageChange({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 表格单选事件
    selectChangeEvent({ row }) {
      this.selectData = this.$refs.xTable.getCheckboxRecords();
    },
    // 新增
    increase() {
      this.dialogVisible = true;
      this.dialogId = "0";
    },
    // 修改
    upDate({ row }) {
      this.dialogVisible = true;
      this.dialogId = row.telecom;
    },
    // 启用|停用
    async batchStartOrStop(row) {
      let ids = "";
      let state = "";
      ids = row.telecom;
      state = row.state;
      const res = await updStat(
        paramsToFormData({ telecoms: ids, state: state })
      );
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
      if (data.length !== 1) {
        this.$message.error("请选择一行！");
        return;
      }

      let telecom = this.selectData[0].telecom;
      this.$confirm("确认要删除这一条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(async () => {
          const res = await delPhoneset(
            paramsToFormData({ telecoms: telecom, state: 2 })
          );
          if (res.rspcode === "00000") {
            this.$message.success("删除成功!");
            await this.getData();
          }
        })
        .catch(() => {
          this.$message.info("已取消删除");
        });
    },
    // 获取表格数据
    async getData() {
      this.loading = true;
      await getLst()
        .then(async (res) => {
          if (res.rspcode === "00000") {
            this.allTableData = deepClone(res.data);
            this.tableData = paging(
              this.tablePage.currentPage,
              this.tablePage.pageSize,
              this.allTableData
            ).data; // 前端分页
            this.tablePage.totalResult = parseInt(res.totalnum);
            // this.searchEvent(); //筛选
            this.selectData = [];
            await this.$refs.xTable.clearCurrentRow();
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
        this.$refs.xTable.getColumns(),
        this.searchVal,
        this.tablePage.currentPage,
        this.tablePage.pageSize
      ); // 公共方法
    },
    // 点击详情 add by zhy 20230712
    detail() {
      if (this.selectData.length == 1) {
        this.dialogVisible = true;
        this.dialogId = this.selectData[0].telecom;
      } else {
        this.$message.error("请选择一行！");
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
</style>
