<template>
  <div class="app-container">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-form-item label="登录用户：">
            <el-input v-model="searchform.useracct"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="登录日期：">
            <el-date-picker v-model="searchform.mydata"
                            type="daterange"
                            :clearable="false"
                            size="mini"
                            :editable="false"
                            style="width: 100%"
                            range-separator="至"
                            start-placeholder="开始日期"
                            end-placeholder="结束日期"
                            :picker-options="pickerOptions"></el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="登录状态：">
            <el-select v-model="searchform.logret"
                       size="mini"
                       :filterable="true"
                       :clearable="true"
                       placeholder="请选择"
                       style="width: 100%">
              <el-option v-for="item in stateOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="登录IP">
            <el-input v-model="searchform.clientip"
                      size="mini"
                      style="width: 100%"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <!--操作按钮-->
    <vxe-toolbar :custom="{ immediate: true }"
                 export
                 ref="xToolbar"
                 :refresh="{ query: getData }">
      <template v-slot:buttons>
        <el-button type="primary"
                   size="mini"
                   icon="fa fa-search"
                   @click="getData('0')">
          搜索
        </el-button>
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
               ref="xTable"
               row-id="uacno"
               :export-config="{}"
               :tooltip-config="{ theme: 'light' }"
               empty-text="暂无数据"
               :data="tableData"
               v-loading="loading">
      <vxe-table-column v-for="(column, index) in tableColumnList"
                        :key="index"
                        v-bind="column">
        <template v-slot="{ row }"
                  v-if="column.field == 'logret'">
          <span v-if="row.logret == '0'"
                style="color: #67c23a">成功</span>
          <span v-else
                style="color: #f56c6c">失败</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'useracct'">
          <!-- <span>{{row.useracct + '-' + row.username}}</span> -->
          <span>{{ row.useracct }}</span>
        </template>
        <template v-slot="{ row }"
                  v-else-if="column.field == 'entpname'">
          <!-- <span>{{row.entpno + '-' + row.entpname}}</span> -->
          <span>{{ row.entpname }}</span>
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
               style="float: left"></vxe-pager>
    <vxe-pager v-show="totalResult > 0"
               size="mini"
               :current-page="tablePage.currentPage"
               :page-size="tablePage.pageSize"
               :total="totalResult"
               :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
               @page-change="handlePageChange"></vxe-pager>
  </div>
</template>

<script>
import { getloginJnlLst } from "@/api/account";

export default {
  name: "loginJnl",
  components: {},
  computed: {},
  data () {
    return {
      tablePage: {
        currentPage: 1,
        pageSize: 100,
      },
      totalResult: 0,
      tableData: [],
      uniqueId: "uid",
      sortName: "id",
      sortOrder: "desc",
      tableColumnList: [
        { field: "id", title: "ID", visible: false },
        { field: "uid", title: "用户", visible: false },
        { field: "entpname", title: "发送机构", "min-width": 90 },
        { field: "useracct", title: "登录用户", "min-width": 90 },
        { field: "username", title: "用户名称", "min-width": 90 },
        { field: "clientip", title: "登录IP", "min-width": 50 },
        { field: "logtime", title: "登录时间", "min-width": 50 },
        { field: "logret", title: "状态", "min-width": 50 },
      ],
      loading: false,
      stateOptions: [
        {
          value: "0",
          label: "成功",
        },
        {
          value: "1",
          label: "失败",
        },
      ],
      acctOptions: [],
      searchform: {
        mydata: [new Date().setDate(new Date().getDate() - 7), +new Date()],
        useracct: "",
        logret: "",
        clientip: "",
      },
      showModel: {
        advanceSearchFlag: false,
      },
      pickerOptions: {
        // 日期选择范围控制
        disabledDate (time) {
          return time.getTime() > Date.now();
        },
      },
    };
  },

  async mounted () {
    await this.getData();
    //   this.getUserarrList();
  },

  methods: {
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 获取登录流水表格数据
    async getData (flag) {
      this.loading = true;
      if (flag == "0") {
        // 搜索条件改变 重置页码
        this.tablePage.currentPage = 1;
      }
      // 拼查询条件
      let params = {};
      params.pageno = this.tablePage.currentPage;
      params.pagesize = this.tablePage.pageSize;
      params.bgdate = new Date(this.searchform.mydata[0]).format("Ymd");
      params.eddate = new Date(this.searchform.mydata[1]).format("Ymd");
      if (this.searchform.useracct) {
        params.useracct = this.searchform.useracct;
      }
      if (this.searchform.logret) {
        params.logret = this.searchform.logret;
      }
      if (this.searchform.clientip) {
        params.clientip = this.searchform.clientip;
      }
      await getloginJnlLst(params)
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
    //   // 获取登录账号信息
    //   async getUserarrList() {
    //     this.acctOptions = await getUserarrList()
    //   }
  },
};
</script>

<style scoped>
#searchform >>> .el-form-item__label {
  font-size: 10px !important;
}
#searchform >>> .el-form-item--mini.el-form-item {
  margin-bottom: 0px;
}
.el-form-item {
  margin-bottom: 2px;
}
</style>
