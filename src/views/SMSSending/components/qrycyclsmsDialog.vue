<template>
  <div>
    <el-dialog title="定时短信明细"
               :visible="visible"
               @close="close"
               top="5vh"
               width="60%">
      <el-form label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="短信账号">
              <el-select v-model="formModel.custno"
                         filterable
                         clearable
                         placeholder="请选择">
                <el-option v-for="item in custListOptions"
                           :key="item.value"
                           :label="item.label"
                           :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="制定时间"
                          prop="daterange">
              <el-date-picker v-model="daterange"
                              :clearable="false"
                              :editable="false"
                              type="daterange"
                              value-format="yyyy-MM-dd"
                              placeholder="选择日期范围"></el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="手机号码">
              <el-input v-model="formModel.phone"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="产品编号">
              <el-input v-model="formModel.prdtid"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <div>
            <vxe-toolbar :custom="{ immediate: true }"
                         export
                         ref="xToolbar"
                         :refresh="{ query: getCyclList }">
              <template v-slot:buttons>
                <el-button type="primary"
                           size="mini"
                           @click="getCyclList">搜索</el-button>
                <el-button type="primary"
                           size="mini"
                           @click="clcySmsStartOrStop(1)">启用</el-button>
                <el-button type="primary"
                           size="mini"
                           @click="clcySmsStartOrStop(2)">停用</el-button>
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
            <vxe-table highlight-hover-row
                       size="mini"
                       border
                       row-key
                       show-overflow
                       stripe
                       round
                       auto-resize
                       highlight-current-row
                       ref="qrycyclsmstable"
                       :export-config="{}"
                       :row-id="rowId"
                       empty-text="暂无数据"
                       :data="tableData"
                       @cell-dblclick="cellDBLClickEvent"
                       @checkbox-change="selectChangeEvent"
                       @checkbox-all="selectChangeEvent">
              <vxe-table-column v-for="(column, index) in tableColumnList"
                                :key="index"
                                v-bind="column"></vxe-table-column>
            </vxe-table>
            <vxe-pager v-show="totalResult > 0"
                       size="mini"
                       :current-page="tablePage.currentPage"
                       :page-size="tablePage.pageSize"
                       :total="totalResult"
                       :layouts="['Sizes', 'Total']"
                       @page-change="handlePageChange"
                       style="float: left">
            </vxe-pager>
            <vxe-pager v-show="totalResult > 0"
                       size="mini"
                       :current-page="tablePage.currentPage"
                       :page-size="tablePage.pageSize"
                       :total="totalResult"
                       :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                       @page-change="handlePageChange"></vxe-pager>
          </div>
        </el-row>
      </el-form>
    </el-dialog>
    <cyclsmsinfo-dialog ref="cyclsmsinfoDialog"
                        :id="cyclsmsinfo.id"
                        :visible.sync="cyclsmsinfo.dialogVisible">
    </cyclsmsinfo-dialog>
  </div>
</template>

<script>
import XEUtils from "xe-utils";
import {
  getCustomerList,
  getCyclList,
  clcySmsStartOrStop,
} from "@/api/smssending.js";
import { deepClone, paging } from "@/utils/index.js";
import cyclsmsinfoDialog from "./cyclsmsinfoDialog.vue";

