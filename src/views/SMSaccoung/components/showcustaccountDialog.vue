<template>
  <el-dialog title="登录明细"
             :visible="visible"
             @close="close"
             top="5vh"
             width="80%">
    <el-form id="searchform"
             label-width="80px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="短信账号：">
            <el-select v-model="detailModel.custno"
                       clearable
                       placeholder="请选择"
                       size="mini"
                       style="width: 80%">
              <el-option v-for="item in customerListOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="请求日期：">
            <el-date-picker size="mini"
                            style="width: 80%"
                            v-model="daterange"
                            type="daterange"
                            range-separator="至"
                            start-placeholder="开始日期"
                            end-placeholder="结束日期">
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="状态：">
            <el-select v-model="detailModel.status"
                       clearable
                       placeholder="请选择"
                       size="mini"
                       style="width: 80%">
              <el-option v-for="item in statusOptions"
                         :key="item.value"
                         :label="item.label"
                         :value="item.value">
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20"
              v-show="advanceSearchFlag">
        <el-col :span="8">
          <el-form-item label="远端IP：">
            <el-input size="mini"
                      v-model="detailModel.rmtaddr"
                      style="width: 80%;"></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="SockID：">
            <el-input size="mini"
                      v-model="detailModel.sockid"
                      style="width: 80%;"></el-input>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div>
      <!--操作按钮-->
      <vxe-toolbar :custom="{ immediate: true }"
                   export
                   ref="xToolbar"
                   :refresh="{ query: getDataFirstPage }">
        <template v-slot:buttons>
          <el-button type="primary"
                     size="mini"
                     icon="fa fa-search"
                     @click="getData('0')"> 搜索</el-button>

          <el-button type="primary"
                     size="mini"
                     :icon="advarceIconClass"
                     @click="toggleAdvanceSearch"> 展开</el-button>
        </template>
      </vxe-toolbar>

      <!-- 表格本体 -->
      <vxe-table highlight-hover-row
                 size="mini"
                 border
                 stripe
                 row-id="id"
                 round
                 auto-resize
                 show-overflow
                 :tooltip-config="{
          // showAll: true
        }"
                 :export-config="{}"
                 empty-text="暂无数据"
                 max-height="400px"
                 :data="tableData"
                 v-loading="loading">
        <vxe-table-column v-for="(column,index) in deatilTableColumnList"
                          :key="index"
                          v-bind="column">
          <template v-slot="{row}"
                    v-if="column.field == 'custno'">
            <a style='color: #409EFF'
               :title="CustNoFormatter(row.custno)">{{row.custno}}</a>
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'logret'">
            <a v-if="row.logret === '0'"
               title="成功"
               style="color: #409EFF">{{row.logret}}</a>
            <a v-else-if="row.logret === '2'"
               title="IP非法"
               style="color: #F56C6C">{{row.logret}}</a>
            <a v-else-if="row.logret === '3'"
               title="用户密码错"
               style="color: #F56C6C">{{row.logret}}</a>
            <a v-else-if="row.logret === '4'"
               title="用户不存在"
               style="color: #F56C6C">{{row.logret}}</a>
            <a v-else-if="row.logret === '5'"
               title="系统配置错"
               style="color: #F56C6C">{{row.logret}}</a>
            <a v-else-if="row.logret === '6'"
               title="节点不符"
               style="color: #F56C6C">{{row.logret}}</a>
            <a v-else-if="row.logret === '7'"
               title="链路数超限"
               style="color: #F56C6C">{{row.logret}}</a>
            <a v-else-if="row.logret === '11'"
               title="用户已登录, 两次登录节点不一致"
               style="color: #F56C6C">{{row.logret}}</a>
            <span v-else>{{row.logret}}</span>
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'reqtime'">
            {{formartDateTimeWithWidth(row, row.reqtime)}}
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'rsptime'">
            {{formartDateTimeWithWidth(row, row.rsptime)}}
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'disconntime'">
            {{formartDateTimeWithWidth(row, row.disconntime)}}
          </template>

          <template v-slot="{row}"
                    v-else-if="column.field == 'status'">
            <span v-if="row.status === '0'"
                  style="color: #409EFF">初始状态</span>
            <span v-else-if="row.status === '1'"
                  style="color: #67C23A">登录成功</span>
            <span v-else-if="row.status === '2'"
                  style="color: #F56C6C">登录失败</span>
            <span v-else-if="row.status === '8'"
                  style="color: #909399">已退出登录</span>
            <span v-else-if="row.status === '9'"
                  style="color: #909399">已断开</span>
            <span v-else>{{row.status}}</span>
          </template>
        </vxe-table-column>
      </vxe-table>

      <!-- 表格分页器 -->
      <vxe-pager v-show="tablePage.totalResult>0"
                 align="left"
                 size="mini"
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['Sizes', 'Total']"
                 @page-change="handlePageChange"
                 style="float: left">
      </vxe-pager>
      <vxe-pager v-show="tablePage.totalResult>0"
                 align="right"
                 size="mini"
                 background
                 :current-page="tablePage.currentPage"
                 :page-size="tablePage.pageSize"
                 :total="tablePage.totalResult"
                 :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump']"
                 @page-change="handlePageChange">
      </vxe-pager>
    </div>
  </el-dialog>
