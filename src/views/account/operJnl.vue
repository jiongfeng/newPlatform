<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <el-row>
        <el-col :span="6">
          <el-form-item label="登录用户"
                        prop="useracct">
            <el-select v-model="searchform.useracct"
                       filterable
                       clearable
                       size="mini"
                       style="width: 100%;">
              <el-option size="small"
                         v-for="item in userOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="操作日期"
                        prop="daterange">
            <el-date-picker v-model="searchform.daterange"
                            type="daterange"
                            :clearable="false"
                            size="mini"
                            :editable="false"
                            style="width: 100%"
                            range-separator="至"
                            start-placeholder="开始日期"
                            end-placeholder="结束日期"
                            :picker-options="pickerOptions">
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="操作IP"
                        prop="clientip">
            <el-input v-model="searchform.clientip"
                      size="mini"
                      style="width: 100%;"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <vxe-toolbar :custom="{ immediate: true }"
                 ref="xToolbar"
                 :refresh="{ query: getDataFirstPage }">
      <template v-slot:buttons>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-search"
                   @click="getDataFirstPage">
          搜索
        </el-button>
      </template>
    </vxe-toolbar>
    <div>
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 row-key
                 show-overflow
                 stripe
                 round
                 auto-resize
                 ref="xTable"
                 max-height="450px"
                 :column-config="{ resizable: true }"
                 :export-config="{}"
                 :tooltip-config="{ theme: 'light' }"
                 empty-text="暂无数据"
                 :data="tableData"
                 v-loading="loading">
        <vxe-table-column v-for="(column, index) in tableColumnList"
                          :key="index"
                          v-bind="column">
          <!-- 表格中需要塞入dom的列 -->
          <template v-slot="{ row }"
                    v-if="column.field == 'trxcode'">
            <span style="color: green">{{ trxcodeFormmater(row) }}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
      <!-- 表格分页器 -->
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
  </div>
</template>

<script>
// import {paramsToFormData} from "@/utils/tools"; //疑似没在使用 add by zhy 20230814
import { getOperJnlLst, getMenuPower, getUserList } from "@/api/user";

export default {
  name: "operJnl",

  data () {
    let that = this;
    return {
      // 查询条件
      searchform: {
        useracct: "",
        daterange: [new Date(), new Date()],
        clientip: "",
      },
      // 表格相关
      tableData: [],
      loading: false,
      tableColumnList: [
        { field: "id", title: "ID", visible: false },
        { field: "uid", title: "用户", visible: false },
        { field: "entpname", title: "归属机构", "min-width": 90 },
        { field: "useracct", title: "登录用户", "min-width": 90 },
        { field: "username", title: "用户名称", "min-width": 90 },
        { field: "clientip", title: "操作IP", "min-width": 110 },
        { field: "opertime", title: "操作时间", "min-width": 110 },
        {
          field: "trxcode",
          title: "操作",
        },
        { field: "operobj", title: "操作对象", visible: false },
      ],
      totalResult: 0,
      tablePage: {
        currentPage: 1,
        pageSize: 10,
      },

      pickerOptions: {
        // 日期选择范围控制
        disabledDate (time) {
          return time.getTime() > Date.now();
        },
      },
      trxcodeOptions: [],
      userOptions: [],
    };
  },
  async mounted () {
    await this.getUserData();
    await this.getMenuPower();
    await this.getList();
  },
  methods: {
    // 获取列表
    async getList () {
      this.loading = true;

      let params = {};
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      if (this.searchform.useracct) params.useracct = this.searchform.useracct;
      if (this.searchform.clientip) params.clientip = this.searchform.clientip;
      params.bgdate = this.searchform.daterange[0].format("Ymd");
      params.eddate = this.searchform.daterange[1].format("Ymd");

      await getOperJnlLst(params)
        .then(async (res) => {
          if (res.rspcode == "00000") {
            this.tableData = res.data;
            this.totalResult = parseInt(res.totalnum);
          }
          this.loading = false;
        })
        .catch((err) => {
          this.loading = false;
        });
    },
    // 回到第一页获取列表
    async getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getList();
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getList();
    },
    // 获取操作对应名称
    async getMenuPower () {
      const res = await getMenuPower();
      if (res.rspcode !== "00000") {
        this.trxcodeOptions = [];
        return;
      }
      this.trxcodeOptions = [];
      for (let i in res.list) {
        this.trxcodeOptions.push({
          value: res.list[i].funcurl,
          label: res.list[i].funcname,
        });
      }
    },
    // 获取登录用户列表
    async getUserData () {
      const res = await getUserList({
        pageno: 9999, // 前端分页时随便填，无意义
        pagesize: 0, // 表示前端分页
      });
      if (res.rspcode !== "00000") {
        this.userOptions = [];
        return;
      }
      this.userOptions = [];
      for (let i in res.aaData) {
        this.userOptions.push({
          value: res.aaData[i].useracct,
          label: res.aaData[i].username,
        });
      }
    },
    //获取翻译后的操作名
    trxcodeFormmater (data) {
      for (let i in this.trxcodeOptions) {
        if (this.trxcodeOptions[i].value == data.trxcode) {
          return this.trxcodeOptions[i].label;
        }
      }
      return data.trxcode;
    },
  },
};
</script>
<style scoped>
#searchform >>> .el-form-item__label {
  font-size: 12px !important;
}

#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}

.el-form-item {
  margin-bottom: 2px;
}
</style>