export default {
  components: { cyclsmsinfoDialog },
  name: "qrycyrlsms-dialog",
  props: {
    visible: {
      type: Boolean,
      default () {
        return false;
      },
    },
    taskno: {
      type: String,
      default () {
        return "0";
      },
    },
  },
  watch: {
    async visible (value, oldVal) {
      if (value) {
        await this.getCyclList(this.taskno);
      }
    },
  },
  data () {
    return {
      formModel: {
        custno: "",
        phone: "",
        prdtid: "",
      },
      custListOptions: [],
      daterange: [],
      searchVal: "",
      rowId: "uid",
      tableData: [],
      allTableData: [],
      loading: false,
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },
      selectData: [],
      tableColumnList: [
        { field: "", type: "checkbox", width: 40 },
        { field: "taskno", title: "批次号" },
        { field: "id", title: "ID", visible: false },
        { field: "custno", title: "短信账号" },
        { field: "content", title: "短信内容" },
        { field: "phone", title: "号码或文件" },
        { field: "rescode", title: "返回码" },
        { field: "state", title: "状态" },
        { field: "sndtime", title: "发送时间" },
      ],
      cyclsmsinfo: {
        id: "",
        dialogVisible: false,
      },
    };
  },
  async mounted () {
    await this.getCustomerList();
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    /* 获取短信账号列表 */
    async getCustomerList () {
      this.custListOptions = [];
      const res = await getCustomerList();
      let dataList = [];
      if (res.rspcode == "00000") {
        for (let i = 0; i < res.data.length; i++) {
          dataList.push(res.data[i]);
        }
      }
      for (let i = 0; i < dataList.length; i++) {
        this.custListOptions.push({
          value: dataList[i].custno,
          label: dataList[i].custno + "-" + dataList[i].custname,
        });
      }
    },
    getDataFirstPage () {
      this.searchVal = "";
      this.tablePage.currentPage = 1;
      this.getCyclList();
    },
    /* 获取表格数据 */
    async getCyclList () {
      this.loading = true;
      let params = {};
      params.taskno = this.taskno;
      if (this.formModel.custno) params.custno = this.formModel.custno;
      if (this.formModel.phone)
        params.phone = this.formModel.phone.replace(/(^\s*)|(\s*$)/g, "");
      if (this.formModel.prdtid)
        params.prdtid = this.formModel.prdtid.replace(/(^\s*)|(\s*$)/g, "");
      if (this.daterange) {
        params.bgdate = this.daterange[0];
        params.eddate = this.daterange[1];
      }
      const res = await getCyclList(params);
      if (res.rspcode == "00000") {
        this.allTableData = deepClone(res.data);
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
        this.totalResult = parseInt(res.totalnum);
      }
      this.loading = false;
    },
    /* checkbox 选单事件 */
    selectChangeEvent () {
      this.selectData = this.$refs.qrycyclsmstable.getCheckboxRecords();
    },
    /* 切换页数事件 */
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getCyclList();
    },
    /* 搜索事件 */
    searchEvent () {
      const filterName = XEUtils.toValueString(this.searchVal)
        .trim()
        .toLowerCase();
      if (filterName) {
        const filterRE = /filterName/gi;
        const searchProps = [
          "id",
          "taskno",
          "custno",
          "content",
          "phone",
          "rescode",
          "state",
          "sndtime",
        ];
        const rest = this.allTableData.filter((item) =>
          searchProps.some(
            (key) =>
              XEUtils.toValueString(item[key])
                .toLowerCase()
                .indexOf(filterName) > -1
          )
        );
        this.tableData = rest.map((row) => {
          const item = Object.assign({}, row);
          searchProps.forEach((key) => {
            item[key] = XEUtils.toValueString(item[key]).replace(
              filterRE,
              (match) => `${match}`
            );
          });
          return item;
        });
      } else {
        this.tableData = paging(
          this.tablePage.currentPage,
          this.tablePage.pageSize,
          this.allTableData
        ).data; // 前端分页
      }
    },
    /* 双击弹窗 */
    cellDBLClickEvent ({ row }) {
      this.cyclsmsinfo.id = row.id;
      this.cyclsmsinfo.dialogVisible = true;
    },
    /* 启用或停用 */
    async clcySmsStartOrStop (data) {
      if (this.selectData.length != 1) {
        this.$message.error("请选中一项表格内容");
        return;
      }
      let ids = "";
      let status = "";
      for (let i = 0; i < this.selectData.length; i++) {
        ids += this.selectData[i].id + ",";
        status += this.selectData[i].mode;
      }
      if (
        status.split("1").length - 1 > 0 &&
        status.split("2").length - 1 > 0
      ) {
        this.$message.error("请选择状态相同的记录");
        return;
      }
      ids = ids.substr(0, ids.length - 1);
      const res = await clcySmsStartOrStop({ id: ids, mode: data });
      if (res.rspcode == "00000") {
        if (data == "1") {
          this.$message.success("启用成功");
        } else {
          this.$message.success("停用成功");
        }
      }
      this.getCyclList();
    },
  },
};
</script>

<style scoped>
.el-form-item {
  margin-bottom: 2px;
}
</style>