</template>

<script>
import { userlgnqueryGetlist } from "@/api/SMSaccoung/showChnlAccount";
import { getCustNoList } from "@/utils/commonRequests";

export default {
  name: "show-cust-account-dialog",
  props: ['visible', 'id'],
  watch: {
    async visible (value, oldValue) {
      if (value) {
        this.detailModel.custno = ''
        this.detailModel.status = ''
        this.detailModel.rmtaddr = ''
        this.detailModel.sockid = ''
        this.detailModel.pageno = 1
        this.detailModel.pagesize = 10
        this.detailModel.bgdate = ''
        this.detailModel.eddate = ''
        this.daterange = [new Date().setDate(new Date().getDate() - 7), new Date()]

        this.detailModel.custno = this.id
        await this.GetCustNoList()
        await this.getData()
      }
    },
  },
  data () {
    return {
      detailModel: {
        custno: '',
        status: '',
        rmtaddr: '',
        sockid: '',
        pageno: 1,
        pagesize: 10,
        bgdate: '',
        eddate: ''
      },
      customerListOptions: [],
      daterange: [new Date().setDate(new Date().getDate() - 7), new Date()],
      /* 状态 */
      statusOptions: [
        { value: '0', label: '初始状态' },
        { value: '1', label: '登录成功' },
        { value: '2', label: '登录失败' },
        { value: '8', label: '已退出登录' },
        { value: '9', label: '已断开' }
      ],

      tablePage: {
        currentPage: 1, // 第几页
        pageSize: 10, // 一页显示几条
        totalResult: 0
      },
      allTableData: [],
      tableData: [],
      advanceSearchFlag: false,         //展开条件显示隐藏
      advarceIconClass: 'fa fa-chevron-circle-down',              //展开条件按钮图标
      deatilTableColumnList: [
        { field: 'id', title: 'Id', visible: false, 'min-width': 70 },
        { field: 'custno', title: '短信账号', visible: true, 'min-width': 70, type: 'html' },
        { field: 'nodeid', title: '登录节点', visible: true, 'min-width': 100 },
        { field: 'rmtaddr', title: '远程IP端口', visible: true, 'min-width': 140 },
        { field: 'lcladdr', title: '本地IP端口', visible: false, 'min-width': 140 },
        { field: 'sockid', title: 'SockID', visible: true, 'min-width': 70 },
        { field: 'seqid', title: '对方序号', visible: true, 'min-width': 70 },
        { field: 'logret', title: '返回值', visible: true, 'min-width': 60 },
        { field: 'reqtime', title: '登录请求时间', visible: true, 'min-width': 140 },
        { field: 'rsptime', title: '登录返回时间', visible: true, 'min-width': 140 },
        { field: 'disconntime', title: '断开时间', visible: false, 'min-width': 140 },
        { field: 'status', title: '状态', visible: true, 'min-width': 70 },
      ],
      loading: false
    }
  },
  mounted () {
  },
  methods: {
    /* 关闭弹窗事件 */
    close () {
      this.$emit("update:visible", false);
    },
    // 切换页数事件
    async handlePageChange ({ currentPage, pageSize }) {
      this.tablePage.currentPage = currentPage;
      this.tablePage.pageSize = pageSize;
      await this.getData();
    },
    // 回到第一页搜索
    getDataFirstPage () {
      this.tablePage.currentPage = 1;
      this.getData();
    },
    //展开
    toggleAdvanceSearch () {
      this.advanceSearchFlag = !this.advanceSearchFlag
      if (!this.advanceSearchFlag) {
        this.advarceIconClass = 'fa fa-chevron-circle-down'
      } else {
        this.advarceIconClass = 'fa fa-chevron-circle-up'
      }
    },
    // 短信账号格式化
    CustNoFormatter (item) {
      for (let i = 0; i < this.customerListOptions.length; i++) {
        if (this.customerListOptions[i].value === item) {
          return this.customerListOptions[i].label
        }
      }
      return item
    },
    // 断开时间格式化
    formartDateTimeWithWidth (row, cellValue) {
      if (cellValue) {
        return cellValue.replace(/^(\d{4})(\d{2})(\d{2}):(\d{2})(\d{2})(\d{2})(\d{3})$/, "$2-$3 $4:$5:$6.$7")
      }
      return cellValue
    },
    // 获取表格数据
    async getData (flag) {
      this.loading = true
      if (flag == "0") {
        this.tablePage.currentPage = 1;
      }
      this.detailModel.pageno = this.tablePage.currentPage
      this.detailModel.pagesize = this.tablePage.pageSize
      this.detailModel.bgdate = new Date(this.daterange[0]).format('Ymd')
      this.detailModel.eddate = new Date(this.daterange[1]).format('Ymd')
      await userlgnqueryGetlist(this.detailModel)
        .then(async res => {
          if (res.rspcode == "00000") {
            this.tableData = res.data;
            this.tablePage.totalResult = parseInt(res.totalnum);
          }
          this.loading = false;
        })
        .catch(err => {
          this.loading = false
        })
    },
    // 获取短信账号
    async GetCustNoList () {
      const list = await getCustNoList()
      this.customerListOptions = list
    }
  }
}
</script>

<style scoped>
/* 控制搜索条件选框 */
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
